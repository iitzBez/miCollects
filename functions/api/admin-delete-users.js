// Owner-only: deletes one or more Firebase Authentication accounts by uid. Same shared-secret gate as
// admin-list-users -- use that endpoint first to get the uids, review them, then pass them here.
import { handlePost, json } from "../_shared/http.js";
import { deleteFirebaseUser } from "../_shared/gcp.js";

export const onRequestPost = handlePost(async ({ request, env, body }) => {
  const secret = request.headers.get("x-admin-secret") || "";
  if (!env.ADMIN_SECRET || secret !== env.ADMIN_SECRET) throw new Error("Not authorized");
  const { uids } = body;
  if (!Array.isArray(uids) || !uids.length) throw new Error("Missing uids array");

  const results = [];
  for (const uid of uids) {
    try { await deleteFirebaseUser(env, uid); results.push({ uid, ok: true }); }
    catch (e) { results.push({ uid, ok: false, error: e.message }); }
  }
  return json({ results });
});
