import multer, { FileFilterCallback } from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";

const uploadDir = path.join(process.cwd(), "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = file.originalname
      .replace(ext, "")
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9\-_.]/g, "");
    const filename = `${uuidv4()}-${safeName}${ext}`; 
    cb(null, filename);
  },
});

const allowedExt = [".png", ".jpg", ".jpeg", ".gif", ".webp"];

function fileFilter(_req: Express.Request, file: Express.Multer.File, cb: FileFilterCallback) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedExt.includes(ext)) {
    return cb(new Error(
      "Tipo de arquivo não permitido. Extensões permitidas: .png, .jpg, .jpeg, .gif, .webp"
    ));
  }
  if (!file.mimetype.startsWith("image/")) {
    return cb(new Error("Arquivo não é uma imagem válida."));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, 
  fileFilter,
});

export default upload;
