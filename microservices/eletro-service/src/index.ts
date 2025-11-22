import express from "express";
import cors from "cors";
import sequelize from "./config/database";
import eletroRoutes from "./routes/EletroRoutes";
import categoriaRoutes from "./routes/CategoriaRoutes";
import morgan from "morgan";
import { startEletroSubscriber } from "./subscribers/eletroSubscriber";
import { connectRedis } from "./utils/redis";

const app = express();

app.use(morgan("combined"));
app.use(cors());
app.use(express.json());


app.use("/eletronicos", eletroRoutes);
app.use("/categorias", categoriaRoutes);

const PORT = 3003;

async function waitForDB(retries = 10, delay = 3000) {
  for (let i = 0; i < retries; i++) {
    try {
      await sequelize.authenticate();
      console.log("Eletro-service conectado ao banco!");
      return;
    } catch (err) {
      console.log(
        `Tentativa ${i + 1}/${retries} de conectar ao DB falhou, aguardando ${delay}ms...`
      );
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw new Error("Não foi possível conectar ao banco de dados após várias tentativas");
}

async function init() {
  try {
    await waitForDB();
    await sequelize.sync();
    console.log("Eletro-service tabelas sincronizadas com sucesso!");

    await connectRedis();
     startEletroSubscriber();


    app.listen(PORT, () => {
      console.log(`Eletro-service rodando na porta ${PORT}`);
    });
  } catch (error: any) {
    console.error("Erro na inicialização:", error);
    process.exit(1);
  }
}

init();
