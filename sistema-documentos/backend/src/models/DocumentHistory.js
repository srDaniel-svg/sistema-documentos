const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DocumentHistory = sequelize.define('DocumentHistory', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    documentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Documents',
            key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE' // Si se elimina el documento, eliminar su historial
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL' // Si se elimina el usuario, mantener el historial pero sin usuario
    },
    accion: {
        type: DataTypes.ENUM('creado', 'editado', 'eliminado', 'enviado', 'recibido', 'cambio_estado'),
        allowNull: false,
        validate: {
            isIn: {
                args: [['creado', 'editado', 'eliminado', 'enviado', 'recibido', 'cambio_estado']],
                msg: 'Acción inválida'
            }
        }
    },
    camposModificados: {
        type: DataTypes.JSON, // Array de nombres de campos modificados
        allowNull: true
    },
    valoresAnteriores: {
        type: DataTypes.JSON, // Objeto con valores anteriores
        allowNull: true
    },
    valoresNuevos: {
        type: DataTypes.JSON, // Objeto con valores nuevos
        allowNull: true
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    timestamps: true, // Solo createdAt (momento de la acción)
    updatedAt: false, // No necesitamos updatedAt en historial
    indexes: [
        {
            fields: ['documentId']
        },
        {
            fields: ['userId']
        },
        {
            fields: ['accion']
        },
        {
            fields: ['createdAt']
        }
    ]
});

module.exports = DocumentHistory;
