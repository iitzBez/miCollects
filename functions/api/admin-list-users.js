// Owner-only: lists every Firebase Authentication account. Gated by a shared secret (ADMIN_SECRET,
// set directly in Cloudflare Pages -- never committed) rather than a signed-in Firebase user, since
// this isn't tied to any particular account and shouldn't be reachable by one.
import { handlePost, json } from "../_shared/http.js";
import { listAllFirebaseUsers } from "../_shared/gcp.js";

export const onRequestPost = handlePost(async ({ request, env }) => {
  const secret = request.headers.get("x-admin-secret") || "";
  if (!env.ADMIN_SECRET || secret !== env.ADMIN_SECRET) throw new Error("Not authorized");
  const users = await listAllFirebaseUsers(env);
  return json({ count: users.length, users });
});
