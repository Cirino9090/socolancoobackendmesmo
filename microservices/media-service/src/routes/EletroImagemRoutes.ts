import { Router } from "express";
import {
  buscarTodasImagens,
  buscarImagemPorId,
  criarImagem,
  atualizarImagem,
  deletarImagem,
} from "../controllers/EletroImagemController";
import { verificarToken } from "../middleware/autenticacaoMiddleware";
import { verificarDonoOuAdmin } from "../middleware/verificarDonoOuAdmin";
import upload from "../utils/multer";

const router = Router();

router.get("/", buscarTodasImagens);
router.get("/:id", buscarImagemPorId);
router.get("/produto/:produto_id", buscarImagensPorProduto);
router.post("/", verificarToken, upload.single("image"), criarImagem);
router.put(
  "/:id",
  verificarToken,
  upload.single("image"),
  verificarDonoOuAdmin((req) => parseInt(req.params.id || "0")),
  atualizarImagem
);
router.delete(
  "/:id",
  verificarToken,
  verificarDonoOuAdmin((req) => parseInt(req.params.id || "0")),
  deletarImagem
);

export default router;
