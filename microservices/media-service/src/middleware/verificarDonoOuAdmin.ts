import type { Request, Response, NextFunction } from "express";

// Função genérica para verificar dono ou admin
export const verificarDonoOuAdmin = (getOwnerId: (req: Request) => number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuarioId || !req.usuarioRole) {
      return res.status(401).json({ message: "Não autenticado" });
    }

    const ownerId = getOwnerId(req);

    if (req.usuarioRole !== "admin" && ownerId !== req.usuarioId) {
      return res.status(403).json({ message: "Acesso negado" });
    }

    next();
  };
};
