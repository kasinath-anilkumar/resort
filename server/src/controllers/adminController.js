const Booking = require('../models/Booking');
const Room = require('../models/Room');
const User = require('../models/User');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res) => {
    try {
        const totalBookings = await Booking.countDocuments({});
        const rooms = await Room.find({}, 'totalRooms');
        const totalRooms = rooms.reduce((sum, room) => sum + (Number(room.totalRooms) || 1), 0);
        const totalUsers = await User.countDocuments({ isAdmin: false });

        const revenueData = await Booking.aggregate([
            { $match: { paymentStatus: 'Completed' } },
            { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } }
        ]);

        const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

        // Recently booked rooms
        const recentBookings = await Booking.find({}).sort({ createdAt: -1 }).limit(5).populate('user', 'name').populate('room', 'name');

        res.json({
            totalBookings,
            totalRooms,
            totalUsers,
            totalRevenue,
            recentBookings
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAdminStats };
