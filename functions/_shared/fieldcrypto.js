// AES-256-GCM encryption for small per-user secrets (currently just the Gemini API key people paste
// into Settings) before they ever reach Firestore -- so a direct read of that collection, whether from
// a rules mistake or a compromised service account, sees ciphertext instead of a usable key. The uid
// is bound in as AES-GCM's associated data, so a ciphertext decrypts only for the account it was
// encrypted for, even though the caller is already required to be that same signed-in user.
function b64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
function bytesToB64(bytes) {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

async function importKey(env) {
  if (!env.SETTINGS_ENC_KEY) throw new Error("SETTINGS_ENC_KEY is not set");
  return crypto.subtle.importKey("raw", b64ToBytes(env.SETTINGS_ENC_KEY), "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function encryptForUid(env, uid, plaintext) {
  const key = await importKey(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(uid) },
    key, new TextEncoder().encode(plaintext)
  );
  return `${bytesToB64(iv)}.${bytesToB64(new Uint8Array(ct))}`;
}

export async function decryptForUid(env, uid, token) {
  const [ivB64, ctB64] = String(token).split(".");
  if (!ivB64 || !ctB64) throw new Error("Malformed ciphertext");
  const key = await importKey(env);
  let plainBuf;
  try {
    plainBuf = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b64ToBytes(ivB64), additionalData: new TextEncoder().encode(uid) },
      key, b64ToBytes(ctB64)
    );
  } catch (e) { throw new Error("Couldn't decrypt that value"); }
  return new TextDecoder().decode(plainBuf);
}
