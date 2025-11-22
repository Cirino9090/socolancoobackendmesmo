import Redis from "ioredis";

const redisUrl = process.env.REDIS_URL || "redis://redis:6379";

const client = new Redis(redisUrl);

client.on("connect", () => {
  console.log("Cliente Redis conectado", redisUrl);
});

client.on("error", (err) => {
  console.error("Erro no Redis:", err);
});

const subscriber = client.duplicate();

export { client as redisClient, subscriber as redisSubscriber };
export default client;
