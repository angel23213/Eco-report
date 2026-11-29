import dns from "node:dns";
import dotenv from "dotenv";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

dotenv.config();

import app from "./app";
import { connectDB } from "./config/db";
import Report from "./models/Report";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();
  // Garantiza que el índice de idempotencia esté listo antes de recibir reportes.
  await Report.init();

  app.listen(PORT, () => {
    console.log(`Servidor Backend corriendo en el puerto ${PORT}`);
  });
};

startServer();
