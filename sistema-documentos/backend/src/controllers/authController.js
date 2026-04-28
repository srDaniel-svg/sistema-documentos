const { SECRET_KEY } = require("../config/config");
const User = require("../models/User");
const VerificationToken = require("../models/VerificationToken");
const { sendVerificationEmail } = require("../services/emailService");
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const login = async (req, res) => {
    const { username, password } = req.body;
    console.log(`🔑 Intento de login para el usuario: ${username}`);

    try {
        const user = await User.findOne({ where: { username } });

        if (!user) {
            return res.status(401).json({ mensaje: "Usuario o contraseña incorrectos" });
        }

        // Verificar contraseña usando bcrypt
        const passwordValida = await user.validarPassword(password);

        if (!passwordValida) {
            return res.status(401).json({ mensaje: "Usuario o contraseña incorrectos" });
        }

        // Verificación de correo desactivada - todos los usuarios pueden iniciar sesión
        // if (!user.isVerified) {
        //     return res.status(401).json({ mensaje: "Por favor verifica tu correo electrónico antes de iniciar sesión." });
        // }

        // Actualizar último acceso
        await user.update({ ultimoAcceso: new Date() });

        const token = jwt.sign(
            { id: user.id, username: user.username, rol: user.rol, nombre: user.nombre },
            SECRET_KEY,
            { expiresIn: "8h" } // Aumentado a 8 horas
        );

        return res.json({
            mensaje: "¡Inicio de sesión exitoso!",
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                rol: user.rol,
                nombre: user.nombre,
                cargo: user.cargo,
                departamento: user.departamento
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error en el servidor" });
    }
};

const verifyEmail = async (req, res) => {
    const { token } = req.params;

    try {
        // Buscar el token en la tabla separada
        const verificationRecord = await VerificationToken.findOne({ where: { token } });

        if (!verificationRecord) {
            return res.status(400).json({ mensaje: "Token de verificación inválido o expirado" });
        }

        // Buscar al usuario asociado
        const user = await User.findByPk(verificationRecord.userId);

        if (!user) {
            return res.status(400).json({ mensaje: "Usuario no encontrado" });
        }

        // Verificar usuario
        user.isVerified = true;
        await user.save();

        // Opcional: Eliminar el token usado para mantener limpia la tabla
        await verificationRecord.destroy();

        return res.json({ mensaje: "¡Cuenta verificada exitosamente! Ya puedes iniciar sesión." });
    } catch (error) {
        console.error("Error al verificar email:", error);
        return res.status(500).json({ mensaje: "Error al verificar la cuenta" });
    }
};

const register = async (req, res) => {
    const { username, email, password, rol, nombre, cargo, departamento, telefono } = req.body;

    try {
        // Verificar si el usuario ya existe
        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            return res.status(400).json({ mensaje: "El usuario ya existe" });
        }

        // Verificar si el email ya existe
        const existingEmail = await User.findOne({ where: { email } });
        if (existingEmail) {
            return res.status(400).json({ mensaje: "El email ya está registrado" });
        }

        // Crear usuario directamente como verificado (sin verificación de correo)
        const user = await User.create({
            username,
            email,
            password,
            rol: rol || 'interno',
            nombre,
            cargo,
            departamento,
            telefono,
            activo: true,
            isVerified: true // Usuario verificado automáticamente
        });

        return res.status(201).json({
            mensaje: "¡Registro exitoso! Ya puedes iniciar sesión.",
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                rol: user.rol
            }
        });

    } catch (error) {
        console.error("Error al registrar:", error);

        // Manejar errores de validación de Sequelize
        if (error.name === 'SequelizeValidationError') {
            const errores = error.errors.map(err => err.message);
            return res.status(400).json({ mensaje: errores.join(', ') });
        }

        return res.status(500).json({ mensaje: "Error al registrar usuario" });
    }
};

const getProtected = (req, res) => {
    res.json({ mensaje: `Hola ${req.user.username}, estás autorizado`, user: req.user });
};

// Seed inicial (opcional)
const seedUsers = async () => {
    try {
        const count = await User.count();
        if (count === 0) {
            // Las contraseñas se encriptarán automáticamente con el hook beforeCreate
            await User.bulkCreate([
                {
                    username: "admin",
                    email: "admin@sistema.com",
                    password: "1234",
                    rol: "admin",
                    nombre: "Administrador del Sistema",
                    cargo: "Admin Sistema",
                    departamento: "Tecnología",
                    activo: true
                },
                {
                    username: "interno1",
                    email: "interno1@sistema.com",
                    password: "1234",
                    rol: "interno",
                    nombre: "Usuario Interno",
                    cargo: "Administrativo",
                    departamento: "Administración",
                    activo: true
                },
                {
                    username: "externo1",
                    email: "externo1@sistema.com",
                    password: "1234",
                    rol: "externo",
                    nombre: "Usuario Externo",
                    cargo: "Visitante",
                    departamento: "Externo",
                    activo: true
                },
            ], {
                individualHooks: true // IMPORTANTE: Esto activa los hooks para cada registro
            });
            console.log("✅ Usuarios demo creados con contraseñas encriptadas");
        }
    } catch (error) {
        console.error("❌ Error al sembrar usuarios:", error);
    }
};

// Obtener todos los usuarios (para panel de admin)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] }, // No enviar contraseñas
            order: [['createdAt', 'DESC']]
        });
        return res.json(users);
    } catch (error) {
        console.error("Error al obtener usuarios:", error);
        return res.status(500).json({ mensaje: "Error al obtener usuarios" });
    }
};

const searchUsers = async (req, res) => {
    const { query } = req.query;
    console.log(`🔍 Buscando usuarios con query: "${query}"`);

    try {
        if (!query || query.length < 2) {
            return res.json([]);
        }

        const { Op } = require('sequelize');

        // Búsqueda flexible
        const whereClause = {
            [Op.or]: [
                { nombre: { [Op.iLike]: `%${query}%` } },
                { cargo: { [Op.iLike]: `%${query}%` } },
                { username: { [Op.iLike]: `%${query}%` } },
                { email: { [Op.iLike]: `%${query}%` } } // Añadido búsqueda por email también
            ]
        };

        // Si no es Postgres, usar Op.like como fallback (por seguridad)
        // const isPostgres = sequelize.options.dialect === 'postgres';
        // if (!isPostgres) { ... }

        const users = await User.findAll({
            where: whereClause,
            attributes: ['id', 'nombre', 'cargo', 'departamento', 'rol', 'email'],
            limit: 20, // Aumentado límite
            order: [['nombre', 'ASC']]
        });

        console.log(`✅ Encontrados ${users.length} usuarios para "${query}"`);
        return res.json(users);
    } catch (error) {
        console.error("❌ Error al buscar usuarios:", error);
        return res.status(500).json({ mensaje: "Error al buscar usuarios" });
    }
};

module.exports = {
    login,
    register,
    verifyEmail,
    getProtected,
    seedUsers,
    getAllUsers,
    searchUsers
};
