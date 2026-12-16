import { client } from "./cloud-client";
import { cloudUserId } from "./cloud";
import { currentUser } from ".";
import { isPacket, type Packet, type RoomEvent } from "../core/study-room";

const encode = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (n) => String.fromCharCode(n)).join(""));
const decode = (value: string) =>
  Uint8Array.from(atob(value), (ch) => ch.charCodeAt(0));
export const invitation = () =>
  encode(crypto.getRandomValues(new Uint8Array(16)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .slice(0, 22);
export const onlineRooms = () =>
  !!client && !!cloudUserId() && currentUser()?.id === cloudUserId();
const connectionError =
  "Couldn’t connect. Check your connection and open the room again.";

// The invitation never becomes the channel name. Even a public relay only
// receives encrypted envelopes. Knowledge of the invite grants room access.
export async function enterRoom(
  code: string,
  owner: string,
  online: boolean,
  signal: AbortSignal,
  receive: (event: Packet) => void,
  fail: (message: string) => void,
) {
  if (!/^[A-Za-z0-9_-]{22}$/.test(code))
    throw new Error("Paste the complete 22-character room code.");
  const secret = decode(code.replaceAll("-", "+").replaceAll("_", "/") + "==");
  const key = await crypto.subtle.importKey("raw", secret, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
  const digest = await crypto.subtle.digest("SHA-256", secret);
  const topic =
    "csl-room-" +
    Array.from(new Uint8Array(digest), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
  const from = crypto.randomUUID(),
    encoder = new TextEncoder(),
    decoder = new TextDecoder();
  const active = () =>
    !signal.aborted &&
    currentUser()?.id === owner &&
    (!online || onlineRooms());
  if (!active()) throw new Error("Reopen your study room.");
  let sequence = 0;
  const seen = new Map<string, number>();
  async function unpack(raw: unknown) {
    if (!active() || typeof raw !== "string" || raw.length > 5200) return;
    let event: unknown;
    try {
      const bytes = decode(raw);
      const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: bytes.slice(0, 12) },
        key,
        bytes.slice(12),
      );
      event = JSON.parse(decoder.decode(plain));
    } catch {
      return;
    }
    if (
      !active() ||
      !isPacket(event) ||
      event.from === from ||
      event.sequence <= (seen.get(event.from) ?? 0)
    )
      return;
    if (seen.size >= 8 && !seen.has(event.from)) return;
    seen.set(event.from, event.sequence);
    receive(event);
  }
  let incoming = Promise.resolve();
  const read = (value: unknown) => {
    incoming = incoming
      .then(() => unpack(value))
      .catch(() => fail(connectionError));
  };
  let sendRaw: (raw: string) => Promise<void>;
  if (online && client) {
    const service = client;
    const channel = service.channel(topic, {
      config: { broadcast: { ack: true, self: false } },
    });
    channel.on("broadcast", { event: "study" }, ({ payload }) =>
      read(payload?.data),
    );
    await new Promise<void>((resolve, reject) => {
      let ready = false;
      const cancel = () => reject(new Error(connectionError));
      signal.addEventListener(
        "abort",
        () => {
          void service.removeChannel(channel);
          cancel();
        },
        { once: true },
      );
      channel.subscribe((state) => {
        if (!active()) return;
        if (state === "SUBSCRIBED") {
          ready = true;
          resolve();
        } else if (["TIMED_OUT", "CHANNEL_ERROR", "CLOSED"].includes(state)) {
          if (ready) fail(connectionError);
          else cancel();
        }
      }, 12000);
    });
    sendRaw = async (data) => {
      if (
        (await channel.send({
          type: "broadcast",
          event: "study",
          payload: { data },
        })) !== "ok"
      )
        throw new Error(connectionError);
    };
  } else {
    const channel = new BroadcastChannel(topic);
    signal.addEventListener("abort", () => channel.close(), { once: true });
    channel.onmessage = (e) => read(e.data);
    sendRaw = async (raw) => channel.postMessage(raw);
  }
  let outgoing = Promise.resolve();
  return (message: RoomEvent) => {
    const task = outgoing.then(async () => {
      if (!active()) throw new Error("Room closed.");
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = encoder.encode(
        JSON.stringify({ from, sequence: ++sequence, message }),
      );
      const cipher = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        data,
      );
      if (!active()) return;
      await sendRaw(encode(new Uint8Array([...iv, ...new Uint8Array(cipher)])));
    });
    outgoing = task.catch(() => undefined);
    return task;
  };
}
