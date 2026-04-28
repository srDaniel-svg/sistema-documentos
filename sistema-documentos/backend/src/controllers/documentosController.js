const fs = require("fs");
const path = require("path");
const { Document, User, DocumentHistory } = require("../models"); // Importar desde index.js
const { Op } = require("sequelize");

const UPLOADS_DIR = path.join(__dirname, "../../uploads");

const getAllDocuments = async (req, res) => {
    try {
        let whereClause = {};

        // Si no es admin, solo ve sus documentos (o los que le enviaron/asignaron)
        // Si no es admin, solo ve sus documentos (creados por él o enviados a él)
        if (req.user.rol !== "admin") {
            whereClause = {
                [Op.or]: [
                    { userId: req.user.id }, // Creados por él
                    { destinatarioId: req.user.id }, // ID directo (Más seguro)
                    // Fallback: Destinados a él por nombre (Legacy)
                    { destinatario: req.user.nombre },
                    { destinatario: req.user.username }
                ]
            };
        }

        const documentos = await Document.findAll({
            where: whereClause,
            include: [
                {
                    model: User,
                    as: 'creador',
                    attributes: ['id', 'username', 'nombre', 'cargo']
                }
            ],
            order: [['createdAt', 'DESC']]
        });

        return res.json(documentos);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ mensaje: "Error al obtener documentos" });
    }
};

const createDocument = async (req, res) => {
    try {
        // Datos del archivo si existe
        let archivoData = {};
        if (req.file) {
            archivoData = {
                archivo: req.file.filename,
                archivoOriginal: req.file.originalname,
                archivoTamano: req.file.size,
                archivoTipo: req.file.mimetype
            };
        }

        // Resolver ID del destinatario si no viene, buscando por nombre/username
        let destinatarioId = req.body.destinatarioId;
        if (!destinatarioId && req.body.destinatario) {
            const destUser = await User.findOne({
                where: {
                    [Op.or]: [
                        { username: req.body.destinatario },
                        { nombre: req.body.destinatario }
                    ]
                }
            });
            if (destUser) {
                destinatarioId = destUser.id;
            }
        }

        const nuevoDocumento = {
            ...req.body,
            ...archivoData,
            userId: req.user.id, // Relación real con la tabla Users
            destinatarioId: destinatarioId, // Relación real con destinatario
            creadoPor: req.user.username, // Mantener por compatibilidad visual
            rolCreador: req.user.rol,
            fechaRegistro: req.body.fechaRegistro || new Date(),
        };

        const doc = await Document.create(nuevoDocumento);

        // 📝 Registrar en Historial
        await DocumentHistory.create({
            documentId: doc.id,
            userId: req.user.id,
            accion: 'creado',
            descripcion: `Documento creado con código ${doc.codigo}`,
            valoresNuevos: doc.toJSON()
        });

        // Devolver documento con datos del creador
        const docConCreador = await Document.findByPk(doc.id, {
            include: [{ model: User, as: 'creador', attributes: ['username', 'nombre'] }]
        });

        return res.status(201).json({
            mensaje: "Documento registrado exitosamente",
            documento: docConCreador,
        });
    } catch (error) {
        console.error("Error al registrar:", error);

        // Manejo de errores de validación de Sequelize
        if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
            const errores = error.errors.map(e => e.message);
            return res.status(400).json({ mensaje: errores.join(', ') });
        }

        return res.status(500).json({ mensaje: "Error al registrar el documento" });
    }
};

const updateDocument = async (req, res) => {
    try {
        const docId = parseInt(req.params.id);
        const doc = await Document.findByPk(docId);

        if (!doc) {
            return res.status(404).json({ mensaje: "Documento no encontrado" });
        }

        // 🔒 Permisos robustos
        // Admin puede todo, Usuario puede editar si es suyo y no está finalizado
        const esAdmin = req.user.rol === "admin";
        const esDueno = doc.userId === req.user.id;

        if (!esAdmin && !esDueno) {
            // Eliminar archivo si se subió pero no hay permiso
            if (req.file) {
                try { fs.unlinkSync(req.file.path); } catch { }
            }
            return res.status(403).json({ mensaje: "No tienes permiso para editar este documento" });
        }

        // Si sube archivo nuevo, procesarlo
        let archivoUpdate = {};
        if (req.file) {
            // Borrar anterior
            if (doc.archivo) {
                const oldPath = path.join(UPLOADS_DIR, doc.archivo);
                if (fs.existsSync(oldPath)) {
                    try { fs.unlinkSync(oldPath); } catch (e) { console.log(e); }
                }
            }
            archivoUpdate = {
                archivo: req.file.filename,
                archivoOriginal: req.file.originalname,
                archivoTamano: req.file.size,
                archivoTipo: req.file.mimetype
            };
        }

        const valoresAnteriores = doc.toJSON();

        const updateData = {
            ...req.body,
            ...archivoUpdate,
        };

        await doc.update(updateData);

        // 📝 Registrar en Historial
        // Detectar campos cambiados
        const camposCambiados = Object.keys(req.body);
        if (req.file) camposCambiados.push('archivo');

        await DocumentHistory.create({
            documentId: doc.id,
            userId: req.user.id,
            accion: 'editado',
            camposModificados: camposCambiados,
            valoresAnteriores: valoresAnteriores,
            valoresNuevos: doc.toJSON(),
            descripcion: 'Documento actualizado'
        });

        return res.json({
            mensaje: "Documento actualizado exitosamente",
            documento: doc,
        });
    } catch (error) {
        console.error("Error al actualizar:", error);
        if (error.name === 'SequelizeValidationError') {
            return res.status(400).json({ mensaje: error.errors.map(e => e.message).join(', ') });
        }
        return res.status(500).json({ mensaje: "Error al actualizar el documento" });
    }
};

const deleteDocument = async (req, res) => {
    try {
        const docId = parseInt(req.params.id);
        const doc = await Document.findByPk(docId);

        if (!doc) {
            return res.status(404).json({ mensaje: "Documento no encontrado" });
        }

        // 🔒 Permisos
        const esAdmin = req.user.rol === "admin";
        const esDueno = doc.userId === req.user.id; // Usar ID real

        if (!esAdmin && !esDueno) {
            return res.status(403).json({ mensaje: "No tienes permiso para eliminar este documento" });
        }

        // Guardar info para historial antes de borrar (opcional, si queremos guardar log de qué se borró)
        // Nota: Al borrar el documento, por CASCADE se borra su historial asociado si así está configurado.
        // Si queremos retener que "alguien borró algo", deberíamos tener una tabla de logs global o no usar CASCADE.
        // Por ahora, borramos el archivo físico.

        if (doc.archivo) {
            const filePath = path.join(UPLOADS_DIR, doc.archivo);
            if (fs.existsSync(filePath)) {
                try { fs.unlinkSync(filePath); } catch (e) { }
            }
        }

        await doc.destroy();
        return res.json({ mensaje: "Documento eliminado exitosamente" });
    } catch (error) {
        console.error("Error al eliminar:", error);
        return res.status(500).json({ mensaje: "Error al eliminar el documento" });
    }
};

module.exports = {
    getAllDocuments,
    createDocument,
    updateDocument,
    deleteDocument
};
