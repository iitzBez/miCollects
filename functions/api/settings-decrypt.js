// Decrypts a per-user secret pulled from Firestore (see settings-encrypt.js), back into plain text for
// the same signed-in account it was encrypted for only.
import { handlePost, json } from "../_shared/http.js";
import { requireFirebaseUser } from "../_shared/gcp.js";
import { decryptForUid } from "../_shared/fieldcrypto.js";

export const onRequestPost = handlePost(async ({ request, env, body }) => {
  const { uid } = await requireFirebaseUser(request, env);
  const { token } = body;
  if (typeof token !== "string" || !token) throw new Error("Missing token");
  const value = await decryptForUid(env, uid, token);
  return json({ value });
});
