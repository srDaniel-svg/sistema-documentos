const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testCompleteFlow() {
    const randomSuffix = Math.floor(Math.random() * 10000);
    const newUser = {
        username: `usuario${randomSuffix}`,
        email: `usuario${randomSuffix}@test.com`,
        password: 'password123',
        nombre: 'Usuario de Prueba',
        rol: 'interno',
        cargo: 'Tester'
    };

    console.log('=== PRUEBA DE REGISTRO Y LOGIN SIN VERIFICACIÓN ===\n');

    // PASO 1: Registrar usuario
    console.log(`1️⃣ Registrando usuario: ${newUser.username}`);
    try {
        const registerResponse = await axios.post(`${BASE_URL}/register`, newUser);
        console.log('✅ Registro exitoso!');
        console.log('   Mensaje:', registerResponse.data.mensaje);
        console.log('   Usuario creado:', registerResponse.data.user.username);
    } catch (error) {
        console.error('❌ Error en registro:', error.response?.data || error.message);
        return;
    }

    // PASO 2: Intentar login inmediatamente (sin verificar correo)
    console.log(`\n2️⃣ Intentando login inmediato con: ${newUser.username}`);
    try {
        const loginResponse = await axios.post(`${BASE_URL}/login`, {
            username: newUser.username,
            password: newUser.password
        });
        console.log('✅ Login exitoso!');
        console.log('   Usuario:', loginResponse.data.user.username);
        console.log('   Email:', loginResponse.data.user.email);
        console.log('   Rol:', loginResponse.data.user.rol);
        console.log('   Token recibido:', loginResponse.data.token ? 'Sí' : 'No');
        console.log('\n🎉 PRUEBA COMPLETADA: El usuario puede registrarse e iniciar sesión inmediatamente');
    } catch (error) {
        console.error('❌ Error en login:', error.response?.data || error.message);
    }
}

testCompleteFlow();
