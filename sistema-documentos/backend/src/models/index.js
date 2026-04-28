// Archivo para definir las relaciones entre modelos
const User = require('./User');
const Document = require('./Document');
const DocumentHistory = require('./DocumentHistory');
const VerificationToken = require('./VerificationToken');
const Area = require('./Area');

// ========================================
// RELACIONES: Area <-> User
// ========================================

Area.hasMany(User, {
    foreignKey: 'areaId',
    as: 'usuarios'
});

User.belongsTo(Area, {
    foreignKey: 'areaId',
    as: 'area'
});

// ========================================
// RELACIONES: User <-> Document
// ========================================

// Un Usuario puede tener muchos Documentos
User.hasMany(Document, {
    foreignKey: 'userId',
    as: 'documentos',
    onDelete: 'RESTRICT', // No permitir eliminar usuario si tiene documentos
    onUpdate: 'CASCADE'
});

// Un Documento pertenece a un Usuario (Creador)
Document.belongsTo(User, {
    foreignKey: 'userId',
    as: 'creador',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

// Un Documento pertenece a un Usuario (Destinatario)
Document.belongsTo(User, {
    foreignKey: 'destinatarioId',
    as: 'destinatarioUser', // Alias diferente para evitar conflicto
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
});

// ========================================
// RELACIONES: Document <-> DocumentHistory
// ========================================

// Un Documento puede tener muchos registros de Historial
Document.hasMany(DocumentHistory, {
    foreignKey: 'documentId',
    as: 'historial',
    onDelete: 'CASCADE', // Si se elimina documento, eliminar su historial
    onUpdate: 'CASCADE'
});

// Un registro de Historial pertenece a un Documento
DocumentHistory.belongsTo(Document, {
    foreignKey: 'documentId',
    as: 'documento',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
});

// ========================================
// RELACIONES: User <-> DocumentHistory
// ========================================

// Un Usuario puede tener muchos registros de Historial (acciones realizadas)
User.hasMany(DocumentHistory, {
    foreignKey: 'userId',
    as: 'historialAcciones',
    onDelete: 'SET NULL', // Mantener historial aunque se elimine usuario
    onUpdate: 'CASCADE'
});

// Un registro de Historial pertenece a un Usuario (quien hizo la acción)
DocumentHistory.belongsTo(User, {
    foreignKey: 'userId',
    as: 'usuario',
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
});


// ========================================
// RELACIONES: User <-> VerificationToken
// ========================================

// Un Usuario tiene un Token de Verificación (relación 1:1)
User.hasOne(VerificationToken, {
    foreignKey: 'userId',
    as: 'verificationToken',
    onDelete: 'CASCADE', // Si se elimina el usuario, se elimina el token
    onUpdate: 'CASCADE'
});

// Un Token de Verificación pertenece a un Usuario
VerificationToken.belongsTo(User, {
    foreignKey: 'userId',
    as: 'usuario',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
});

// ========================================
// EXPORTAR MODELOS CON RELACIONES
// ========================================

module.exports = {
    User,
    Document,
    DocumentHistory,
    VerificationToken,
    Area
};
