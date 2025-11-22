import { Request, Response } from "express";
import axios from "axios";
import { generateToken as gerarJwt } from "../utils/jwt";
import { redisClient } from "../utils/redis";

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || "http://localhost:3001";

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, senha } = req.body;

    if (!email) {
      await redisClient.publish("auth.login_failed", JSON.stringify({ email, motivo: "Email vazio" }));
      res.status(400).json({ message: "Email é obrigatório" });
      return;
    }

    if (!senha) {
      await redisClient.publish("auth.login_failed", JSON.stringify({ email, motivo: "Senha vazia" }));
      res.status(400).json({ message: "Senha é obrigatória" });
      return;
    }

    let usuario;
    try {
      const response = await axios.get(`${USER_SERVICE_URL}/users/email/${email}`);
      usuario = response.data;
    } catch (err) {
      await redisClient.publish("auth.login_failed", JSON.stringify({ email, motivo: "Email não encontrado" }));
      res.status(404).json({ message: "Email ou senha incorretos" });
      return;
    }

    const senhaResponse = await axios.post(`${USER_SERVICE_URL}/users/check-password`, {
      email,
      senha,
    });

    if (!senhaResponse.data.valid) {
      await redisClient.publish("auth.login_failed", JSON.stringify({ email, motivo: "Senha incorreta" }));
      res.status(401).json({ message: "Email ou senha incorretos" });
      return;
    }

    const token = gerarJwt(usuario);

   
    await redisClient.publish(
      "auth.login",
      JSON.stringify({
        id: usuario.id,
        email: usuario.email,
        nome: usuario.nome,
        role: usuario.role || "user",
        data: new Date().toISOString(),
      })
    );

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role || "user",
      },
    });

  } catch (error) {
    console.error("Erro no login:", error);

    await redisClient.publish(
      "auth.internal_error",
      JSON.stringify({
        erro: String(error),
        data: new Date().toISOString(),
      })
    );

    res.status(500).json({
      message: "Erro interno do servidor. Tente novamente mais tarde.",
    });
  }
};
