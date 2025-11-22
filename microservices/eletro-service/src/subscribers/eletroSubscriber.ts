import { createSubscriber } from "../utils/redis";

export async function startEletroSubscriber() {
  const subscriber = await createSubscriber();

  await subscriber.subscribe("events", (message) => {
    console.log("[EVENTO] recebido no eletro-service →", message);
  });

  console.log("[subscriber] Eletro-service escutando eventos Redis...");
}
