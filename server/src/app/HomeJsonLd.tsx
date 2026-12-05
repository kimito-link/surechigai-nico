import { HOME_DESCRIPTION, siteOrigin } from "./chokaigi/lp-content";

/**
 * ルート `/` の構造化データ（schema.org WebSite + WebApplication）。
 * サイト上で確かめられる事実だけを書く（価格・評価・運営者名など未公開の情報は載せない）。
 * 超会議の Event は /chokaigi 側の ChokaigiJsonLd が持つ。
 */
export function HomeJsonLd() {
  const url = `${siteOrigin()}/`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        name: "すれちがいライト",
        url,
        inLanguage: "ja",
      },
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: "すれちがいライト",
        url,
        description: HOME_DESCRIPTION,
        applicationCategory: "SocialNetworkingApplication",
        operatingSystem: "Web",
        inLanguage: "ja",
        isPartOf: { "@id": `${url}#website` },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
