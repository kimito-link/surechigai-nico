/**
 * データベースの「意図した休止」をコードで宣言する場所。
 *
 * 2026-11-16: ニコニコ超会議2026 の会期が終わり、費用を止めるため Railway の
 * MySQL を停止した（削除はしていない）。停止を宣言しないままだと、
 * - 各 API が DB 接続のタイムアウト（最大20秒）まで待ってから失敗し、
 * - /api/health/db が「障害」として 503 を返し、監視が毎回不具合として拾う。
 * そこで「止めている」ことをここに書き、DB を使う処理はすぐ「休止中」と返す。
 *
 * 再開するとき: Railway で MySQL を redeploy し、Vercel の接続先（MYSQL_PUBLIC_URL）を
 * 今のパスワードに合わせてから、DB_PAUSE を null にする PR をマージする。
 */
export type DbPause = { since: string; reason: string };

// 2026-12-05: りんくの判断で DB を再開（Railway の MySQL を redeploy し、Vercel の接続先を合わせた）。
export const DB_PAUSE: DbPause | null = null;

export const SERVICE_PAUSED_CODE = "SERVICE_PAUSED";

export class DbPausedError extends Error {
  readonly code = SERVICE_PAUSED_CODE;
  constructor(pause: DbPause) {
    super(`database paused since ${pause.since}`);
    this.name = "DbPausedError";
  }
}

export function isDbPaused(): boolean {
  return DB_PAUSE !== null;
}
