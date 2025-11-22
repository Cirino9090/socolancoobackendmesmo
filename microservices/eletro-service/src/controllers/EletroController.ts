import type { Request, Response } from "express";
import axios from "axios";

interface AuthRequest extends Request {
  usuarioId?: number;
  usuarioRole?: string;
}

import Eletronico from "../models/EletroModel";
import { redisClient } from "../utils/redis";


const MEDIA_SERVICE_URL = "http://localhost:3002/imagens";

const LIST_CACHE_TTL = 300; 
const ITEM_CACHE_TTL = 300; 

export const buscarTodosEletronicos = async (req: Request, res: Response) => {
  try {
    const { usuario_id } = req.query;

    let where: any = {};
    if (usuario_id) where.usuario_id = usuario_id;
    const cacheKey = usuario_id ? `eletronicos:list:usuario:${usuario_id}` : `eletronicos:list`;

    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log("Acerto de cache: lista de eletrônicos", cacheKey);
        return res.status(200).json(JSON.parse(cached));
      }
      console.log("Cache ausente: lista de eletrônicos", cacheKey);
    } catch (err) {
      console.error("Erro ao obter do Redis", err);
    }

    const eletronicos = await Eletronico.findAll({ where });

    const eletronicosComImagem = await Promise.all(
      eletronicos.map(async (el: any) => {
        try {
          const resposta = await axios.get(`${MEDIA_SERVICE_URL}/produto/${el.id}`);

          return {
            ...el.toJSON(),
            imagens: resposta.data || [],
          };
        } catch {
          return {
            ...el.toJSON(),
            imagens: [],
          };
        }
      })
    );

    try {
      await redisClient.set(cacheKey, JSON.stringify(eletronicosComImagem), { EX: LIST_CACHE_TTL });
    } catch (err) {
      console.error("Erro ao gravar no Redis", err);
    }

    res.status(200).json(eletronicosComImagem);
  } catch (error: any) {
    res.status(500).json({ error: "Erro ao buscar eletrônicos", details: error.message });
  }
};

export const buscarEletronicoPorId = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const cacheKey = `eletronicos:${id}`;

    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log("Acerto de cache: eletrônico", id);
        const parsed = JSON.parse(cached);
        return res.status(200).json(parsed);
      }
      console.log("Cache ausente: eletrônico", id);
    } catch (err) {
      console.error("Erro ao obter do Redis", err);
    }

    const eletronico = await Eletronico.findByPk(id);
    if (!eletronico) {
      return res.status(404).json({ error: "Eletrônico não encontrado" });
    }

    let imagens = [];
    try {
      const resposta = await axios.get(`${MEDIA_SERVICE_URL}/produto/${id}`);
      imagens = resposta.data;
    } catch {
      imagens = [];
    }

    res.status(200).json({
      ...eletronico.toJSON(),
      imagens,
    });

    try {
      await redisClient.set(cacheKey, JSON.stringify({ ...eletronico.toJSON(), imagens }), { EX: ITEM_CACHE_TTL });
    } catch (err) {
      console.error("Erro ao gravar no Redis", err);
    }
  } catch (error: any) {
    res.status(500).json({ error: "Erro ao buscar eletrônico", details: error.message });
  }
};

export const criarEletronico = async (req: AuthRequest, res: Response) => {
  if (!req.usuarioId) {
    return res.status(401).json({ error: "Usuário não autenticado" });
  }

  const dados = {
    nome: req.body.nome,
    marca: req.body.marca,
    categoria_id: req.body.categoria_id,
    descricao: req.body.descricao,
    preco_min: req.body.preco_min,
    preco_max: req.body.preco_max,
    usuario_id: req.usuarioId,
  };

  try {
    const novo = await Eletronico.create(dados);
    // Invalidate list cache and publish event
    try {
      await redisClient.del("eletronicos:list");
    } catch (err) {
      console.error("Erro ao excluir chave no Redis", err);
    }

    try {
      await redisClient.publish("events", JSON.stringify({ type: "eletronicos.created", payload: novo.toJSON() }));
      console.log("Evento publicado: eletronicos.created", novo.id);
    } catch (err) {
      console.error("Erro ao publicar no Redis", err);
    }

    res.status(201).json(novo);
  } catch (error: any) {
    res.status(500).json({ error: "Erro ao criar eletrônico", details: error.message });
  }
};

export const atualizarEletronico = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const dados = {
    nome: req.body.nome,
    marca: req.body.marca,
    categoria_id: req.body.categoria_id,
    descricao: req.body.descricao,
    preco_min: req.body.preco_min,
    preco_max: req.body.preco_max,
  };

  try {
    const eletronico = await Eletronico.findByPk(id);
    if (!eletronico) return res.status(404).json({ error: "Eletrônico não encontrado" });

    await eletronico.update(dados);
    // Invalidate caches
    try {
      await redisClient.del("eletronicos:list");
      await redisClient.del(`eletronicos:${id}`);
    } catch (err) {
      console.error("Erro ao excluir chave no Redis", err);
    }

    try {
      await redisClient.publish("events", JSON.stringify({ type: "eletronicos.updated", payload: eletronico.toJSON() }));
      console.log("Evento publicado: eletronicos.updated", id);
    } catch (err) {
      console.error("Erro ao publicar no Redis", err);
    }

    res.status(200).json(eletronico);
  } catch (error: any) {
    res.status(500).json({ error: "Erro ao atualizar eletrônico", details: error.message });
  }
};

export const deletarEletronico = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  try {
    const eletronico = await Eletronico.findByPk(id);
    if (!eletronico) return res.status(404).json({ error: "Eletrônico não encontrado" });

    await eletronico.destroy();
    try {
      await redisClient.del("eletronicos:list");
      await redisClient.del(`eletronicos:${id}`);
    } catch (err) {
      console.error("Erro ao excluir chave no Redis", err);
    }

    try {
      await redisClient.publish("events", JSON.stringify({ type: "eletronicos.deleted", payload: { id: Number(id) } }));
      console.log("Evento publicado: eletronicos.deleted", id);
    } catch (err) {
      console.error("Erro ao publicar no Redis", err);
    }

    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ error: "Erro ao deletar eletrônico", details: error.message });
  }
};
