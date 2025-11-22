import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/LoginRoutes";
import { connectRedis } from "./utils/redis";
import { startAuthSubscriber } from "./subscribers/authSubscriber";

dotenv.config();

const app = express();
app.use(express.json());


app.use("/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Auth-service online!");
});

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectRedis();               
    await startAuthSubscriber();        

    app.listen(PORT, () => {
      console.log(`🚀 Auth-service rodando na porta ${PORT}`);
    }).on("error", (err: any) => {
      console.error("❌ Erro ao iniciar o servidor:", err);
    });

  } catch (err) {
    console.error("Erro ao iniciar auth-service:", err);
  }
}

start();
