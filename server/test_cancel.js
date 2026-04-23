require('dotenv').config();
const mongoose = require('mongoose');
const Booking = require('./src/models/Booking');
const User = require('./src/models/User');

const testCancelBooking = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/resort');
        console.log('Connected to DB');

        // Check if there are any bookings
        const bookings = await Booking.find({});
        console.log('Bookings found:', bookings.length);

        if (bookings.length > 0) {
            console.log('First booking:', {
                id: bookings[0]._id,
                isCancelled: bookings[0].isCancelled,
                paymentStatus: bookings[0].paymentStatus
            });
        }

        // Check if there are admin users
        const admins = await User.find({ isAdmin: true });
        console.log('Admin users found:', admins.length);

        if (admins.length > 0) {
            console.log('First admin:', {
                id: admins[0]._id,
                name: admins[0].name,
                email: admins[0].email,
                isAdmin: admins[0].isAdmin
            });
        }

        process.exit(0);
    } catch (error) {
        console.error('ERROR:', error.message);
        process.exit(1);
    }
};

testCancelBooking();