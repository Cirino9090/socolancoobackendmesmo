import type { NextFunction, Request, Response } from "express";
import { generateToken as gerarJwt, verifyToken } from "../utils/jwt";

declare global {
  namespace Express {
    interface Request {
      usuarioId?: number;
      usuarioRole?: string;
    }
  }
}


export const verificarToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token não fornecido" });
  }

  try {
    const decoded = verifyToken(token) as {
      user: { id: number; role?: string };
    };

    req.usuarioId = decoded.user.id;
    req.usuarioRole = decoded.user.role || "user";

    next();
  } catch (error) {
    return res.status(401).json({ message: "Token inválido" });
  }
};


export const gerarTokenParaUsuario = (usuario: any) => {
  return gerarJwt(usuario);
};


export const verificarAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.usuarioRole) {
    return res.status(401).json({ message: "Não autenticado" });
  }

  if (req.usuarioRole !== "admin") {
    return res
      .status(403)
      .json({ message: "Acesso negado: requer permissão de administrador" });
  }

  next();
};
