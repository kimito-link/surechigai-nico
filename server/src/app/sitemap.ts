import type { MetadataRoute } from "next";
import { getPrefectureSummaries } from "@/lib/creators";
import { siteOrigin } from "./chokaigi/lp-content";

/**
 * /sitemap.xml（Next.js metadata route）。
 *
 * 載せるのは「未ログインで 200 が返り、noindex でない公開ページ」だけ（2026-12-05 本番で curl 確認）。
 * 載せないもの: /app・/admin・/onboarding（ログイン必須）、/sign-in・/sign-up・/logged-out（中身の無い認証画面）、
 * /chokaigi/mangamura-punchline（noindex）、/yukkuri?h=…（クエリで中身が変わるシェア用ページ）。
 * ゆっくり解説の個別ページは件数が多いので別サイトマップ（/yukkuri/explained/sitemap/{id}.xml）に任せ、
 * robots.ts から両方を案内する。
 *
 * ★新しい公開ページを足したら、ここと page の alternates.canonical の両方に足す
 *   （tests/seo-canonical.contract.test.mjs が突き合わせる）。
 */
export const SITEMAP_STATIC_PATHS = [
  "/",
  "/chokaigi",
  "/chokaigi/special-thanks",
  "/creators",
  "/yukkuri/explained",
  "/privacy-policy.html",
  "/terms.html",
] as const;

// 都道府県の参加者数は DB の集計なので、1時間ごとに作り直す。
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteOrigin();
  // lastModified は付けない: 本当の更新日時を持っていないページに「今」を入れると、Google が値ごと信用しなくなる。
  const entries: MetadataRoute.Sitemap = SITEMAP_STATIC_PATHS.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path.endsWith(".html") ? "yearly" : "daily",
    priority: path === "/" ? 1 : path === "/chokaigi" ? 0.9 : 0.6,
  }));

  // 参加者が 1 人以上いる都道府県だけ載せる（0 人の県は中身の薄いページになるため）。
  // getPrefectureSummaries は DB 失敗時に空を返す実装なので、ここで落ちることはない。
  const { prefectures } = await getPrefectureSummaries();
  for (const p of prefectures) {
    if (p.count <= 0) continue;
    entries.push({
      url: `${base}/creators/${encodeURIComponent(p.name)}`,
      changeFrequency: "daily",
      priority: 0.5,
    });
  }
  return entries;
}
