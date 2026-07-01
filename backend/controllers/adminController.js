const db = require("../config/db");

// #############################
//     USERS CRUD (Admin)
// #############################

// 1. Get all users
exports.getAllUsers = async (req, res) => {
    try {
        const query = "SELECT id, full_name, email, phone, role, is_active, created_at FROM users";
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (err) {
        res.status(500).json(err);
    }
};

// 2. Suspend / Activate user
exports.toggleUserStatus = async (req, res) => {
    try {
        const userId = req.params.id;

        const query = "UPDATE users SET is_active = NOT is_active WHERE id = ?";
        await db.query(query, [userId]);

        res.json({ message: "User status updated" });
    } catch (err) {
        res.status(500).json(err);
    }
};

// 3. Change role
exports.changeUserRole = async (req, res) => {
    try {
        const userId = req.params.id;
        const { role } = req.body;

        if (!["admin", "user"].includes(role)) {
            return res.status(400).json({ message: "Invalid role" });
        }

        const query = "UPDATE users SET role = ? WHERE id = ?";
        await db.query(query, [role, userId]);

        res.json({ message: "Role updated" });
    } catch (err) {
        res.status(500).json(err);
    }
};

// 4. Delete user
exports.deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;

        const query = "DELETE FROM users WHERE id = ?";
        await db.query(query, [userId]);

        res.json({ message: "User deleted" });
    } catch (err) {
        res.status(500).json(err);
    }
};


// ===============================
// MAINTENANCE CRUD
// ===============================

// 1. Get all maintenance tasks
exports.getAllMaintenance = async (req, res) => {
    try {
        const query = `
            SELECT m.*, v.type AS vehicle_type, v.code AS vehicle_code
            FROM maintenance m
            JOIN vehicles v ON m.vehicle_id = v.id
            ORDER BY m.scheduled_date DESC
        `;

        const [rows] = await db.query(query);
        res.json(rows);
    } catch (err) {
        res.status(500).json(err);
    }
};


// 2. Create maintenance task
exports.createMaintenance = async (req, res) => {
    try {
        const {
            vehicle_id,
            description,
            type,
            priorite,
            status,
            scheduled_date
        } = req.body;

        if (!vehicle_id || !description || !type || !priorite || !status || !scheduled_date) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const query = `
            INSERT INTO maintenance 
            (vehicle_id, description, type, priorite, status, scheduled_date)
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(query, [
            vehicle_id,
            description,
            type,
            priorite,
            status,
            scheduled_date
        ]);

        res.json({
            message: "Maintenance created successfully",
            id: result.insertId
        });

    } catch (err) {
        res.status(500).json(err);
    }
};


// 3. Delete maintenance task
exports.deleteMaintenance = async (req, res) => {
    try {
        const maintenanceId = req.params.id;

        const query = "DELETE FROM maintenance WHERE id = ?";
        await db.query(query, [maintenanceId]);

        res.json({ message: "Maintenance deleted successfully" });
    } catch (err) {
        res.status(500).json(err);
    }
};


// ===============================
// VEHICLE CRUD
// ===============================


// 1. Get all vehicles
exports.getAllVehicles = async (req, res) => {
    try {
        const query = `
            SELECT v.*, s.name AS station_name
            FROM vehicles v
            JOIN stations s ON v.station_id = s.id
            ORDER BY v.id DESC
        `;

        const [rows] = await db.query(query);
        res.json(rows);

    } catch (err) {
        res.status(500).json(err);
    }
};


// 2. Create vehicle
exports.createVehicle = async (req, res) => {
    try {
        const {
            code,
            type,
            price_hour,
            autonomy,
            station_id,
            bettery_level,
            status,
            latitude,
            longitude
        } = req.body;

        if (
            !code ||
            !type ||
            !price_hour ||
            !autonomy ||
            !station_id ||
            !bettery_level ||
            !status
        ) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const query = `
            INSERT INTO vehicles 
            (code, type, price_hour, autonomy, station_id, bettery_level, status, latitude, longitude)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(query, [
            code,
            type,
            price_hour,
            autonomy,
            station_id,
            bettery_level,
            status,
            latitude || 0,
            longitude || 0
        ]);

        res.json({
            message: "Vehicle created successfully",
            id: result.insertId
        });

    } catch (err) {
        res.status(500).json(err);
    }
};


// 3. Update vehicle
exports.updateVehicle = async (req, res) => {
    try {
        const vehicleId = req.params.id;

        const {
            code,
            type,
            price_hour,
            autonomy,
            station_id,
            bettery_level,
            status,
            latitude,
            longitude
        } = req.body;

        const query = `
            UPDATE vehicles SET
                code = ?,
                type = ?,
                price_hour = ?,
                autonomy = ?,
                station_id = ?,
                bettery_level = ?,
                status = ?,
                latitude = ?,
                longitude = ?
            WHERE id = ?
        `;

        await db.query(query, [
            code,
            type,
            price_hour,
            autonomy,
            station_id,
            bettery_level,
            status,
            latitude,
            longitude,
            vehicleId
        ]);

        res.json({ message: "Vehicle updated successfully" });

    } catch (err) {
        res.status(500).json(err);
    }
};


