import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // X-Powered-By: Next.js の露出を止める（使用フレームワークが外部から見えると狙われやすい）
  poweredByHeader: false,
  // 検索・SNS のクローラーには <title>・canonical・og を <head> の中で返す（ストリーミングしない）。
  // Next 15.2 以降は既定で metadata を <body> の後ろへ流し込み、既定の対象リストから Googlebot は外れている。
  // 2026-12-05 本番で Googlebot の UA で取ると <title> が </head> より後ろ（body 内）にあった。
  // canonical は <head> 内でないと Google が採らないため、Googlebot を足す。
  // 指定すると既定リストを置き換えるので、既定（next/dist/shared/lib/router/utils/html-bots.js, 15.5）を写して足している。
  htmlLimitedBots:
    /Googlebot|[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/i,
  // 注意: App Router 既定は末尾スラッシュなし。/chokaigi → /chokaigi/ の redirects を足すと
  // Next の /chokaigi/ → /chokaigi 正規化と衝突しリダイレクトループになる。
  async headers() {
    // 注意: Content-Security-Policyはここでは設定しない。nonce付きscript-srcは
    // リクエストごとに値が変わるため、next.config.tsの静的なheaders()では表現できない。
    // src/middleware.tsでnonceを生成しレスポンスヘッダーに直接設定している(そちらが正本)。
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            // 注意: このアプリは近接マッチングで位置情報を使うため geolocation は self を許可する
            // （他サイトのコピペで () にすると位置情報機能が壊れる）
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      // svgavatars PHP → Next.js API リライト
      {
        source: "/svgavatars/php/save-ready-avatar.php",
        destination: "/api/avatar/save",
      },
      {
        source: "/svgavatars/php/temp-avatar-save.php",
        destination: "/api/avatar/temp-save",
      },
      {
        source: "/svgavatars/php/temp-avatar-download.php",
        destination: "/api/avatar/temp-download",
      },
    ];
  },
};

export default nextConfig;
