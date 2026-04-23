require('dotenv').config();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./src/models/User');
const Booking = require('./src/models/Booking');

const testCancelBooking = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/resort');
        console.log('✓ Connected to DB');

        // Get admin user
        const admin = await User.findOne({ isAdmin: true });
        if (!admin) {
            console.log('✗ No admin user found');
            process.exit(1);
        }
        console.log('✓ Found admin user:', admin.email);

        // Get a booking
        const booking = await Booking.findOne({ isCancelled: false });
        if (!booking) {
            console.log('✗ No active booking found');
            process.exit(1);
        }
        console.log('✓ Found booking:', booking._id);

        // Create token
        const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET);
        console.log('✓ Generated JWT token');

        // Test cancel endpoint
        console.log('\n--- Testing Cancel Endpoint ---');
        const cancelResponse = await fetch(`http://localhost:5000/api/bookings/${booking._id}/cancel`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const cancelData = await cancelResponse.json();
        console.log('Status:', cancelResponse.status);
        console.log('Response:', JSON.stringify(cancelData, null, 2));

        if (cancelResponse.ok) {
            console.log('✓ Cancel booking successful!');
        } else {
            console.log('✗ Cancel booking failed:', cancelData.message);
        }

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('Test error:', error.message);
        process.exit(1);
    }
};

testCancelBooking();
