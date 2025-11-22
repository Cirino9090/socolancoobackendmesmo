import type { Request, Response } from "express";
import UsuariosModel from "../models/UserModel";
import Usuario from "../models/UserModel";
import redisClient from "../utils/redis";


interface AuthRequest extends Request {
  usuarioId?: number;
}

export const buscarTodosUsuarios = async (req: Request, res: Response) => {
  try {
    const cacheKey = `usuarios:list`;
    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log("Acerto de cache: lista de usuários");
        return res.status(200).json(JSON.parse(cached));
      }
      console.log("Cache ausente: lista de usuários");
    } catch (err) {
      console.error("Erro ao obter do Redis", err);
    }

    const usuarios = await UsuariosModel.findAll();
    try {
      await redisClient.set(cacheKey, JSON.stringify(usuarios), "EX", 300);
    } catch (err) {
      console.error("Erro ao gravar no Redis", err);
    }

    res.status(200).json(usuarios);
  } catch (error: any) {
    res.status(500).json("Erro ao buscar usuários" + error.message);
  }
};

export const buscarUsuarioPorId = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const cacheKey = `usuarios:${id}`;
    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        console.log("Acerto de cache: usuário", id);
        return res.status(200).json(JSON.parse(cached));
      }
      console.log("Cache ausente: usuário", id);
    } catch (err) {
      console.error("Erro ao obter do Redis", err);
    }

    const usuario = await UsuariosModel.findByPk(id);
    if (usuario) {
      try {
        await redisClient.set(cacheKey, JSON.stringify(usuario), "EX", 300);
      } catch (err) {
        console.error("Erro ao gravar no Redis", err);
      }
      res.status(200).json(usuario);
    } else {
      res.status(404).json({ error: "Usuário não encontrado" });
    }
  } catch (error: any) {
    res.status(500).json("Erro ao buscar usuário " + error.message);
  }
};

export const buscarUsuarioLogado = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.usuarioId) {
      return res.status(401).json({ error: "Não autenticado" });
    }
    const usuario = await UsuariosModel.findByPk(req.usuarioId);
    if (usuario) {
      res.status(200).json(usuario);
    } else {
      res.status(404).json({ error: "Usuário não encontrado" });
    }
  } catch (error: any) {
    res.status(500).json("Erro ao buscar usuário logado " + error.message);
  }
};

export const buscarUsuarioPorEmail = async (req: Request, res: Response) => {
  try {
    const { email } = req.params;

    const usuario = await UsuariosModel.findOne({ where: { email } });

    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    res.status(200).json(usuario);
  } catch (error: any) {
    res.status(500).json("Erro ao buscar usuário por email " + error.message);
  }
};

export const checkPassword = async (req: Request, res: Response) => {
  try {
    const { email, senha } = req.body;

    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) {
      return res.status(404).json({ message: "Usuario não encontrado" });
    }

    const senhaValida = await usuario.verificarSenha(senha);

    res.json({ valid: senhaValida });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};

export const criarUsuario = async (req: Request, res: Response) => {
  const dadosDoUsuario = {
    nome: req.body.nome,
    email: req.body.email,
    senha: req.body.senha,
    cpf: req.body.cpf,
  };
  try {
    const novoUsuario = await UsuariosModel.create(dadosDoUsuario);
    // Invalida cache de lista
    try {
      await redisClient.del("usuarios:list");
    } catch (err) {
      console.error("Erro ao excluir chave no Redis", err);
    }

    try {
      await redisClient.publish("events", JSON.stringify({ type: "usuarios.created", payload: novoUsuario.toJSON() }));
      console.log("Evento publicado: usuarios.created", novoUsuario.id);
    } catch (err) {
      console.error("Erro ao publicar no Redis", err);
    }

    res.status(201).json(novoUsuario);
  } catch (error: any) {
    res.status(500).json("Erro ao criar usuário " + error.message);
  }
};

export const atualizarUsuário = async (req: AuthRequest, res: Response) => {
  const dadosDoUsuario = {
    nome: req.body.nome,
    email: req.body.email,
    senha: req.body.senha,
    cpf: req.body.cpf,
  };
  try {
    if (dadosDoUsuario.nome.length < 3) {
      return res.status(400).json({
        error: "Usuário precisa ter mais de 3 caracteres em seu nome",
      });
    }

    const usuario = await UsuariosModel.findByPk(req.params.id);
    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    usuario.nome = dadosDoUsuario.nome;
    usuario.email = dadosDoUsuario.email;
    usuario.senha = dadosDoUsuario.senha;
    usuario.cpf = dadosDoUsuario.cpf;

    await usuario.save();
    // Invalida cache
    try {
      await redisClient.del("usuarios:list");
      await redisClient.del(`usuarios:${req.params.id}`);
    } catch (err) {
      console.error("Erro ao excluir chave no Redis", err);
    }

    try {
      await redisClient.publish("events", JSON.stringify({ type: "usuarios.updated", payload: usuario.toJSON() }));
      console.log("Evento publicado: usuarios.updated", req.params.id);
    } catch (err) {
      console.error("Erro ao publicar no Redis", err);
    }

    res.status(201).json(usuario);
  } catch (error: any) {
    res.status(500).json("Erro no servidor " + error.message);
  }
};

export const deletarUsuário = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const usuario = await UsuariosModel.findByPk(req.params.id);
    if (!usuario) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    await usuario.destroy();
    try {
      await redisClient.del("usuarios:list");
      await redisClient.del(`usuarios:${req.params.id}`);
    } catch (err) {
      console.error("Erro ao excluir chave no Redis", err);
    }

    try {
      await redisClient.publish("events", JSON.stringify({ type: "usuarios.deleted", payload: { id: Number(req.params.id) } }));
      console.log("Evento publicado: usuarios.deleted", req.params.id);
    } catch (err) {
      console.error("Erro ao publicar no Redis", err);
    }

    res.status(204).send();
  } catch (error: any) {
    console.error(error);
    res.status(500).json("Problema no servidor " + error.message);
  }
};

