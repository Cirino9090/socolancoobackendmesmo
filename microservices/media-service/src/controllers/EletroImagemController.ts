import { Request, Response } from "express";
import path from "path";
import fs from "fs";
import EletroImagem from "../models/EletroImagemModel";
import redisClient from "../utils/redis";


export const buscarTodasImagens = async (_req: Request, res: Response) => {
  try {
    const imagens = await EletroImagem.findAll();
    res.status(200).json(imagens); 
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erro desconhecido";
    res.status(500).json({ message: "Erro ao buscar imagens: " + msg });
  }
};


export const buscarImagemPorId = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const imagem = await EletroImagem.findByPk(id);
    if (!imagem) return res.status(404).json({ message: "Imagem não encontrada" });
    res.status(200).json(imagem);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erro desconhecido";
    res.status(500).json({ message: "Erro ao buscar imagem: " + msg });
  }
};

export const buscarImagensPorProduto = async (req: Request, res: Response) => {
  const { produto_id } = req.params;
  const cacheKey = `imagens:produto:${produto_id}`;
  try {
    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log("Acerto de cache: imagens do produto", produto_id);
        return res.status(200).json(JSON.parse(cached));
      }
      console.log("Cache ausente: imagens do produto", produto_id);
    } catch (err) {
      console.error("Erro ao obter do Redis", err);
    }

    const imagens = await EletroImagem.findAll({ where: { produto_id } });

    try {
      await redisClient.set(cacheKey, JSON.stringify(imagens), "EX", 300);
    } catch (err) {
      console.error("Erro ao gravar no Redis", err);
    }

    res.status(200).json(imagens);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erro desconhecido";
    res.status(500).json({ message: "Erro ao buscar imagens por produto: " + msg });
  }
};


export const criarImagem = async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) return res.status(400).json({ message: "Nenhum arquivo enviado" });

  try {
    const novaImagem = await EletroImagem.create({
      produto_id: req.body.produto_id,
      usuario_id: (req as any).usuarioId,
      url: `uploads/${file.filename}`, 
    });
    // Invalida cache de imagens do produto
    try {
      await redisClient.del(`imagens:produto:${novaImagem.produto_id}`);
    } catch (err) {
      console.error("Erro ao excluir chave no Redis", err);
    }

    try {
      await redisClient.publish("events", JSON.stringify({ type: "imagens.created", payload: novaImagem.toJSON() }));
      console.log("Evento publicado: imagens.created", novaImagem.id);
    } catch (err) {
      console.error("Erro ao publicar no Redis", err);
    }

    res.status(201).json(novaImagem);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erro desconhecido";
    res.status(500).json({ message: "Erro ao criar imagem: " + msg });
  }
};


export const atualizarImagem = async (req: Request, res: Response) => {
  const { id } = req.params;
  const file = req.file;
  try {
    const imagem = await EletroImagem.findByPk(id);
    if (!imagem) return res.status(404).json({ message: "Imagem não encontrada" });

    
    if (file && imagem.url.startsWith("uploads/")) {
      const oldPath = path.join(process.cwd(), imagem.url);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    if (file) imagem.url = `uploads/${file.filename}`;
    if (req.body.produto_id) imagem.produto_id = req.body.produto_id;

    await imagem.save();
    try {
      await redisClient.del(`imagens:produto:${imagem.produto_id}`);
    } catch (err) {
      console.error("Erro ao excluir chave no Redis", err);
    }

    try {
      await redisClient.publish("events", JSON.stringify({ type: "imagens.updated", payload: imagem.toJSON() }));
      console.log("Evento publicado: imagens.updated", imagem.id);
    } catch (err) {
      console.error("Erro ao publicar no Redis", err);
    }

    res.status(200).json(imagem);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erro desconhecido";
    res.status(500).json({ message: "Erro ao atualizar imagem: " + msg });
  }
};


export const deletarImagem = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const imagem = await EletroImagem.findByPk(id);
    if (!imagem) return res.status(404).json({ message: "Imagem não encontrada" });

    
    if (imagem.url.startsWith("uploads/")) {
      const filePath = path.join(process.cwd(), imagem.url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await imagem.destroy();
    try {
      await redisClient.del(`imagens:produto:${imagem.produto_id}`);
    } catch (err) {
      console.error("Erro ao excluir chave no Redis", err);
    }

    try {
      await redisClient.publish("events", JSON.stringify({ type: "imagens.deleted", payload: { id: Number(id), produto_id: imagem.produto_id } }));
      console.log("Evento publicado: imagens.deleted", id);
    } catch (err) {
      console.error("Erro ao publicar no Redis", err);
    }

    res.status(204).send();
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erro desconhecido";
    res.status(500).json({ message: "Erro ao deletar imagem: " + msg });
  }
};
