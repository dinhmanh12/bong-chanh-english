// Hàm máy chủ: tạo tài khoản, lấy lại mật khẩu bằng mã khôi phục, xoá tài khoản.
// Khoá quản trị do Supabase cấp sẵn trong biến môi trường, không nằm trong kho mã.
const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const MAIL = (u: string) => `${u}@hocsinh.namgiang.invalid`;
const USER = /^[a-z0-9]([._-]?[a-z0-9]){2,23}$/;
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (status: number, o: unknown) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
class Err extends Error { constructor(public status: number, public code: string) { super(code); } }

async function api(path: string, method = "GET", body?: unknown, head: Record<string, string> = {}) {
  const r = await fetch(URL_ + path, { method, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...head }, body: body === undefined ? undefined : JSON.stringify(body) });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch { /* không phải JSON */ }
  return { ok: r.ok, status: r.status, d };
}
const need = (r: { ok: boolean; status: number; d: unknown }, what: string) => { if (!r.ok) { console.error(what, r.status, JSON.stringify(r.d)); throw new Err(500, "server"); } return r.d; };
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const newCode = () => { const b: number[] = []; while (b.length < 12) for (const x of crypto.getRandomValues(new Uint8Array(24))) if (x < 248 && b.length < 12) b.push(x % 31); return b.map((x) => ABC[x]).join("").replace(/(.{4})(?=.)/g, "$1-"); };
const cleanCode = (s: unknown) => String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
async function limit(key: string, n: number, secs: number) { if (need(await api("/rest/v1/rpc/allow_try", "POST", { k: key, max_n: n, secs }), "limit") !== true) throw new Err(429, "slow"); }
const text = (v: unknown, n: number) => typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n) : "";
const passOf = (v: unknown) => { if (typeof v !== "string" || v.length < 6 || new TextEncoder().encode(v).length > 72) throw new Err(400, "password"); return v; };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return out(405, { error: "method" });
  try {
    const raw = await req.text(); if (raw.length > 4000) throw new Err(413, "big");
    let b: Record<string, unknown>; try { b = JSON.parse(raw); } catch { throw new Err(400, "json"); }
    if (!b || typeof b !== "object") throw new Err(400, "json");
    const ip = (await sha("ip:" + (req.headers.get("x-forwarded-for") || "").split(",")[0].trim())).slice(0, 24);
    const username = typeof b.username === "string" ? b.username.trim().toLowerCase() : "";

    if (b.action === "signup") {
      if (!USER.test(username)) throw new Err(400, "username");
      const password = passOf(b.password);
      await limit("dk:" + ip, 120, 3600); await limit("dk:all", 1500, 86400); // cả lớp dùng chung một mạng nên để rộng
      const u = await api("/auth/v1/admin/users", "POST", { email: MAIL(username), password, email_confirm: true });
      if (!u.ok) { if (u.status === 422 && /exist/.test(String(u.d?.error_code) + String(u.d?.msg))) throw new Err(409, "taken"); if (u.d?.error_code === "weak_password") throw new Err(400, "password"); need(u, "create"); }
      const id = u.d.id, code = newCode();
      try {
        const p = await api("/rest/v1/profiles", "POST", { id, username, name: text(b.name, 40), cls: text(b.cls, 20) }, { Prefer: "return=minimal" });
        if (p.status === 409) throw new Err(409, "taken"); need(p, "profile");
        need(await api("/rest/v1/recovery", "POST", { user_id: id, hash: await sha(cleanCode(code)) }, { Prefer: "return=minimal" }), "recovery");
      } catch (e) { await api("/auth/v1/admin/users/" + id, "DELETE"); throw e; }
      return out(200, { code });
    }

    if (b.action === "recover") {
      if (!USER.test(username)) throw new Err(400, "code");
      const password = passOf(b.password);
      await limit("kp:" + ip, 60, 3600); await limit("kpu:" + username, 8, 3600);
      const p = need(await api(`/rest/v1/profiles?select=id&username=eq.${encodeURIComponent(username)}`), "find") as { id: string }[];
      const h = p[0] && (need(await api(`/rest/v1/recovery?select=hash&user_id=eq.${p[0].id}`), "hash") as { hash: string }[]);
      if (!h?.[0] || h[0].hash !== await sha(cleanCode(b.code))) throw new Err(400, "code");
      need(await api("/auth/v1/admin/users/" + p[0].id, "PUT", { password }), "password");
      return out(200, { ok: true });
    }

    // Người vào bằng Google lần đầu: "profile" tạo hồ sơ, "drop" bỏ tài khoản trống để Google đó còn liên kết được với tài khoản cũ
    if (b.action === "profile" || b.action === "drop") {
      const me = await fetch(URL_ + "/auth/v1/user", { headers: { apikey: KEY, Authorization: req.headers.get("Authorization") || "" } });
      if (!me.ok) throw new Err(401, "login"); const { id } = await me.json(); if (!id) throw new Err(401, "login");
      const p = need(await api("/rest/v1/profiles?select=username&id=eq." + id), "find") as { username: string }[];
      if (b.action === "drop") { if (!p[0]) need(await api("/auth/v1/admin/users/" + id, "DELETE"), "drop"); return out(200, { ok: true }); }
      if (p[0]) return out(200, { username: p[0].username });
      await limit("dk:" + ip, 120, 3600); await limit("dk:all", 1500, 86400);
      const u = "gg" + newCode().replace(/-/g, "").slice(0, 10).toLowerCase();
      need(await api("/rest/v1/profiles", "POST", { id, username: u, name: text(b.name, 40), cls: text(b.cls, 20) }, { Prefer: "return=minimal" }), "profile");
      return out(200, { username: u });
    }

    // Hai việc dưới đây cần đang đăng nhập và nhập lại mật khẩu
    if (b.action === "delete" || b.action === "newcode") {
      const me = await fetch(URL_ + "/auth/v1/user", { headers: { apikey: KEY, Authorization: req.headers.get("Authorization") || "" } });
      if (!me.ok) throw new Err(401, "login"); const { id, email, identities, last_sign_in_at } = await me.json(); if (!id) throw new Err(401, "login");
      await limit("mk:" + id, 10, 3600);
      if (!(identities || []).some((i: { provider: string }) => i.provider === "email")) { // chỉ có Google, không có mật khẩu để hỏi: cần vừa đăng nhập xong
        if (b.action !== "delete") throw new Err(400, "action");
        if (!(Date.now() - Date.parse(last_sign_in_at) < 600000)) throw new Err(400, "recent");
        need(await api("/auth/v1/admin/users/" + id, "DELETE"), "delete"); return out(200, { ok: true });
      }
      const t = await api("/auth/v1/token?grant_type=password", "POST", { email, password: String(b.password ?? "") }); if (!t.ok) throw new Err(400, "wrongpass");
      if (b.action === "delete") { need(await api("/auth/v1/admin/users/" + id, "DELETE"), "delete"); return out(200, { ok: true }); }
      const code = newCode(); need(await api("/rest/v1/recovery?on_conflict=user_id", "POST", { user_id: id, hash: await sha(cleanCode(code)) }, { Prefer: "resolution=merge-duplicates,return=minimal" }), "newcode");
      return out(200, { code });
    }
    throw new Err(400, "action");
  } catch (e) {
    if (e instanceof Err) return out(e.status, { error: e.code });
    console.error(e); return out(500, { error: "server" });
  }
});
