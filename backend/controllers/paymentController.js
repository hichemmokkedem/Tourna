const Payment = require('../models/Payment');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const db = require('../config/db');

// ─── Plan definitions ──────────────────────────────────────────────────────────
const PLANS = {
  1: { title: 'Ticket 1h', plan_type: 'ticket_1h', duration_hours: 1 },
  2: { title: 'Pass 24h', plan_type: 'pass_24h', duration_days: 1 },
  3: { title: 'Pass Mensuel', plan_type: 'mensuel', duration_days: 30 },
  4: { title: 'Pass Annuel', plan_type: 'annuel', duration_days: 365 },
};

// Helper to calculate total unpaid debt for a user
const getUserDebtAmount = async (userId) => {
  const [rows] = await db.query(`
    SELECT COALESCE(SUM(r.total_price), 0) AS total_debt
    FROM reservations r
    WHERE r.user_id = ? 
      AND r.status = 'completed' 
      AND r.total_price > 0 
      AND r.id NOT IN (
        SELECT ride_id FROM payments WHERE user_id = ? AND ride_id IS NOT NULL AND status = 'completed'
      )
  `, [userId, userId]);
  return parseFloat(rows[0].total_debt || 0);
};

// ─── GET USER DEBT ─────────────────────────────────────────────────────────────
exports.getUserDebt = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const debt = await getUserDebtAmount(userId);

    // Retrieve unpaid reservations details
    const [unpaidRides] = await db.query(`
      SELECT r.*, v.code AS vehicle_code, v.type AS vehicle_type
      FROM reservations r
      JOIN vehicles v ON r.vehicle_id = v.id
      WHERE r.user_id = ? 
        AND r.status = 'completed' 
        AND r.total_price > 0 
        AND r.id NOT IN (
          SELECT ride_id FROM payments WHERE user_id = ? AND ride_id IS NOT NULL AND status = 'completed'
        )
      ORDER BY r.end_time DESC
    `, [userId, userId]);

    return res.status(200).json({
      success: true,
      debt,
      unpaidRides
    });
  } catch (err) {
    console.error('Get user debt error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── CREATE STRIPE PAYMENT INTENT ─────────────────────────────────────────────
exports.createPaymentIntent = async (req, res) => {
  try {
    const { amount, subscription_id, pay_all_debts } = req.body;
    const user_id = req.session.user.id;

    // ── Mode: Payer TOUTES les dettes en un seul paiement ──
    if (pay_all_debts) {
      const totalDebt = await getUserDebtAmount(user_id);
      if (totalDebt <= 0) {
        return res.status(400).json({ success: false, message: 'Aucune dette à payer.' });
      }
      // Stripe minimum is 0.50 €. If total debt is less, we charge the minimum.
      const STRIPE_MIN = 0.50;
      const amountToCharge = Math.max(totalDebt, STRIPE_MIN);
      const amountInCents = Math.round(amountToCharge * 100);

      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: 'eur',
        metadata: {
          user_id: String(user_id),
          pay_all_debts: 'true',
          real_debt: String(totalDebt.toFixed(2)),
        },
      });

      return res.status(200).json({
        success: true,
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        total_debt: totalDebt,
        amount_charged: amountToCharge,
        stripe_minimum_applied: amountToCharge > totalDebt,
      });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Montant invalide.' });
    }

    // If trying to buy a subscription, block if they have unpaid debt
    if (subscription_id) {
      const debt = await getUserDebtAmount(user_id);
      if (debt > 0) {
        return res.status(403).json({
          success: false,
          has_debt: true,
          debt_amount: debt,
          message: `Vous avez une dette impayée de ${debt.toFixed(2)} €. Veuillez régler vos pénalités avant d'acheter un abonnement.`
        });
      }
    }

    // Stripe expects amount in smallest currency unit
    const amountInCents = Math.round(parseFloat(amount) * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'eur',
      metadata: {
        user_id: String(user_id),
        subscription_id: subscription_id ? String(subscription_id) : '',
      },
    });

    return res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (err) {
    console.error('Create payment intent error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Erreur serveur.' });
  }
};

