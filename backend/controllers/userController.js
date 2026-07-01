const db = require('../config/db');

// GET current user's profile
exports.getProfile = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const [rows] = await db.execute(
      'SELECT id, full_name, email, phone, role, is_active, created_at FROM users WHERE id = ?',
      [userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error('getProfile error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// UPDATE current user's profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const { full_name, phone } = req.body;

    if (!full_name || full_name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Full name must be at least 2 characters.' });
    }
    if (!phone || !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Phone number must be exactly 10 digits.' });
    }

    await db.execute(
      'UPDATE users SET full_name = ?, phone = ? WHERE id = ?',
      [full_name.trim(), phone, userId]
    );

    // Update session
    req.session.user.full_name = full_name.trim();

    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('updateProfile error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
