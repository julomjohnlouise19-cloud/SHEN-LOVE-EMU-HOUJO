import type { SupabaseClient } from "@supabase/supabase-js";
import type { CloudConfig } from "../src/core/cloud-config";

// Only inspect the public switches. No signup, password, inbox or email request.
export async function emailReadiness(config: CloudConfig) {
  const response = await fetch(new URL("/auth/v1/settings", config.url), {
    headers: { apikey: config.publishableKey },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error("Auth settings unavailable");
  const settings = await response.json();
  const issues: string[] = [];
  if (settings?.external?.email !== true) issues.push("email authentication");
  if (settings?.disable_signup !== false) issues.push("new registrations");
  if (settings?.mailer_autoconfirm !== false) issues.push("email confirmation");
  return issues;
}

// A one-use, unguessable topic echoes a random value back to this client.
// The probe never joins a study room or reads or writes classroom records.
export async function checkBroadcast(client: SupabaseClient) {
  const nonce = crypto.randomUUID();
  const channel = client.channel("csl-health-" + crypto.randomUUID(), {
    config: { broadcast: { self: true, ack: true } },
  });
  const deadline = AbortSignal.timeout(12_000);
  try {
    await new Promise<void>((resolve, reject) => {
      const failed = () => reject(new Error("Realtime echo unavailable"));
      deadline.onabort = failed;
      channel.on("broadcast", { event: "health" }, ({ payload }) => {
        if (payload?.nonce === nonce) resolve();
      });
      channel.subscribe((status) => {
        if (status !== "SUBSCRIBED") return failed();
        void channel
          .send({ type: "broadcast", event: "health", payload: { nonce } })
          .then((result) => {
            if (result !== "ok") failed();
          }, failed);
      });
    });
  } finally {
    deadline.onabort = null;
    await client.removeChannel(channel);
  }
}
