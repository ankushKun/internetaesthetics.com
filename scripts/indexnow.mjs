// IndexNow: tells Bing, Yandex, Seznam, Naver and the other engines that take it which pages changed, so they come
// back for them soon. The key is public by design and served at /18328115f72b546c34a5793099202128.txt (public/). Run after each deploy: it sends the
// pages whose sitemap date is from the last two days; --all sends every page. A failed ping never fails the deploy.
import { readFileSync } from "node:fs";

const KEY = "18328115f72b546c34a5793099202128";
const HOST = "internetaesthetics.com";
const since = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
const all = process.argv.includes("--all");
const urls = [...readFileSync("dist/sitemap.xml", "utf8").matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].filter(([, , day]) => all || day >= since).map(([, url]) => url);
if (!urls.length) console.log("indexnow: no pages changed");
else {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
  }).catch((e) => ({ status: String(e) }));
  console.log(`indexnow: sent ${urls.length} pages, answered ${res.status}`);
}
