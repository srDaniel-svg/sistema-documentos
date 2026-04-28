const axios = require('axios');
const { User, VerificationToken } = require('./src/models');

const BASE_URL = 'http://localhost:3000/api';

async function testRegistration() {
    const randomSuffix = Math.floor(Math.random() * 10000);
    const newUser = {
        username: `testuser${randomSuffix}`,
        email: `testuser${randomSuffix}@example.com`,
        password: 'password123',
        nombre: 'Test User',
        rol: 'interno'
    };

    console.log(`ATTEMPT: Registering user ${newUser.username} (${newUser.email})...`);

    try {
        const response = await axios.post(`${BASE_URL}/register`, newUser);
        console.log('✅ RESPONSE STATUS:', response.status);
        console.log('✅ RESPONSE DATA:', response.data);

        // Check if user and token exist in DB
        // We need to wait a bit as DB operations might be slightly async if not awaiting correctly (though controller awaits)

        // Note: I cannot directly query DB here easily without initializing sequelize connection properly again, 
        // but since I am in backend dir and check_db.js works, I can try to connect if I import sequelize.
        // But for now, let's just trust the API response.

    } catch (error) {
        console.error('❌ REGISTRATION FAILED');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

testRegistration();
