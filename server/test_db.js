require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');

const test = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/resort');
        console.log('Connected to DB');
        const users = await User.find({});
        console.log('Users found:', users.length);
        process.exit(0);
    } catch (error) {
        console.error('ERROR:', error.message);
        process.exit(1);
    }
};

test();
