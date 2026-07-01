const db = require('../config/db');

class Subscription {
  static async migrate() {
    // Create the subscriptions table for user subscriptions (if not exists)
    // This table tracks actual user subscriptions (not plan catalog)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        plan_type VARCHAR(50) NOT NULL COMMENT 'pay_per_min | pass_24h | mensuel | annuel',
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status ENUM('active','expired') NOT NULL DEFAULT 'active',
        amount_paid DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id),
        INDEX idx_status (status),
        INDEX idx_end_date (end_date)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  static async getAll() {
    const [rows] = await db.execute('SELECT * FROM subscriptions ORDER BY id ASC');
    return rows;
  }

  static async getById(id) {
    const [rows] = await db.execute('SELECT * FROM subscriptions WHERE id = ?', [id]);
    return rows[0];
  }

  static async getActiveByUserId(userId) {
    const [rows] = await db.execute(
      `SELECT * FROM subscriptions
       WHERE user_id = ? AND status = 'active' AND end_date >= CURDATE()
       ORDER BY end_date DESC LIMIT 1`,
      [userId]
    );
    return rows[0] || null;
  }

  static async expireOldSubscriptions() {
    await db.execute(
      `UPDATE subscriptions SET status = 'expired'
       WHERE status = 'active' AND end_date < CURDATE()`
    );
  }
}

module.exports = Subscription;