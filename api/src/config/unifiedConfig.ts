import dotenv from "dotenv";
import path from "node:path";

// Carrega as variáveis de ambiente a partir do arquivo .env
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

export const config = {
  server: {
    port: Number(process.env.PORT) || 3333,
    nodeEnv: process.env.NODE_ENV || "development",
  },
  database: {
    url: process.env.DATABASE_URL || "",
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET || "readbook-default-jwt-secret-key-2026",
    googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  },
};
