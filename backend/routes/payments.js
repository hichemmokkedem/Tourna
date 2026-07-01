const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const requireAuth = require('../middleware/requireAuth');

router.post('/create', requireAuth, paymentController.createPayment);
router.get('/my-payments', requireAuth, paymentController.getUserPayments);
router.get('/debt', requireAuth, paymentController.getUserDebt);
router.post('/create-intent', requireAuth, paymentController.createPaymentIntent);
router.post('/confirm', requireAuth, paymentController.confirmStripePayment);

module.exports = router;