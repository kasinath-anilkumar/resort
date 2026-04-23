require('dotenv').config();
const jwt = require('jsonwebtoken');

const testCancelAPI = async () => {
    try {
        // Generate a token for the admin user (assuming we know the admin ID)
        const adminId = '69c6934256e153d952424c81'; // From the test above
        const token = jwt.sign({ id: adminId }, process.env.JWT_SECRET);

        console.log('Generated token:', token.substring(0, 20) + '...');

        // Make the API call
        const bookingId = '69ea3e24109a6ce789ca65ca'; // From the test above

        const response = await fetch('http://localhost:5000/api/bookings/' + bookingId + '/cancel', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        console.log('Response status:', response.status);
        console.log('Response data:', data);

    } catch (error) {
        console.error('Test error:', error.message);
    }
};

testCancelAPI();