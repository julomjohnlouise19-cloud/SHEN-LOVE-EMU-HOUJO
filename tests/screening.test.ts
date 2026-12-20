import { expect, test } from "vitest";
import { screening } from "../supabase/functions/screen-message/index";
const owner = crypto.randomUUID(),
  peer = crypto.randomUUID(),
  ticket = crypto.randomUUID();
const env: Record<string, string> = {
  SUPABASE_URL: "https://school.test",
  SUPABASE_ANON_KEY: "public",
  SUPABASE_SERVICE_ROLE_KEY: "private",
  SCHOOL_SCREEN_KEY: "processor",
  SCHOOL_SCREEN_APPROVED: "yes",
};
const req = (kind = "text") =>
  new Request("https://school.test", {
    method: "POST",
    headers: {
      authorization: "Bearer fictional",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      owner,
      peer,
      ticket: crypto.randomUUID(),
      draft: {
        request: crypto.randomUUID(),
        kind,
        ...(kind === "text"
          ? { text: "Ano ang function ng mitochondria?" }
          : { image: "fictional" }),
      },
    }),
  });
const clean = {
  results: [{ flagged: false, categories: { violence: false } }],
};
const review = (decision: string) => ({
  choices: [
    {
      finish_reason: "stop",
      message: { content: JSON.stringify({ decision }) },
    },
  ],
});
for (const kind of ["text", "background"])
  test(
    "both safety checks before " + kind + " delivery, credentials separated",
    async () => {
      const sequence: unknown[] = [
        { ticket },
        clean,
        review("allow"),
        true,
        { ok: true },
      ];
      const handle = screening(
        (n) => env[n],
        async (url, init) => {
          const headers = new Headers(init.headers);
          if (url.includes("api.openai.com")) {
            expect(headers.has("apikey")).toBe(false);
            expect(headers.get("authorization")).toBe("Bearer processor");
            for (const id of [owner, peer, ticket])
              expect(init.body).not.toContain(id);
          } else if (url.endsWith("csl_screen_pass")) {
            expect(headers.get("authorization")).toBe("Bearer private");
            expect(JSON.parse(String(init.body))).toEqual({ p_ticket: ticket });
          } else expect(headers.get("authorization")).toBe("Bearer fictional");
          return Response.json(sequence.shift());
        },
      );
      expect(await (await handle(req(kind))).json()).toEqual({ ok: true });
      expect(sequence).toHaveLength(0);
    },
  );
for (const [label, responses, expected] of [
  ["denied pair", [{ denied: true }], "denied"],
  ["missing moderation verdict", [{ ticket }, {}], "unavailable"],
  ["abuse", [{ ticket }, { results: [{ flagged: true }] }], "revise"],
  ["uncertain content", [{ ticket }, clean, review("uncertain")], "uncertain"],
  ["classifier refusal", [{ ticket }, clean, {}], "unavailable"],
  ["unsafe language", [{ ticket }, clean, review("reject")], "revise"],
  [
    "expired ticket",
    [{ ticket }, clean, review("allow"), false],
    "unavailable",
  ],
  [
    "blocked during review",
    [{ ticket }, clean, review("allow"), true, { denied: true }],
    "denied",
  ],
] as const)
  test("fail closed for " + label, async () => {
    let i = 0;
    const handle = screening(
      (n) => env[n],
      async () => Response.json(responses[i++]),
    );
    expect(await (await handle(req())).json()).toEqual({ [expected]: true });
    expect(i).toBe(responses.length);
  });
test("requires owner processor approval even with keys", async () => {
  let calls = 0;
  const handle = screening(
    (n) => (n === "SCHOOL_SCREEN_APPROVED" ? undefined : env[n]),
    async () => {
      calls++;
      return Response.json(true);
    },
  );
  expect(await (await handle(req())).json()).toEqual({ unavailable: true });
  expect(calls).toBe(0);
});
