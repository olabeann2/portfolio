// Public client key. Only the visitor RPCs are called from this static site.
const supabaseUrl = "https://ylqmezhzvtyyoigbztug.supabase.co";
const key = "sb_publishable_EdsrJy2jEe0kZqlVKgSTmA_5OSrySLq";

export async function rpc(fn, params, timeout = 18000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(supabaseUrl + "/rest/v1/rpc/" + fn, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify(params),
      signal: controller.signal,
      redirect: "error",
      credentials: "omit",
    });
    if (res.status === 429) return { error: "limited" };
    if (!res.ok) throw Error();
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}
