
import { createClient } from "redis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

export const redisClient = createClient({ url: REDIS_URL });


redisClient.on("error", (err) => {
  console.error("[redis] error:", err);
});

export async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log("[redis] conectado em", REDIS_URL);
  }
}


export async function createSubscriber() {
  const sub = redisClient.duplicate();
  sub.on("error", (err) => console.error("[redis-subscriber] error:", err));
  await sub.connect();
  console.log("[redis-subscriber] conectado");
  return sub;
}
