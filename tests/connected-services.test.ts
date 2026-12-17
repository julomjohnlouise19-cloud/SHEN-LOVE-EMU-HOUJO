import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { checkBroadcast, emailReadiness } from "../scripts/connected-services";

const config = {
  enabled: true,
  url: "https://example-project.supabase.co",
  publishableKey: "sb_publishable_public_fixture_123456789",
};

afterEach(() => vi.unstubAllGlobals());
describe("Live service checks", () => {
  it("checks the public email switches without submitting an address", async () => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          external: { email: true },
          disable_signup: false,
          mailer_autoconfirm: false,
        }),
      )
      .mockResolvedValueOnce(
        Response.json({
          external: { email: false },
          disable_signup: true,
          mailer_autoconfirm: true,
        }),
      )
      .mockResolvedValueOnce(new Response("", { status: 503 }));
    vi.stubGlobal("fetch", request);
    expect(await emailReadiness(config)).toEqual([]);
    expect(await emailReadiness(config)).toEqual([
      "email authentication",
      "new registrations",
      "email confirmation",
    ]);
    await expect(emailReadiness(config)).rejects.toThrow("unavailable");
    for (const [url, options] of request.mock.calls) {
      expect(url.href).toBe(config.url + "/auth/v1/settings");
      expect(options.body).toBeUndefined();
      expect(options.method ?? "GET").toBe("GET");
      expect(options.redirect).toBe("error");
    }
  });
  it("requires its own Realtime echo and leaves the temporary channel on failure too", async () => {
    let echo: (packet: unknown) => void;
    const channel = {
      on: (_: string, __: unknown, receive: typeof echo) => {
        echo = receive;
      },
      subscribe: (callback: (state: string) => void) => callback("SUBSCRIBED"),
      send: vi.fn(async (packet) => {
        echo(packet);
        return "ok";
      }),
    };
    const service = { channel: vi.fn(() => channel), removeChannel: vi.fn() };
    const probe = () => checkBroadcast(service as unknown as SupabaseClient);
    await probe();
    expect(service.channel).toHaveBeenCalledWith(
      expect.stringMatching(/^csl-health-/),
      { config: { broadcast: { self: true, ack: true } } },
    );
    channel.send.mockImplementationOnce(async () => {
      echo({ payload: { nonce: "unrelated" } });
      return "timed out";
    });
    await expect(probe()).rejects.toThrow("echo unavailable");
    expect(service.removeChannel).toHaveBeenCalledTimes(2);
  });
});