// 4. Delete vehicle
exports.deleteVehicle = async (req, res) => {
    try {
        const vehicleId = req.params.id;

        const query = "DELETE FROM vehicles WHERE id = ?";
        await db.query(query, [vehicleId]);

        res.json({ message: "Vehicle deleted successfully" });

    } catch (err) {
        res.status(500).json(err);
    }
};


// ===============================
// RESERVATIONS CRUD
// ===============================

// 1. Get all reservations
exports.getAllReservations = async (req, res) => {
    try {
        const query = `
            SELECT 
                r.*,
                u.full_name AS user_name,
                v.code AS vehicle_name,
                s.name AS station_name
            FROM reservations r
            JOIN users u ON r.user_id = u.id
            JOIN vehicles v ON r.vehicle_id = v.id
            JOIN stations s ON r.station_id = s.id
            ORDER BY r.id DESC
        `;

        const [rows] = await db.query(query);
        res.json(rows);

    } catch (err) {
        res.status(500).json(err);
    }
};


// 2. Cancel reservation
exports.cancelReservation = async (req, res) => {
    try {
        const reservationId = req.params.id;

        // Fetch reservation to get vehicle_id and current status
        const [rows] = await db.query(
            'SELECT * FROM reservations WHERE id = ?',
            [reservationId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Réservation introuvable.' });
        }

        const reservation = rows[0];

        await db.query(
            "UPDATE reservations SET status = 'cancelled' WHERE id = ?",
            [reservationId]
        );

        // Free vehicle if it was in use
        if (['pending', 'in_progress'].includes(reservation.status)) {
            await db.query(
                'UPDATE vehicles SET status = "available" WHERE id = ?',
                [reservation.vehicle_id]
            );
        }

        res.json({ success: true, message: "Réservation annulée." });

    } catch (err) {
        res.status(500).json(err);
    }
};


// 3. Get reservation details (for modal)
exports.getReservationById = async (req, res) => {
    try {
        const reservationId = req.params.id;

        const query = `
            SELECT 
                r.*,
                u.full_name AS user_name,
                v.code AS vehicle_name,
                s.name AS station_name
            FROM reservations r
            JOIN users u ON r.user_id = u.id
            JOIN vehicles v ON r.vehicle_id = v.id
            JOIN stations s ON r.station_id = s.id
            WHERE r.id = ?
        `;

        const [rows] = await db.query(query, [reservationId]);

        res.json(rows[0]);

    } catch (err) {
        res.status(500).json(err);
    }
};


// ===============================
// PAYMENTS
// ===============================

// Get all payments with user info
exports.getAllPayments = async (req, res) => {
    try {
        const query = `
            SELECT p.*, u.full_name AS user_name
            FROM payments p
            JOIN users u ON p.user_id = u.id
            ORDER BY p.created_at DESC
        `;
        const [rows] = await db.query(query);
        res.json({ success: true, payments: rows });
    } catch (err) {
        res.status(500).json(err);
    }
};


// ===============================
// DASHBOARD STATS
// ===============================

exports.getDashboardStats = async (req, res) => {
    try {
        const [[vehicleStats]] = await db.query(`
            SELECT
                COUNT(*) AS total,
                SUM(status = 'available') AS available,
                SUM(status = 'reserved') AS rented,
                SUM(status = 'Under Maintenance') AS maintenance
            FROM vehicles
        `);

        const [[userStats]] = await db.query(`
            SELECT
                COUNT(*) AS total,
                SUM(is_active = 1) AS active,
                SUM(is_active = 0) AS suspended
            FROM users
        `);

        const [[reservationStats]] = await db.query(`
            SELECT
                COUNT(*) AS total,
                SUM(status = 'in_progress') AS in_progress,
                SUM(status = 'completed') AS completed,
                SUM(status = 'cancelled') AS cancelled
            FROM reservations
        `);

        const [[revenueStats]] = await db.query(`
            SELECT
                COALESCE(SUM(amount), 0) AS total_revenue,
                COALESCE(SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END), 0) AS paid_revenue
            FROM payments
        `);

        // Recent reservations (last 5)
        const [recentRides] = await db.query(`
            SELECT r.*, u.full_name AS user_name, v.code AS vehicle_code, s.name AS station_name
            FROM reservations r
            JOIN users u ON r.user_id = u.id
            JOIN vehicles v ON r.vehicle_id = v.id
            JOIN stations s ON r.station_id = s.id
            ORDER BY r.id DESC
            LIMIT 5
        `);

        res.json({
            success: true,
            vehicles: vehicleStats,
            users: userStats,
            reservations: reservationStats,
            revenue: revenueStats,
            recentRides,
        });
    } catch (err) {
        console.error('getDashboardStats error:', err);
        res.status(500).json(err);
    }
};