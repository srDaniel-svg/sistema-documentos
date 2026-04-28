require('dotenv').config();

module.exports = {
    SECRET_KEY: process.env.SECRET_KEY || "mi_clave_secreta_super_segura",
    BCRYPT_ROUNDS: 10
};
