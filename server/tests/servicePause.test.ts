/**
 * DB 休止の宣言（servicePause.ts）が、すぐ失敗するエラーと休止中の案内につながること。
 * 実行: `npm run test:unit`
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DB_PAUSE, DbPausedError, SERVICE_PAUSED_CODE } from "../src/lib/servicePause";
import { mapDbErrorToUserMessage } from "../src/lib/mapDbError";

test("DB_PAUSE は日付と理由を持つ（null なら再開済み）", () => {
  if (DB_PAUSE === null) return;
  assert.match(DB_PAUSE.since, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(DB_PAUSE.reason.length > 0);
});

test("DbPausedError は SERVICE_PAUSED を持ち、休止中の案内に変換される", () => {
  const err = new DbPausedError({ since: "2026-11-16", reason: "test" });
  assert.equal(err.code, SERVICE_PAUSED_CODE);
  assert.ok(mapDbErrorToUserMessage(err).includes("お休み中"));
});
