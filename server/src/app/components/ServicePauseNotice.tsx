import { DB_PAUSE } from "@/lib/servicePause";

/**
 * DB を意図して休止しているあいだ、全ページの上に「お休み中」を出す。
 * ログイン・すれちがい記録など DB を使う機能が動かないことを、押す前に伝えるため。
 */
export function ServicePauseNotice() {
  if (!DB_PAUSE) return null;
  return (
    <div
      role="status"
      data-testid="service-pause-notice"
      style={{
        background: "#fff4d6",
        color: "#3a2f24",
        borderBottom: "1px solid rgba(88, 62, 28, 0.2)",
        padding: "0.6rem 1rem",
        fontSize: "0.9rem",
        lineHeight: 1.5,
        textAlign: "center",
      }}
    >
      すれちがいライトは現在お休み中です。ログインやすれちがいの記録は再開まで使えません。
    </div>
  );
}
