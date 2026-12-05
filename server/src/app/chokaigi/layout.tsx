import type { Metadata, Viewport } from "next";
import { ChokaigiJsonLd } from "./ChokaigiJsonLd";
import { StickyXSearchBar } from "./StickyXSearchBar";
import { ChokaigiLayoutMetrics } from "./ChokaigiLayoutMetrics";
import {
  LP_DESCRIPTION,
  LP_TITLE,
  siteOrigin,
} from "./lp-content";
import styles from "./chokaigi.module.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#060c1a",
};

// ★alternates.canonical / openGraph.url はここに書かない（chokaigi/page.tsx に置く）。
// layout の canonical は /chokaigi/special-thanks など子ページへ継承され、
// 子ページが「/chokaigi の重複」と名乗ってしまう（2026-12-05 本番で確認）。
export const metadata: Metadata = {
  metadataBase: new URL(`${siteOrigin()}/`),
  title: LP_TITLE,
  description: LP_DESCRIPTION,
  openGraph: {
    title: LP_TITLE,
    description: LP_DESCRIPTION,
    locale: "ja_JP",
    type: "website",
    siteName: "すれちがいライト",
  },
  twitter: {
    card: "summary_large_image",
    title: LP_TITLE,
    description: LP_DESCRIPTION,
  },
};

export default function ChokaigiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={styles.pageRoot}>
      <ChokaigiLayoutMetrics />
      <ChokaigiJsonLd />
      <StickyXSearchBar />
      {children}
    </div>
  );
}
