const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const sequelize = require('../config/database');
const { BCRYPT_ROUNDS } = require('../config/config');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: {
            msg: 'El nombre de usuario ya está en uso'
        },
        validate: {
            notEmpty: {
                msg: 'El nombre de usuario no puede estar vacío'
            },
            len: {
                args: [3, 50],
                msg: 'El nombre de usuario debe tener entre 3 y 50 caracteres'
            }
        }
    },
    email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: {
            msg: 'El email ya está registrado'
        },
        validate: {
            isEmail: {
                msg: 'Debe ser un email válido'
            },
            notEmpty: {
                msg: 'El email no puede estar vacío'
            }
        }
    },
    password: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'La contraseña no puede estar vacía'
            },
            len: {
                args: [4, 255],
                msg: 'La contraseña debe tener al menos 4 caracteres'
            }
        }
    },
    rol: {
        type: DataTypes.ENUM('admin', 'interno', 'externo'),
        allowNull: false,
        defaultValue: 'interno',
        validate: {
            isIn: {
                args: [['admin', 'interno', 'externo']],
                msg: 'El rol debe ser: admin, interno o externo'
            }
        }
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: true,
        validate: {
            len: {
                args: [0, 100],
                msg: 'El nombre no puede exceder 100 caracteres'
            }
        }
    },
    cargo: {
        type: DataTypes.STRING(100),
        allowNull: true,
        validate: {
            len: {
                args: [0, 100],
                msg: 'El cargo no puede exceder 100 caracteres'
            }
        }
    },
    departamento: {
        type: DataTypes.STRING(100),
        allowNull: true,
        validate: {
            len: {
                args: [0, 100],
                msg: 'El departamento no puede exceder 100 caracteres'
            }
        }
    },
    telefono: {
        type: DataTypes.STRING(20),
        allowNull: true,
        validate: {
            len: {
                args: [0, 20],
                msg: 'El teléfono no puede exceder 20 caracteres'
            }
        }
    },
    activo: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        allowNull: false
    },
    ultimoAcceso: {
        type: DataTypes.DATE,
        allowNull: true
    },
    // Relación con Area (Department)
    areaId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'Areas',
            key: 'id'
        }
    },
    isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false
    }
}, {
    timestamps: true, // Agrega createdAt y updatedAt automáticamente
    indexes: [
        {
            unique: true,
            fields: ['username']
        },
        {
            unique: true,
            fields: ['email']
        },
        {
            fields: ['rol']
        },
        {
            fields: ['activo']
        }
    ],
    hooks: {
        // Hook para encriptar contraseña antes de crear usuario
        beforeCreate: async (user) => {
            if (user.password) {
                const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
                user.password = await bcrypt.hash(user.password, salt);
            }
        },
        // Hook para encriptar contraseña antes de actualizar usuario
        beforeUpdate: async (user) => {
            if (user.changed('password')) {
                const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
                user.password = await bcrypt.hash(user.password, salt);
            }
        }
    }
});

// Método de instancia para validar contraseña
User.prototype.validarPassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// Método de instancia para obtener datos públicos (sin contraseña)
User.prototype.toJSON = function () {
    const values = Object.assign({}, this.get());
    delete values.password; // No exponer la contraseña
    return values;
};

module.exports = User;
