const express = require("express");
const router = express.Router();
const documentosController = require("../controllers/documentosController");
const auth = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Configurar Multer
// Nota: La ruta relativa aquí debe ajustarse porque estamos en /src/routes
// Vamos a usar una ruta absoluta o relativa a raíz del proyecto para uploads
const UPLOADS_DIR = path.join(__dirname, "../../uploads");

if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, UPLOADS_DIR);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

const upload = multer({ storage });

// Todos los usuarios autenticados pueden VER documentos
router.get("/", auth, documentosController.getAllDocuments);

// Todos los usuarios autenticados pueden CREAR documentos
router.post("/", auth, upload.single("archivo"), documentosController.createDocument);

// Solo usuarios internos y admin pueden ACTUALIZAR/EDITAR documentos
router.put("/:id", auth, requireRole('admin', 'interno'), upload.single("archivo"), documentosController.updateDocument);

// Todos los usuarios autenticados pueden ELIMINAR documentos
router.delete("/:id", auth, documentosController.deleteDocument);

module.exports = router;
