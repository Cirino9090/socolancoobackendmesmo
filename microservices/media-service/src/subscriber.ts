import { redisSubscriber } from "./utils/redis";

const CHANNEL = process.env.REDIS_EVENTS_CHANNEL || "events";

export function startSubscriber() {
  redisSubscriber.subscribe(CHANNEL, (err, count) => {
    if (err) {
      console.error("Falha ao inscrever no canal:", err);
      return;
    }
    console.log(`Inscrito no canal ${CHANNEL} (inscrições: ${count})`);
  });

  redisSubscriber.on("message", (channel, message) => {
    try {
      const parsed = JSON.parse(message);
      console.log(`[media-service assinante] Mensagem recebida em ${channel}:`, parsed);
      // Aqui o media-service pode reagir a eventos (ex: invalidação local de cache)
    } catch (err) {
      console.log(`[media-service assinante] Mensagem não-JSON recebida em ${channel}:`, message);
    }
  });
}

// If this module is executed directly, start subscriber
if (require.main === module) {
  startSubscriber();
}
