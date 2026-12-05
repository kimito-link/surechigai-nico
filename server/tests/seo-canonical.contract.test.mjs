/**
 * SEO の契約テスト（ファイル内容ベース・node --test）。
 *
 * 守ること:
 * - canonical は root layout に置かない（置くと全ページが "/" を正規 URL と名乗る）。
 * - sitemap.ts に載せた公開ページは、どれも自分の page で alternates.canonical を持つ。
 * - /sitemap.xml・/robots.txt は middleware の公開ルートに入っている（無いと Clerk が 404 を返す）。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appDir = join(__dirname, "..", "src", "app");
const read = (rel) => readFileSync(join(appDir, rel), "utf8");

test("root layout は metadataBase を持ち、canonical を持たない", () => {
  const src = read("layout.tsx");
  assert.match(src, /metadataBase/, "root layout に metadataBase を置いてください");
  assert.ok(!/alternates\s*:/.test(src), "root layout に alternates（canonical）を置かないでください");
});

test("layout.tsx のどれにも canonical を置かない（子ページへ漏れる）", () => {
  for (const rel of ["layout.tsx", "chokaigi/layout.tsx"]) {
    assert.ok(!/canonical\s*:/.test(read(rel)), `${rel} に canonical を置かないでください`);
  }
});

test("sitemap.ts の公開ページは、すべて自分の page で canonical を持つ", () => {
  const sitemapSrc = read("sitemap.ts");
  const block = sitemapSrc.match(/SITEMAP_STATIC_PATHS = \[([\s\S]*?)\]/);
  assert.ok(block, "sitemap.ts に SITEMAP_STATIC_PATHS が必要です");
  const paths = [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(paths.includes("/") && paths.includes("/chokaigi"), "/ と /chokaigi を載せてください");
  for (const path of paths) {
    if (path.endsWith(".html")) continue; // public/ の静的 HTML
    const rel = path === "/" ? "page.tsx" : `${path.slice(1)}/page.tsx`;
    assert.ok(existsSync(join(appDir, rel)), `${path} の page (${rel}) がありません`);
    const src = read(rel);
    assert.match(src, /alternates\s*:\s*\{[\s\S]*?canonical/, `${rel} に alternates.canonical がありません`);
    assert.ok(!/robots\s*:\s*\{[^}]*index\s*:\s*false/.test(src), `${rel} は noindex なのでサイトマップに載せないでください`);
  }
});

test("動的な公開ページも canonical を持つ", () => {
  for (const rel of [
    "creators/[pref]/page.tsx",
    "yukkuri/explained/[handle]/page.tsx",
    "yukkuri/explained/tweet/[tweetId]/page.tsx",
  ]) {
    assert.match(read(rel), /alternates\s*:\s*\{[^}]*canonical/, `${rel} に alternates.canonical がありません`);
  }
});

test("/sitemap.xml と /robots.txt は middleware の公開ルート", () => {
  const src = readFileSync(join(__dirname, "..", "src", "middleware.ts"), "utf8");
  assert.ok(src.includes('"/sitemap.xml"'), "middleware の isPublicRoute に /sitemap.xml を足してください");
  assert.ok(src.includes('"/robots.txt"'), "middleware の isPublicRoute に /robots.txt を足してください");
  assert.ok(existsSync(join(appDir, "robots.ts")), "src/app/robots.ts が必要です");
});
