import express from "express";
import dotenv from "dotenv";
import sequelize from "./config/database";
import imagemRoutes from "./routes/EletroImagemRoutes";
import { startSubscriber } from "./subscriber";
import morgan from "morgan";
import errorHandler from "./middleware/errorHandler";
import path from "path";

dotenv.config();

const app = express();
app.use(morgan("combined"));
app.use(express.json());


app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/imagens", imagemRoutes);

app.get("/", (_req, res) => {
  res.send("Media-service online!");
});
const PORT = process.env.PORT || 3002;

async function waitForDB(retries = 10, delay = 3000) {
  for (let i = 0; i < retries; i++) {
    try {
      await sequelize.authenticate();
      console.log("🎉 Conectado ao banco de dados do media-service!");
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
    // Start media-service subscriber to demonstrate multi-consumer event handling
    startSubscriber();

    // Global error handler
    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log(`🚀 Media-service rodando na porta ${PORT}`);
    }).on("error", (err: any) => {
      console.error("❌ Erro ao iniciar o servidor:", err);
    });
  } catch (err) {
    console.error("Erro na inicialização:", err);
    process.exit(1);
  }
}

init();
