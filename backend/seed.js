// Full DB seed script: create all missing tables and populate with sample data
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const db = require('./config/db');

async function seed() {
  try {
    const conn = await db.getConnection();
    conn.release();
    console.log('✅ Connected to database\n');

    // ─── 1. STATIONS ──────────────────────────────────────────────────────────
    await db.execute(`
      CREATE TABLE IF NOT EXISTS stations (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        address VARCHAR(200) NOT NULL,
        latitude DECIMAL(10,6) NOT NULL,
        longitude DECIMAL(10,6) NOT NULL,
        total_slots INT NOT NULL DEFAULT 10,
        available_slots INT NOT NULL DEFAULT 0,
        is_active TINYINT(1) NOT NULL DEFAULT 1
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ stations table ready');

    // Check if stations already exist
    const [existingStations] = await db.execute('SELECT COUNT(*) as cnt FROM stations');
    if (existingStations[0].cnt === 0) {
      await db.execute(`
        INSERT INTO stations (name, address, latitude, longitude, total_slots, available_slots, is_active) VALUES
        ('Station Centre-Ville', '1 Place de la République, Alger', 36.737232, 3.086472, 20, 8, 1),
        ('Station Bab Ezzouar', 'Université USTHB, Bab Ezzouar', 36.706820, 3.187900, 15, 5, 1),
        ('Station Rouiba', 'Zone Industrielle, Rouiba', 36.731860, 3.288740, 12, 3, 1),
        ('Station El Harrach', 'Cité Universitaire, El Harrach', 36.717830, 3.131750, 18, 6, 1),
        ('Station Hussein Dey', 'Rue Hassiba Ben Bouali, Hussein Dey', 36.735020, 3.109500, 10, 4, 1)
      `);
      console.log('  → 5 stations inserted');
    } else {
      console.log('  → stations already have data, skipping');
    }

    // ─── 2. VEHICLES ──────────────────────────────────────────────────────────
    await db.execute(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        type ENUM('scooter', 'bicycle', 'electric bicycle') NOT NULL,
        price_hour DECIMAL(10,2) NOT NULL,
        autonomy DECIMAL(10,2) NOT NULL,
        station_id INT UNSIGNED NOT NULL,
        bettery_level INT NOT NULL DEFAULT 100,
        status ENUM('available', 'reserved', 'Under Maintenance') NOT NULL DEFAULT 'available',
        latitude DECIMAL(10,6) NOT NULL DEFAULT 0,
        longitude DECIMAL(10,6) NOT NULL DEFAULT 0,
        last_seen_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ vehicles table ready');

    const [existingVehicles] = await db.execute('SELECT COUNT(*) as cnt FROM vehicles');
    if (existingVehicles[0].cnt === 0) {
      await db.execute(`
        INSERT INTO vehicles (code, type, price_hour, autonomy, station_id, bettery_level, status, latitude, longitude) VALUES
        ('GW-SC-001', 'scooter', 3.00, 80.00, 1, 95, 'available', 36.737232, 3.086472),
        ('GW-SC-002', 'scooter', 3.00, 75.00, 1, 72, 'available', 36.737232, 3.086472),
        ('GW-SC-003', 'scooter', 3.00, 80.00, 2, 88, 'available', 36.706820, 3.187900),
        ('GW-EB-001', 'electric bicycle', 2.00, 60.00, 1, 92, 'available', 36.737232, 3.086472),
        ('GW-EB-002', 'electric bicycle', 2.00, 55.00, 2, 45, 'available', 36.706820, 3.187900),
        ('GW-EB-003', 'electric bicycle', 2.00, 60.00, 3, 78, 'available', 36.731860, 3.288740),
        ('GW-EB-004', 'electric bicycle', 2.00, 60.00, 4, 20, 'Under Maintenance', 36.717830, 3.131750),
        ('GW-BC-001', 'bicycle', 1.00, 0.00, 1, 100, 'available', 36.737232, 3.086472),
        ('GW-BC-002', 'bicycle', 1.00, 0.00, 3, 100, 'available', 36.731860, 3.288740),
        ('GW-BC-003', 'bicycle', 1.00, 0.00, 5, 100, 'available', 36.735020, 3.109500),
        ('GW-SC-004', 'scooter', 3.00, 80.00, 4, 60, 'available', 36.717830, 3.131750),
        ('GW-SC-005', 'scooter', 3.00, 65.00, 5, 35, 'reserved', 36.735020, 3.109500)
      `);
      console.log('  → 12 vehicles inserted');
    } else {
      console.log('  → vehicles already have data, skipping');
    }

    // ─── 3. RESERVATIONS ──────────────────────────────────────────────────────
    await db.execute(`
      CREATE TABLE IF NOT EXISTS reservations (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(20) DEFAULT NULL,
        user_id INT UNSIGNED NOT NULL,
        vehicle_id INT UNSIGNED NOT NULL,
        station_id INT UNSIGNED NOT NULL,
        start_time DATETIME NOT NULL,
        end_time DATETIME DEFAULT NULL,
        total_price DECIMAL(10,2) DEFAULT 0.00,
        status ENUM('pending','in_progress','completed','cancelled') DEFAULT 'pending',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ reservations table ready');

    // ─── 4. RIDES ──────────────────────────────────────────────────────────────
    await db.execute(`
      CREATE TABLE IF NOT EXISTS rides (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        vehicle_id INT UNSIGNED NOT NULL,
        start_station_id INT UNSIGNED NOT NULL,
        end_station_id INT UNSIGNED DEFAULT NULL,
        started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        ended_at TIMESTAMP NULL DEFAULT NULL,
        duration_min INT DEFAULT NULL,
        cost DECIMAL(10,2) DEFAULT NULL,
        status ENUM('not_started','in_progress','arrived','cancelled') NOT NULL DEFAULT 'not_started'
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ rides table ready');

    // ─── 5. MAINTENANCE ───────────────────────────────────────────────────────
    await db.execute(`
      CREATE TABLE IF NOT EXISTS maintenance (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        vehicle_id INT UNSIGNED NOT NULL,
        description VARCHAR(250) NOT NULL,
        type ENUM('repair','cleaning','battery','other') NOT NULL,
        priorite ENUM('haute','urgent','base','terminée') NOT NULL DEFAULT 'base',
        status ENUM('pending','in progress','completed') NOT NULL DEFAULT 'pending',
        scheduled_date DATE NOT NULL,
        resolved_date DATE DEFAULT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ maintenance table ready');

    // Insert sample maintenance for the vehicle in maintenance
    const [existingMaint] = await db.execute('SELECT COUNT(*) as cnt FROM maintenance');
    if (existingMaint[0].cnt === 0) {
      await db.execute(`
        INSERT INTO maintenance (vehicle_id, description, type, priorite, status, scheduled_date)
        VALUES (7, 'Remplacement batterie défectueuse', 'battery', 'urgent', 'in progress', CURDATE())
      `);
      console.log('  → 1 maintenance record inserted');
    }

    // ─── FINAL: List tables ───────────────────────────────────────────────────
    console.log('\n=== ALL TABLES NOW ===');
    const [tables] = await db.execute("SHOW TABLES");
    tables.forEach(t => console.log(' ✓', Object.values(t)[0]));

    const [vCount] = await db.execute('SELECT COUNT(*) as cnt FROM vehicles');
    const [sCount] = await db.execute('SELECT COUNT(*) as cnt FROM stations');
    console.log(`\n📊 Summary: ${vCount[0].cnt} vehicles, ${sCount[0].cnt} stations`);

    console.log('\n✅ Seed complete! Restart the server now.\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
