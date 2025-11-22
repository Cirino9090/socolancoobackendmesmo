import { Router } from "express";
import {
  buscarTodasCategorias,
  buscarCategoriaPorId,
  criarCategoria,
  atualizarCategoria,
  deletarCategoria,
} from "../controllers/CategoriaController";
import { verificarToken } from "../middleware/autenticacaoMiddleware";
import { verificarDonoOuAdmin } from "../middleware/verificarDonoOuAdmin";

const router = Router();

router.get("/", buscarTodasCategorias);
router.get("/:id", buscarCategoriaPorId);
router.post("/", verificarToken, criarCategoria);
router.put(
  "/:id",
  verificarToken,
  verificarDonoOuAdmin((req) => parseInt(req.params.id || "0")),
  atualizarCategoria
);
router.delete(
  "/:id",
  verificarToken,
  verificarDonoOuAdmin((req) => parseInt(req.params.id || "0")),
  deletarCategoria
);

export default router;
