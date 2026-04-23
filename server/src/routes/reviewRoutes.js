const express = require('express');
const router = express.Router();
const { createReview, getRoomReviews, approveReview, getAllReviews } = require('../controllers/reviewController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, admin, getAllReviews)
    .post(protect, createReview);

router.get('/room/:roomId', getRoomReviews);
router.put('/:id/approve', protect, admin, approveReview);

module.exports = router;
