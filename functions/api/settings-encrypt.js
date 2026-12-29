// Encrypts a small per-user secret (the Gemini API key from Settings) before the client writes it to
// Firestore. Authenticated the same way as the passkey endpoints -- the caller's own ID token decides
// whose uid the ciphertext is bound to, never a client-supplied value.
import { handlePost, json } from "../_shared/http.js";
import { requireFirebaseUser } from "../_shared/gcp.js";
import { encryptForUid } from "../_shared/fieldcrypto.js";

export const onRequestPost = handlePost(async ({ request, env, body }) => {
  const { uid } = await requireFirebaseUser(request, env);
  const { value } = body;
  if (typeof value !== "string" || !value) throw new Error("Missing value");
  const token = await encryptForUid(env, uid, value);
  return json({ token });
});
