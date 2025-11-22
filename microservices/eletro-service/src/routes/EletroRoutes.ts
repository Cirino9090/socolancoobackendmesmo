import { Router } from "express";
import {
  buscarTodosEletronicos,
  buscarEletronicoPorId,
  criarEletronico,
  atualizarEletronico,
  deletarEletronico,
} from "../controllers/EletroController";
import { verificarToken } from "../middleware/autenticacaoMiddleware";
import { verificarDonoOuAdmin } from "../middleware/verificarDonoOuAdmin";

const router = Router();

router.get("/", buscarTodosEletronicos);
router.get("/:id",verificarToken, buscarEletronicoPorId);
router.post("/", verificarToken, criarEletronico);
router.put(
  "/:id",
  verificarToken,
  verificarDonoOuAdmin((req) => parseInt(req.params.id || "0")),
  atualizarEletronico
);
router.delete(
  "/:id",
  verificarToken,
  verificarDonoOuAdmin((req) => parseInt(req.params.id || "0")),
  deletarEletronico
);

export default router;