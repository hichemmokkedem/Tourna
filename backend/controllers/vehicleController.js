const db = require('../config/db');

// GET all vehicles (public)
exports.getAllVehicles = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT v.*, s.name AS station_name
      FROM vehicles v
      LEFT JOIN stations s ON v.station_id = s.id
      ORDER BY v.id DESC
    `);
    res.json({ success: true, vehicles: rows });
  } catch (err) {
    console.error('getAllVehicles error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET single vehicle by id (public)
exports.getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(`
      SELECT v.*, s.name AS station_name
      FROM vehicles v
      LEFT JOIN stations s ON v.station_id = s.id
      WHERE v.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    res.json({ success: true, vehicle: rows[0] });
  } catch (err) {
    console.error('getVehicleById error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
