const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');

// Public routes
router.get('/', vehicleController.getAllVehicles);
router.get('/:id', vehicleController.getVehicleById);

module.exports = router;
