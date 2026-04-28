const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Document = sequelize.define('Document', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    codigo: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: {
            msg: 'El código de documento ya existe'
        },
        validate: {
            notEmpty: {
                msg: 'El código no puede estar vacío'
            }
        }
    },
    tipoMovimiento: {
        type: DataTypes.ENUM('enviado', 'recibido'),
        allowNull: false,
        validate: {
            isIn: {
                args: [['enviado', 'recibido']],
                msg: 'El tipo de movimiento debe ser: enviado o recibido'
            }
        }
    },
    clasificacion: {
        type: DataTypes.ENUM('interno', 'externo'),
        allowNull: false,
        validate: {
            isIn: {
                args: [['interno', 'externo']],
                msg: 'La clasificación debe ser: interno o externo'
            }
        }
    },
    estado: {
        type: DataTypes.ENUM('pendiente', 'proceso', 'finalizado'),
        allowNull: false,
        defaultValue: 'pendiente',
        validate: {
            isIn: {
                args: [['pendiente', 'proceso', 'finalizado']],
                msg: 'El estado debe ser: pendiente, proceso o finalizado'
            }
        }
    },
    fechaRegistro: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    fechaEnvio: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    remitente: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'El remitente no puede estar vacío'
            },
            len: {
                args: [1, 200],
                msg: 'El remitente debe tener entre 1 y 200 caracteres'
            }
        }
    },
    destinatario: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'El destinatario no puede estar vacío'
            },
            len: {
                args: [1, 200],
                msg: 'El destinatario debe tener entre 1 y 200 caracteres'
            }
        }
    },
    cargo: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    quienRecibe: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    detalle: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'El detalle no puede estar vacío'
            }
        }
    },
    observaciones: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    // Metadatos del archivo
    archivo: {
        type: DataTypes.STRING(255), // Nombre del archivo guardado
        allowNull: true
    },
    archivoOriginal: {
        type: DataTypes.STRING(255), // Nombre original del archivo
        allowNull: true
    },
    archivoTamano: {
        type: DataTypes.INTEGER, // Tamaño en bytes
        allowNull: true,
        validate: {
            min: {
                args: [0],
                msg: 'El tamaño del archivo no puede ser negativo'
            }
        }
    },
    archivoTipo: {
        type: DataTypes.STRING(100), // MIME type
        allowNull: true
    },
    // Llave foránea a User (quien creó el documento)
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users', // Nombre de la tabla (Sequelize pluraliza automáticamente)
            key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT' // No permitir eliminar usuario si tiene documentos
    },
    // ID del usuario destinatario (Para integridad referencial)
    destinatarioId: {
        type: DataTypes.INTEGER,
        allowNull: true, // Opcional por si es externo
        references: {
            model: 'Users',
            key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
    },
    // Campos heredados para compatibilidad (se pueden eliminar después)
    creadoPor: {
        type: DataTypes.STRING(50),
        allowNull: true
    },
    rolCreador: {
        type: DataTypes.STRING(20),
        allowNull: true
    }
}, {
    timestamps: true, // Agrega createdAt y updatedAt
    indexes: [
        {
            unique: true,
            fields: ['codigo']
        },
        {
            fields: ['userId'] // Índice en la FK
        },
        {
            fields: ['tipoMovimiento']
        },
        {
            fields: ['clasificacion']
        },
        {
            fields: ['estado']
        },
        {
            fields: ['fechaRegistro']
        },
        {
            fields: ['remitente']
        },
        {
            fields: ['destinatario']
        }
    ]
});

module.exports = Document;