// ─── CONFIRM PAYMENT (after Stripe confirms on client side) ────────────────────
exports.confirmStripePayment = async (req, res) => {
  try {
    const { paymentIntentId, subscription_id, pay_all_debts, amount } = req.body;
    const user_id = req.session.user.id;

    // Verify payment status directly with Stripe (never trust client)
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: `Paiement non confirmé (status: ${paymentIntent.status})`,
      });
    }

    const isDebtPayment = pay_all_debts || paymentIntent.metadata.pay_all_debts === 'true';
    const finalSubId = subscription_id || paymentIntent.metadata.subscription_id;

    // ── Mode: Règlement de TOUTES les dettes ──
    if (isDebtPayment) {
      // Get all unpaid rides for this user
      const [unpaidRides] = await db.query(`
        SELECT r.*
        FROM reservations r
        WHERE r.user_id = ?
          AND r.status = 'completed'
          AND r.total_price > 0
          AND r.id NOT IN (
            SELECT ride_id FROM payments
            WHERE user_id = ? AND ride_id IS NOT NULL AND status = 'completed'
          )
      `, [user_id, user_id]);

      // Insert one payment record per unpaid ride to clear the debt
      for (const ride of unpaidRides) {
        await Payment.create({
          user_id,
          subscription_id: null,
          ride_id: ride.id,
          amount: parseFloat(ride.total_price),
          method: 'stripe',
          status: 'completed',
        });
      }

      return res.status(201).json({
        success: true,
        message: `${unpaidRides.length} pénalité(s) réglée(s) avec succès. Votre compte est maintenant en règle !`,
        rides_cleared: unpaidRides.length,
      });
    }

    // ── Mode: Achat d'abonnement / ticket ──
    const payment = await Payment.create({
      user_id,
      subscription_id: finalSubId ? parseInt(finalSubId) : null,
      ride_id: null,
      amount: parseFloat(amount),
      method: 'stripe',
      status: 'completed',
    });

    let subscriptionEntry = null;
    let plan = null;

    if (finalSubId) {
      plan = PLANS[finalSubId];
      if (plan) {
        const startDate = new Date();
        const endDate = new Date();
        if (plan.duration_hours) {
          endDate.setHours(endDate.getHours() + plan.duration_hours);
        } else if (plan.duration_days) {
          endDate.setDate(endDate.getDate() + plan.duration_days);
        }

        await db.execute(
          `UPDATE user_subscriptions SET status = 'expired' WHERE user_id = ? AND status = 'active'`,
          [user_id]
        );

        const [result] = await db.execute(
          `INSERT INTO user_subscriptions (user_id, plan_type, start_date, end_date, status, amount_paid)
           VALUES (?, ?, ?, ?, 'active', ?)`,
          [user_id, plan.plan_type, startDate, endDate, parseFloat(amount)]
        );

        const [rows] = await db.execute(
          'SELECT * FROM user_subscriptions WHERE id = ?',
          [result.insertId]
        );
        subscriptionEntry = rows[0];
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Paiement confirmé avec succès.',
      payment,
      subscription: subscriptionEntry,
      plan: plan || null,
    });
  } catch (err) {
    console.error('Confirm payment error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Erreur serveur.' });
  }
};

// ─── CREATE PAYMENT (legacy — kept for backward compat) ───────────────────────
exports.createPayment = async (req, res) => {
  try {
    const { subscription_id, ride_id, amount, method, status } = req.body;
    const user_id = req.session.user.id;

    const payment = await Payment.create({
      user_id,
      subscription_id,
      ride_id,
      amount,
      method,
      status,
    });

    return res.status(201).json({
      success: true,
      message: 'Payment created successfully',
      payment,
    });
  } catch (err) {
    console.error('Create payment error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── GET USER PAYMENTS ─────────────────────────────────────────────────────────
exports.getUserPayments = async (req, res) => {
  try {
    const user_id = req.session.user.id;
    const payments = await Payment.getUserPayments(user_id);

    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (err) {
    console.error('Get payments error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};