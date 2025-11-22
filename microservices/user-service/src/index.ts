import express from "express";
import dotenv from "dotenv";
import sequelize from "./config/database";
import userRoutes from "./routes/UserRoutes";
import morgan from "morgan";

import "./models/UserModel";
import { startSubscriber } from "./subscriber/subscriber";
import errorHandler from "./middleware/errorHandler";

dotenv.config();

const app = express();

app.use(morgan("combined"));
app.use(express.json());

app.use("/users", userRoutes);

app.get("/", (req, res) => {
  res.send("User-service online!");
});
const PORT = process.env.PORT || 3001;

async function waitForDB(retries = 10, delay = 3000) {
  for (let i = 0; i < retries; i++) {
    try {
      await sequelize.authenticate();
      console.log("🎉 Conectado ao banco de dados do user-service!");
      return;
    } catch (err) {
      console.log(`Tentativa ${i + 1}/${retries} de conectar ao DB falhou, aguardando ${delay}ms...`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw new Error("Não foi possível conectar ao banco de dados após várias tentativas");
}

async function init() {
  try {
    await waitForDB();
    await sequelize.sync();
    console.log("📌 Tabelas sincronizadas com sucesso!");

  
    try {
      startSubscriber();
    } catch (err) {
      console.error("Falha ao iniciar assinante Redis (user-service):", err);
    }

   
    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log(`🚀 User-service rodando na porta ${PORT}`);
    }).on("error", (err: any) => {
      console.error("❌ Erro ao iniciar o servidor:", err);
    });
  } catch (err) {
    console.error("Erro na inicialização:", err);
    process.exit(1);
  }
}

init();
