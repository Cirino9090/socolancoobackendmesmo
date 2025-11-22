# Setup dos 5 Microserviços

## Estrutura criada

```
microservices/
├── auth-service/
│   └── src/
├── user-service/
│   └── src/
├── produto-service/
│   └── src/
├── media-service/
│   └── src/
└── review-service/
    └── src/
```

## Próximos passos

### 1. Para cada microserviço, criar:

#### A) package.json
```json
{
  "name": "auth-service",
  "version": "1.0.0",
  "scripts": {
    "dev": "nodemon --watch src --exec ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "express": "^5.1.0",
    "mysql2": "^3.14.4",
    "sequelize": "^6.37.7",
    "jsonwebtoken": "^9.0.2",
    "bcrypt": "^6.0.0",
    "cors": "^2.8.5",
    "dotenv": "^17.2.1"
  },
  "devDependencies": {
    "@types/express": "^5.0.3",
    "@types/node": "^24.3.1",
    "typescript": "^5.9.2",
    "ts-node": "^10.9.2",
    "nodemon": "^3.1.10"
  }
}
```

#### B) tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

#### C) Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

#### D) src/index.ts
```typescript
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "Service is running" });
});

app.listen(PORT, () => {
  console.log(`Service running on port ${PORT}`);
});
```

---

## Bancos de Dados (5 no total)

| Serviço | Banco | Porta | Usuário | Senha |
|---------|-------|-------|---------|-------|
| Auth | auth_db | 3306 | auth_user | auth_password |
| User | user_db | 3307 | user_user | user_password |
| Produto | produto_db | 3308 | produto_user | produto_password |
| Media | media_db | 3309 | media_user | media_password |
| Review | review_db | 3310 | review_user | review_password |

---

## Docker Compose já criado

O arquivo `docker-compose.yml` na raiz já está pronto com:
- 5 containers MySQL (um para cada banco)
- 5 containers Node.js (um para cada serviço)
- Volumes para persistência
- Rede interna para comunicação

---

## Como rodar

1. Copie os arquivos acima para cada pasta de microserviço
2. Na raiz do projeto:
```bash
docker-compose up -d
```

3. Acesse os serviços:
- Auth: http://localhost:3001/health
- User: http://localhost:3002/health
- Produto: http://localhost:3003/health
- Media: http://localhost:3004/health
- Review: http://localhost:3005/health
