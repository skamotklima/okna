import { createHmac, timingSafeEqual } from "node:crypto";
import { reverse, lookup } from "node:dns/promises";

const crawlers = new Map<string, { expires: number; allowed: boolean }>();
async function verifiedSearchCrawler(event: any) {
  if (!/Googlebot|YandexBot|bingbot/i.test(getHeader(event, "user-agent") || "")) return false;
  // Never trust a client-supplied forwarding header for a CAPTCHA bypass.
  const ip = event.node?.req?.socket?.remoteAddress?.replace(/^::ffff:/, "");
  if (!ip) return false;
  const cached = crawlers.get(ip);
  if (cached && cached.expires > Date.now()) return cached.allowed;
  const verified = async () => {
    try {
      const hosts = await reverse(ip);
      for (const host of hosts.filter(h => /\.(?:googlebot\.com|google\.com|yandex\.(?:ru|net|com)|search\.msn\.com)$/i.test(h))) {
        if ((await lookup(host, { all: true })).some(record => record.address === ip)) return true;
      }
    } catch { /* An unverifiable client must complete the challenge. */ }
    return false;
  };
  let timer: ReturnType<typeof setTimeout>;
  const allowed = await Promise.race([verified(), new Promise<boolean>(resolve => { timer = setTimeout(() => resolve(false), 1200); })]);
  clearTimeout(timer!);
  if (crawlers.size > 500) crawlers.clear();
  crawlers.set(ip, { allowed, expires: Date.now() + 3600000 });
  return allowed;
}

const cookieName = "rd22_verified";
const lifetime = 60 * 60 * 24;
const sign = (value: string, key: string) => createHmac("sha256", key).update(value).digest("hex");
const escape = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const secret = String(config.smartCaptchaServerKey || "");
  const client = String(config.smartCaptchaClientKey || "");
  // Both keys are required: an incomplete deployment must not lock visitors out.
  if (!secret || !client) return;
  setHeader(event, "Cache-Control", "private, no-store");
  setHeader(event, "Vary", "Cookie");
  const path = getRequestURL(event).pathname;
  if (path === "/robots.txt" || path === "/sitemap.xml" || path.startsWith("/_nuxt/") || path.startsWith("/illustrations/") || /\.(?:ico|png|jpg|webp|svg|woff2?|css|js)$/.test(path)) return;
  const cookie = getCookie(event, cookieName) || "";
  const [expires, signature] = cookie.split(".");
  const expected = sign(expires || "", secret);
  if (/^\d{13}$/.test(expires || "") && Number(expires) > Date.now() && /^[a-f0-9]{64}$/.test(signature || "") && timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return;
  if (event.method === "GET" && !path.startsWith("/api/") && await verifiedSearchCrawler(event)) return;

  setHeader(event, "Cache-Control", "private, no-store");
  setHeader(event, "Vary", "Cookie");
  if (path === "/api/verify-visitor" && event.method === "POST") {
    const body = await readBody(event);
    const token = typeof body?.["smart-token"] === "string" ? body["smart-token"] : "";
    if (!token || token.length > 10000) throw createError({ statusCode: 400, statusMessage: "Captcha token required" });
    let result: { status?: string; host?: string };
    try {
      result = await $fetch("https://smartcaptcha.cloud.yandex.ru/validate", {
        method: "POST", timeout: 8000,
        body: new URLSearchParams({ secret, token }),
      });
    } catch { throw createError({ statusCode: 503, statusMessage: "Verification temporarily unavailable" }); }
    if (result.status !== "ok" || !["remdom22.ru", "www.remdom22.ru"].includes(result.host || "")) throw createError({ statusCode: 403, statusMessage: "Verification failed" });
    const expiry = String(Date.now() + lifetime * 1000);
    setCookie(event, cookieName, `${expiry}.${sign(expiry, secret)}`, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: lifetime });
    const next = typeof body.next === "string" && body.next.startsWith("/") && !body.next.startsWith("//") && !body.next.includes("\\") ? body.next : "/";
    return sendRedirect(event, next, 303);
  }
  if (path.startsWith("/api/")) throw createError({ statusCode: 403, statusMessage: "Visitor verification required" });
  if (event.method !== "GET") throw createError({ statusCode: 403 });
  setHeader(event, "Content-Type", "text/html; charset=utf-8");
  const next = escape(getRequestURL(event).pathname + getRequestURL(event).search);
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Проверка входа — РемДом22</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#171717;color:#fff;font:18px/1.5 system-ui}main{width:min(420px,calc(100% - 48px));padding:24px}h1{font-size:28px}p{color:#ccc}.smart-captcha{min-height:100px}a{color:#eee}</style><script src="https://smartcaptcha.cloud.yandex.ru/captcha.js" defer></script></head><body><main><h1>Добро пожаловать в РемДом22</h1><p>Подтвердите, что вы человек, чтобы открыть сайт.</p><form method="post" action="/api/verify-visitor"><input type="hidden" name="next" value="${next}"><div class="smart-captcha" data-sitekey="${escape(client)}" data-hl="ru" data-callback="verified"></div><noscript>Для проверки включите JavaScript в браузере.</noscript><button type="submit">Продолжить</button></form><p><a href="tel:+79132204667">Позвонить нам</a></p></main><script>function verified(){document.querySelector('form').requestSubmit()}</script></body></html>`;
});
