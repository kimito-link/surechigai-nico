import type { MetadataRoute } from "next";
import { siteOrigin } from "./chokaigi/lp-content";
import { generateSitemaps as generateYukkuriExplainedSitemaps } from "./yukkuri/explained/sitemap";

/**
 * /robots.txt（Next.js metadata route）。
 *
 * 本番は Cloudflare の「管理された robots.txt」がこの内容の前に AI 学習クローラーの拒否を足す。
 * ここでは今まで許可していたもの（公開ページ・/api/og の OG 画像）を塞がない。
 * 塞ぐのはログイン必須・管理用の画面と、/api/og 以外の API だけ。
 */
export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = siteOrigin();
  const yukkuriSitemaps = await generateYukkuriExplainedSitemaps();
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/og"],
      disallow: ["/admin", "/app", "/onboarding", "/api/"],
    },
    sitemap: [
      `${base}/sitemap.xml`,
      ...yukkuriSitemaps.map(({ id }) => `${base}/yukkuri/explained/sitemap/${id}.xml`),
    ],
  };
}
