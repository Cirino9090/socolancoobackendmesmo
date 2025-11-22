import { Router } from "express";
import {
  buscarTodosUsuarios,
  buscarUsuarioPorId,
  buscarUsuarioLogado,
  buscarUsuarioPorEmail,
  criarUsuario,
  atualizarUsuário,
  deletarUsuário,
  checkPassword
} from "../controllers/UserController";
import { verificarToken } from "../middleware/autenticacaoMiddleware";
import { verificarDonoOuAdmin } from "../middleware/verificarDonoOuAdmin";

const router = Router();

router.get("/me", verificarToken, buscarUsuarioLogado);
router.get("/email/:email", buscarUsuarioPorEmail);
router.post("/check-password", checkPassword);
router.get("/", verificarToken, buscarTodosUsuarios);
router.get("/:id", buscarUsuarioPorId);
router.post("/", criarUsuario);
router.put(
  "/:id",
  verificarToken,
  verificarDonoOuAdmin((req) => parseInt(req.params.id || "0")),
  atualizarUsuário
);
router.delete(
  "/:id",
  verificarToken,
  verificarDonoOuAdmin((req) => parseInt(req.params.id || "0")),
  deletarUsuário
);

export default router;
