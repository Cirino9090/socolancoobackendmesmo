import { redisSubscriber } from "../utils/redis";

export function startSubscriber() {
  console.log("🔊 Iniciando subscriber do user-service...");

  redisSubscriber.subscribe("events", (err, count) => {
    if (err) {
      console.error("❌ Erro ao se inscrever no canal Redis:", err);
      return;
    }
    console.log(`📡 Subscriber escutando ${count} canal(is): events`);
  });

  redisSubscriber.on("message", (channel, message) => {
    try {
      const event = JSON.parse(message);

      console.log("📨 Evento recebido no user-service:");
      console.log("Canal:", channel);
      console.log("Tipo:", event.type);
      console.log("Payload:", event.payload);
      console.log("------------------------------");

    } catch (err) {
      console.error("Erro ao processar evento Redis:", err);
    }
  });
}
