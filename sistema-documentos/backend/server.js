require("dotenv").config({ path: require('path').resolve(__dirname, '.env') });
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const sequelize = require("./src/config/database");
const { seedUsers } = require("./src/controllers/authController");
// Importar modelos con relaciones definidas
const models = require("./src/models");

const app = express();

// Middleware globales
app.use(cors());
app.use(express.json());

// Servir archivos estáticos
const UPLOADS_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use("/uploads", express.static(UPLOADS_DIR));

// Importar rutas
const authRoutes = require("./src/routes/authRoutes");
const documentosRoutes = require("./src/routes/documentosRoutes");

// Usar rutas
app.use("/api", authRoutes);
app.use("/api/documentos", documentosRoutes);

const PORT = process.env.PORT || 3000;

// Sincronizar base de datos y arrancar servidor
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  sequelize.sync({ alter: true })
    .then(async () => {
      console.log("Base de datos sincronizada");
      // await seedUsers(); // Desactivado para producción: No crear usuarios simulados

      app.listen(PORT, () => {
        console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error("Error al conectar con la base de datos:", error);
    });
} else {
  // Para Vercel (servidor sin estado o producción)
  // Sincronizamos sin iniciar app.listen
  // sync desactivado



}

// Exportar la aplicación para que Vercel la pueda usar como Serverless Function
module.exports = app;
