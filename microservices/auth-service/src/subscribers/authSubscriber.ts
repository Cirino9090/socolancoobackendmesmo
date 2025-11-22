import { createSubscriber } from "../utils/redis";

export async function startAuthSubscriber() {
  const subscriber = await createSubscriber();

  await subscriber.subscribe("auth.login", (message) => {
    console.log("[EVENTO] auth.login →", message);
  });

  await subscriber.subscribe("auth.login_failed", (message) => {
    console.log("[EVENTO] auth.login_failed →", message);
  });

  await subscriber.subscribe("auth.internal_error", (message) => {
    console.log("[EVENTO] auth.internal_error →", message);
  });

  console.log("[subscriber] Auth-service escutando eventos Redis...");
}
