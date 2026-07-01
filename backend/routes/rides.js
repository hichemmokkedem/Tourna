const express = require('express');
const router = express.Router();
const rideController = require('../controllers/rideController');
const requireAuth = require('../middleware/requireAuth');

// All ride routes require authentication
router.get('/', requireAuth, rideController.getUserRides);
router.get('/active', requireAuth, rideController.getActiveRide);
router.post('/unlock', requireAuth, rideController.unlockVehicle);
router.patch('/:id/end', requireAuth, rideController.endRide);
router.patch('/:id/cancel', requireAuth, rideController.cancelRide);

module.exports = router;
