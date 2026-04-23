const express = require('express');
const router = express.Router();
const { createRazorpayOrder, verifyRazorpayPayment, processRefund } = require('../controllers/paymentController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/create-order', protect, createRazorpayOrder);
router.post('/verify', protect, verifyRazorpayPayment);
router.post('/refund', protect, admin, processRefund);

module.exports = router;
