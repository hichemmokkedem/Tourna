const db = require('../config/db');

// ─── GET all rides for the current user ───────────────────────────────────────
exports.getUserRides = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const [rows] = await db.query(`
      SELECT r.*, v.code AS vehicle_code, v.type AS vehicle_type,
             s.name AS station_name
      FROM reservations r
      JOIN vehicles v ON r.vehicle_id = v.id
      JOIN stations s ON r.station_id = s.id
      WHERE r.user_id = ?
      ORDER BY r.id DESC
    `, [userId]);
    res.json({ success: true, rides: rows });
  } catch (err) {
    console.error('getUserRides error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── GET active ride for current user ─────────────────────────────────────────
exports.getActiveRide = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const [rows] = await db.query(`
      SELECT r.*, v.code AS vehicle_code, v.type AS vehicle_type,
             s.name AS station_name, v.price_hour,
             us.plan_type, us.end_date AS sub_end_date
      FROM reservations r
      JOIN vehicles v ON r.vehicle_id = v.id
      JOIN stations s ON r.station_id = s.id
      LEFT JOIN user_subscriptions us ON (us.user_id = r.user_id AND us.status = 'active' AND us.end_date >= NOW())
      WHERE r.user_id = ? AND r.status = 'in_progress'
      ORDER BY r.id DESC LIMIT 1
    `, [userId]);

    if (rows.length === 0) {
      return res.json({ success: true, ride: null });
    }

    const ride = rows[0];

    // For ticket_1h: allowed minutes = 60, compute expiry based on started_at
    let allowed_minutes = null;
    let ride_expires_at = null;

    if (ride.plan_type === 'ticket_1h') {
      allowed_minutes = 60;
      const startedAt = new Date(ride.start_time);
      ride_expires_at = new Date(startedAt.getTime() + 60 * 60 * 1000); // +1 hour from start
    } else if (ride.plan_type === 'pass_24h') {
      // Pass 24h: track minutes used within the pass window (not hard-capped per ride)
      allowed_minutes = null; // No per-ride limit
    }
    // Monthly/Annual: no per-ride limit

    res.json({
      success: true,
      ride: {
        ...ride,
        allowed_minutes,
        ride_expires_at: ride_expires_at ? ride_expires_at.toISOString() : null,
      }
    });
  } catch (err) {
    console.error('getActiveRide error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── UNLOCK vehicle (start ride with timer) ────────────────────────────────────
exports.unlockVehicle = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { vehicle_id } = req.body;

    if (!vehicle_id) {
      return res.status(400).json({ success: false, message: 'vehicle_id requis.' });
    }

    // 0. Check if user has unpaid debt
    const [debtRows] = await db.query(`
      SELECT COALESCE(SUM(r.total_price), 0) AS total_debt
      FROM reservations r
      WHERE r.user_id = ? 
        AND r.status = 'completed' 
        AND r.total_price > 0 
        AND r.id NOT IN (
          SELECT ride_id FROM payments WHERE user_id = ? AND ride_id IS NOT NULL AND status = 'completed'
        )
    `, [userId, userId]);
    const debt = parseFloat(debtRows[0].total_debt || 0);
    if (debt > 0) {
      return res.status(403).json({
        success: false,
        message: `Vous avez une dette impayée de ${debt.toFixed(2)} €. Veuillez régler vos pénalités de trajet dans votre compte avant de pouvoir déverrouiller un véhicule.`
      });
    }

    // 1. Check user subscriptions (optional, fallback to pay-as-you-go)
    const [activeSubs] = await db.query(
      `SELECT * FROM user_subscriptions
       WHERE user_id = ? AND status = 'active' AND end_date >= NOW()
       LIMIT 1`,
      [userId]
    );
    const sub = activeSubs.length > 0 ? activeSubs[0] : null;
    const planType = sub ? sub.plan_type : 'pay_per_min';

    // 2. Check user does NOT already have an active ride
    const [activeRides] = await db.query(
      `SELECT id FROM reservations WHERE user_id = ? AND status = 'in_progress' LIMIT 1`,
      [userId]
    );
    if (activeRides.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Vous avez déjà un trajet en cours. Terminez-le avant d\'en commencer un nouveau.'
      });
    }

    // 3. Check vehicle is available
    const [vehicles] = await db.query(
      'SELECT * FROM vehicles WHERE id = ?',
      [vehicle_id]
    );
    if (vehicles.length === 0) {
      return res.status(404).json({ success: false, message: 'Véhicule introuvable.' });
    }

    const vehicle = vehicles[0];

    if (vehicle.status === 'Under Maintenance') {
      return res.status(409).json({ success: false, message: 'Ce véhicule est en maintenance.' });
    }
    if (vehicle.status === 'reserved') {
      return res.status(409).json({ success: false, message: 'Ce véhicule est déjà utilisé.' });
    }

    // 4. Create the ride — started_at = NOW()
    const now = new Date();
    const [result] = await db.query(`
      INSERT INTO reservations (user_id, vehicle_id, station_id, start_time, status)
      VALUES (?, ?, ?, ?, 'in_progress')
    `, [userId, vehicle_id, vehicle.station_id, now]);

    // 5. Mark vehicle as in use
    await db.query('UPDATE vehicles SET status = "reserved" WHERE id = ?', [vehicle_id]);

    // 6. Compute expiry for ticket_1h
    let ride_expires_at = null;
    let allowed_minutes = null;
    if (sub && sub.plan_type === 'ticket_1h') {
      allowed_minutes = 60;
      ride_expires_at = new Date(now.getTime() + 60 * 60 * 1000);
    }

    res.json({
      success: true,
      message: sub 
        ? '🔓 Véhicule déverrouillé ! Bon trajet.'
        : '🔓 Véhicule déverrouillé ! Bon trajet (tarif à la minute avec plafond de 3 €/h actif).',
      ride: {
        id: result.insertId,
        vehicle_id,
        vehicle_code: vehicle.code,
        vehicle_type: vehicle.type,
        station_id: vehicle.station_id,
        start_time: now.toISOString(),
        plan_type: planType,
        allowed_minutes,
        ride_expires_at: ride_expires_at ? ride_expires_at.toISOString() : null,
      }
    });
  } catch (err) {
    console.error('unlockVehicle error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── END ride (calculate cost) ────────────────────────────────────────────────
exports.endRide = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { id } = req.params;
    const { end_station_id } = req.body;

    const [reservations] = await db.query(
      `SELECT r.*, v.price_hour,
              us.plan_type, us.end_date AS sub_end_date
       FROM reservations r
       JOIN vehicles v ON r.vehicle_id = v.id
       LEFT JOIN user_subscriptions us ON (us.user_id = r.user_id AND us.status = 'active' AND us.end_date >= NOW())
       WHERE r.id = ? AND r.user_id = ? AND r.status = 'in_progress'`,
      [id, userId]
    );

    if (reservations.length === 0) {
      return res.status(404).json({ success: false, message: 'Trajet introuvable.' });
    }

    const ride = reservations[0];
    const now = new Date();
    const startTime = new Date(ride.start_time);
    const durationMs = now - startTime;
    const durationMin = Math.max(1, Math.round(durationMs / 60000));

    let totalCost = 0;
    const costPerMin = parseFloat(ride.price_hour || 3.00) / 60;

    // Période de grâce de 2 minutes (120000 ms) : gratuit si retourné immédiatement
    if (durationMs > 120000) {
      const maxHourCost = parseFloat(ride.price_hour || 3.00);
      if (!ride.plan_type || ride.plan_type === 'pay_per_min') {
        // Tarification à la minute avec plafond intelligent du prix horaire réel du véhicule pour la 1ère heure
        if (durationMin <= 60) {
          const rawCost = durationMin * costPerMin;
          totalCost = parseFloat(Math.min(rawCost, maxHourCost).toFixed(2));
        } else {
          totalCost = parseFloat((maxHourCost + (durationMin - 60) * costPerMin).toFixed(2));
        }
      } else if (ride.plan_type === 'ticket_1h') {
        // 60 min included. Extra minutes charged at price_hour / 60 per minute
        const extraMin = Math.max(0, durationMin - 60);
        totalCost = parseFloat((extraMin * costPerMin).toFixed(2));
      } else if (ride.plan_type === 'pass_24h') {
        // 120 min included. Extra minutes at price_hour / 60 per minute
        const extraMin = Math.max(0, durationMin - 120);
        totalCost = parseFloat((extraMin * costPerMin).toFixed(2));
      } else {
        // mensuel / annuel: 30 min free per ride, then price_hour / 60 per minute
        const extraMin = Math.max(0, durationMin - 30);
        totalCost = parseFloat((extraMin * costPerMin).toFixed(2));
      }
    }

    await db.query(
      `UPDATE reservations SET status = 'completed', end_time = ?, total_price = ? WHERE id = ?`,
      [now, totalCost, id]
    );

    // Return vehicle to available
    await db.query(
      'UPDATE vehicles SET status = "available", station_id = ? WHERE id = ?',
      [end_station_id || ride.station_id, ride.vehicle_id]
    );

    res.json({
      success: true,
      message: durationMs <= 120000
        ? 'Trajet annulé gratuitement (période de grâce de 2 min appliquée).'
        : 'Trajet terminé. Merci !',
      duration_min: durationMin,
      total_cost: totalCost,
      plan_type: ride.plan_type,
    });
  } catch (err) {
    console.error('endRide error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── CANCEL a ride (emergency) ────────────────────────────────────────────────
exports.cancelRide = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { id } = req.params;

    const [rows] = await db.query(
      'SELECT * FROM reservations WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Reservation not found.' });
    }

    const reservation = rows[0];

    await db.query(
      "UPDATE reservations SET status = 'cancelled' WHERE id = ?",
      [id]
    );

    if (['pending', 'in_progress'].includes(reservation.status)) {
      await db.query(
        'UPDATE vehicles SET status = "available" WHERE id = ?',
        [reservation.vehicle_id]
      );
    }

    res.json({ success: true, message: 'Trajet annulé.' });
  } catch (err) {
    console.error('cancelRide error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
