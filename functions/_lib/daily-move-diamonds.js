/* BOXXY v567 — Lantana: reconcile early-Daily Diamonds from the same progress + attempt-history evidence used by the leaderboard. */
/* BOXXY v566 — Lantana: every player who reaches the joint-lowest move count earns the permanent Daily Diamond; leaderboard ordering remains unchanged. */
/* BOXXY v565 — Lantana: Diamond reads are side-effect free; schema work stays on award/write paths. */
/* BOXXY v564 — Lantana: permanent Daily Fewest Moves diamonds, mirroring the established fastest-time gold award ledger. */
import { ensureDailyLeaderboardVisibilitySchema } from './daily-leaderboard-visibility.js';

const DAILY_LAUNCH_DATE = '2026-08-30';
const RELIABLE_DETAILED_HISTORY_DATE = '2026-09-27';
const MAX_PUBLIC_MOVES_PER_SECOND = 15;
const BACKFILL_KEY = 'daily-diamond-v1';
const LEGACY_CURRENT_REPAIR_KEY = 'daily-diamond-v2-legacy-current-leaders';
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function asObject(value) {
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value || '{}') : value;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) { return {}; }
}

function validDateKey(value) {
  const key = String(value || '').trim();
  if (!datePattern.test(key)) return '';
  const [year, month, day] = key.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
    ? key : '';
}

function latestWorldwideLocalDate(now = Date.now()) {
  return new Date(now + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function calendarDayAtOffset(timestamp, offsetMinutes) {
  return new Date(Number(timestamp) - Number(offsetMinutes || 0) * 60000).toISOString().slice(0, 10);
}

function releasedDate(dateKey, now = Date.now()) {
  const date = validDateKey(dateKey);
  return Boolean(date && date >= DAILY_LAUNCH_DATE && date <= latestWorldwideLocalDate(now));
}

function eligibleSpeed(seconds, moves) {
  const duration = Number(seconds);
  const count = Number(moves);
  if (!Number.isFinite(duration) || duration <= 0) return false;
  if (!Number.isFinite(count) || count <= 1) return true;
  return ((count - 1) / duration) <= MAX_PUBLIC_MOVES_PER_SECOND;
}

function plausibleDetailedRun(row, now = Date.now()) {
  const dateKey = validDateKey(row?.date_key || row?.level_token);
  if (!releasedDate(dateKey, now)) return false;
  const startedAt = Number(row?.started_at);
  const endedAt = Number(row?.ended_at);
  const seconds = Number(row?.seconds);
  const moves = Number(row?.moves);
  if (!Number.isSafeInteger(startedAt) || !Number.isSafeInteger(endedAt)
      || endedAt < startedAt || endedAt > now + 5 * 60 * 1000
      || !Number.isFinite(seconds) || seconds <= 0
      || !Number.isInteger(moves) || moves < 0) return false;
  const offsetRaw = row?.daily_timezone_offset_minutes;
  if (offsetRaw !== null && offsetRaw !== undefined && offsetRaw !== '') {
    const offset = Number(offsetRaw);
    if (!Number.isInteger(offset) || Math.abs(offset) > 840) return false;
    if (dateKey > calendarDayAtOffset(now, offset)) return false;
  }
  return true;
}

// Fewest Moves deliberately permits point-control / Instant Move move counts.
// Guided/other assisted solves remain excluded, matching the public leaderboard.
function moveRunQualifies(row) {
  return Number(row?.assisted) === 0 || Number(row?.instant_move) === 1;
}

function moveTieSeconds(row) {
  const moves = Number(row?.moves);
  const seconds = Number(row?.seconds);
  if (Number(row?.assisted) !== 0 || Number(row?.mouse_or_click_push) !== 0 || Number(row?.instant_move) !== 0) return null;
  return eligibleSpeed(seconds, moves) ? seconds : null;
}

function performanceCompare(left, right) {
  if (!right) return -1;
  if (!left) return 1;
  if (left.moves !== right.moves) return left.moves - right.moves;
  const leftTimed = Number.isFinite(left.tieSeconds) && left.tieSeconds > 0;
  const rightTimed = Number.isFinite(right.tieSeconds) && right.tieSeconds > 0;
  if (leftTimed !== rightTimed) return leftTimed ? -1 : 1;
  if (leftTimed && Math.abs(left.tieSeconds - right.tieSeconds) > 0.000001) return left.tieSeconds - right.tieSeconds;
  return 0;
}

function applyRunToStanding(previous, row) {
  const candidate = {
    userId: String(row.user_id || ''),
    username: String(row.username || ''),
    moves: Math.max(0, Math.trunc(Number(row.moves) || 0)),
    tieSeconds: moveTieSeconds(row),
    runId: String(row.id || ''),
    endedAt: Number(row.ended_at) || Date.now()
  };
  if (!previous || candidate.moves < previous.moves) return candidate;
  if (candidate.moves > previous.moves) return previous;
  const previousTimed = Number.isFinite(previous.tieSeconds) && previous.tieSeconds > 0;
  const candidateTimed = Number.isFinite(candidate.tieSeconds) && candidate.tieSeconds > 0;
  if (candidateTimed && (!previousTimed || candidate.tieSeconds < previous.tieSeconds - 0.000001)) {
    return candidate;
  }
  return previous;
}

function legacyMoveResult(recordValue, dateKey, now = Date.now()) {
  const record = asObject(recordValue);
  if (!releasedDate(dateKey, now)) return null;
  const moves = Number(record.moves);
  if (!Number.isInteger(moves) || moves < 0) return null;

  let tieSeconds = null;
  const savedSeconds = Number(record.bestMovesSeconds);
  if (Number.isFinite(savedSeconds) && savedSeconds > 0
      && record.bestMovesMouseOrClickPush !== true && record.bestMovesInstantMove !== true
      && eligibleSpeed(savedSeconds, moves)) {
    tieSeconds = savedSeconds;
  } else if (record.leaderboardTracked === true && Number(record.leaderboardMoves) === moves) {
    const leaderboardSeconds = Number(record.leaderboardSeconds);
    if (Number.isFinite(leaderboardSeconds) && leaderboardSeconds > 0 && eligibleSpeed(leaderboardSeconds, moves)) {
      tieSeconds = leaderboardSeconds;
    }
  }
  return { moves, tieSeconds };
}

async function ensureAttemptDiamondColumn(db) {
  const columns = await db.prepare('PRAGMA table_info(level_attempt_history)').all();
  const rows = columns.results || [];
  if (!rows.length) return false;
  const names = new Set(rows.map(column => column.name));
  if (!names.has('daily_diamond_awarded')) {
    try {
      await db.prepare(`ALTER TABLE level_attempt_history ADD COLUMN daily_diamond_awarded INTEGER NOT NULL DEFAULT 0 CHECK(daily_diamond_awarded IN (0,1))`).run();
    } catch (error) {
      if (!/duplicate column name/i.test(String(error?.message || error))) throw error;
    }
  }
  return true;
}

export async function ensureDailyDiamondSchema(db) {
  await ensureDailyLeaderboardVisibilitySchema(db);
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS daily_move_diamonds (
      user_id TEXT NOT NULL,
      date_key TEXT NOT NULL,
      awarded_at INTEGER NOT NULL,
      winning_moves INTEGER NOT NULL,
      winning_seconds REAL,
      run_id TEXT,
      source TEXT NOT NULL DEFAULT 'live',
      PRIMARY KEY(user_id, date_key),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS daily_move_diamonds_run_idx
      ON daily_move_diamonds(run_id) WHERE run_id IS NOT NULL`),
    db.prepare(`CREATE INDEX IF NOT EXISTS daily_move_diamonds_date_idx
      ON daily_move_diamonds(date_key, awarded_at)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS daily_move_diamond_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    )`)
  ]);
  await ensureAttemptDiamondColumn(db);
}

async function visibilityForDate(db, dateKey) {
  const result = await db.prepare(`SELECT player_id, visibility FROM daily_leaderboard_visibility
    WHERE date_key = ? AND player_kind = 'real'`).bind(dateKey).all();
  return new Map((result.results || []).map(row => [String(row.player_id), String(row.visibility || 'public')]));
}

async function recordDiamondAward(db, { userId, dateKey, moves, seconds = null, awardedAt, runId = null, source = 'live' }) {
  const id = String(userId || '');
  const date = validDateKey(dateKey);
  const moveCount = Number(moves);
  const time = Number(seconds);
  if (!id || !date || !Number.isInteger(moveCount) || moveCount < 0) return { inserted:false, attached:false };
  const result = await db.prepare(`INSERT OR IGNORE INTO daily_move_diamonds
    (user_id, date_key, awarded_at, winning_moves, winning_seconds, run_id, source)
    VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, date, Math.max(0, Math.trunc(Number(awardedAt) || Date.now())), moveCount,
      Number.isFinite(time) && time > 0 ? time : null, runId || null, String(source || 'live')).run();
  const inserted = Number(result?.meta?.changes || 0) > 0;
  let attached = inserted && Boolean(runId);

  if (!inserted && runId) {
    const update = await db.prepare(`UPDATE daily_move_diamonds SET
        awarded_at = ?, winning_moves = ?, winning_seconds = ?, run_id = ?, source = ?
      WHERE user_id = ? AND date_key = ? AND run_id IS NULL`)
      .bind(Math.max(0, Math.trunc(Number(awardedAt) || Date.now())), moveCount,
        Number.isFinite(time) && time > 0 ? time : null, runId, String(source || 'detailed-history'), id, date).run();
    attached = Number(update?.meta?.changes || 0) > 0;
  }
  if (runId && attached) {
    await db.prepare(`UPDATE level_attempt_history SET daily_diamond_awarded = 1
      WHERE id = ? AND user_id = ?`).bind(runId, id).run();
  }
  return { inserted, attached };
}

async function rebuildDailyDiamondsForDateInternal(db, dateKey, now = Date.now()) {
  const date = validDateKey(dateKey);
  if (!releasedDate(date, now) || date < RELIABLE_DETAILED_HISTORY_DATE) return [];
  const visibility = await visibilityForDate(db, date);
  const result = await db.prepare(`SELECT h.id, h.user_id, u.username, h.level_token AS date_key,
      h.started_at, h.ended_at, h.seconds, h.moves, h.assisted, h.mouse_or_click_push, h.instant_move,
      h.daily_timezone_offset_minutes
    FROM level_attempt_history h
    JOIN users u ON u.id = h.user_id
    WHERE h.pack_id = 'daily-boxxy' AND h.level_token = ?
      AND h.completed = 1 AND h.seconds > 0 AND h.moves IS NOT NULL
    ORDER BY h.ended_at ASC, h.started_at ASC, h.id ASC`).bind(date).all();

  const standings = new Map();
  let minimumMoves = null;
  const newlyAwarded = [];
  for (const row of result.results || []) {
    const userId = String(row.user_id || '');
    if ((visibility.get(userId) || 'public') !== 'public') continue;
    if (!plausibleDetailedRun(row, now) || !moveRunQualifies(row)) continue;
    const previous = standings.get(userId) || null;
    const next = applyRunToStanding(previous, row);
    if (next === previous) continue;
    standings.set(userId, next);

    // Lantana: the Diamond recognises precision, not the leaderboard's time
    // tiebreak. Any player who reaches the lowest move count that exists at
    // that moment earns the permanent Diamond. Later faster/slower ties do not
    // matter, and a later lower record never removes an already-earned award.
    if (minimumMoves === null || next.moves < minimumMoves) minimumMoves = next.moves;
    else if (next.moves !== minimumMoves) continue;

    const award = await recordDiamondAward(db, {
      userId, dateKey:date, moves:next.moves, seconds:next.tieSeconds,
      awardedAt:next.endedAt || now, runId:next.runId, source:'detailed-history'
    });
    if (award.inserted || award.attached) newlyAwarded.push(next.runId);
  }
  return newlyAwarded.filter(Boolean);
}

export async function rebuildDailyDiamondsForDate(db, dateKey, now = Date.now()) {
  await ensureDailyDiamondSchema(db);
  return rebuildDailyDiamondsForDateInternal(db, dateKey, now);
}

async function backfillDetailedHistory(db, now = Date.now()) {
  const rows = await db.prepare(`SELECT DISTINCT level_token AS date_key
    FROM level_attempt_history
    WHERE pack_id = 'daily-boxxy' AND completed = 1 AND level_token >= ?
    ORDER BY level_token ASC`).bind(RELIABLE_DETAILED_HISTORY_DATE).all();
  for (const row of rows.results || []) {
    const date = validDateKey(row.date_key);
    if (releasedDate(date, now)) await rebuildDailyDiamondsForDateInternal(db, date, now);
  }
}

async function backfillCurrentLeaderboardLeaders(db, now = Date.now()) {
  const visibilityRows = await db.prepare(`SELECT date_key, player_id, visibility
    FROM daily_leaderboard_visibility WHERE player_kind = 'real'`).all();
  const visibility = new Map((visibilityRows.results || []).map(row => [
    `${String(row.date_key)}|${String(row.player_id)}`, String(row.visibility || 'public')
  ]));
  const users = await db.prepare(`SELECT id, username, progress_json FROM users`).all();
  const leaders = new Map();
  for (const user of users.results || []) {
    const progress = asObject(user.progress_json);
    const daily = asObject(progress['boxxy-daily-completions-v1']);
    for (const [dateKey, record] of Object.entries(daily)) {
      const date = validDateKey(dateKey);
      if (!releasedDate(date, now)) continue;
      if ((visibility.get(`${date}|${String(user.id)}`) || 'public') !== 'public') continue;
      const result = legacyMoveResult(record, date, now);
      if (!result) continue;
      const candidate = { userId:String(user.id), username:String(user.username || ''), ...result };
      const previous = leaders.get(date);
      if (!previous || candidate.moves < previous.moves) {
        leaders.set(date, { moves:candidate.moves, players:[candidate] });
      } else if (candidate.moves === previous.moves) {
        previous.players.push(candidate);
      }
    }
  }
  for (const [dateKey, standing] of leaders) {
    for (const leader of standing.players) {
      await recordDiamondAward(db, {
        userId:leader.userId, dateKey, moves:leader.moves, seconds:leader.tieSeconds,
        awardedAt:now, runId:null, source:'current-leader-backfill'
      });
    }
  }
}

async function bestOtherRealMoveStanding(db, dateKey, excludeUserId, now = Date.now()) {
  const date = validDateKey(dateKey);
  if (!releasedDate(date, now)) return null;
  const excluded = String(excludeUserId || '');
  const visibility = await visibilityForDate(db, date);
  const hiddenRows = await db.prepare(`SELECT user_id FROM user_feature_flags
    WHERE feature_key = 'hide_public_scores' AND enabled = 1`).all();
  const globallyHidden = new Set((hiddenRows.results || []).map(row => String(row.user_id || '')));
  const users = await db.prepare(`SELECT id, username, progress_json FROM users WHERE id != ?`).bind(excluded).all();
  let best = null;
  for (const user of users.results || []) {
    const id = String(user.id || '');
    if (globallyHidden.has(id) || (visibility.get(id) || 'public') !== 'public') continue;
    const progress = asObject(user.progress_json);
    const daily = asObject(progress['boxxy-daily-completions-v1']);
    const result = legacyMoveResult(daily[date], date, now);
    if (!result) continue;
    const candidate = { userId:id, username:String(user.username || ''), ...result };
    if (!best || performanceCompare(candidate, best) < 0) best = candidate;
  }

  const history = await db.prepare(`SELECT h.user_id, u.username, h.moves, h.seconds,
      h.assisted, h.mouse_or_click_push, h.instant_move
    FROM level_attempt_history h
    JOIN users u ON u.id = h.user_id
    LEFT JOIN user_feature_flags f ON f.user_id = h.user_id
      AND f.feature_key = 'hide_public_scores' AND f.enabled = 1
    LEFT JOIN daily_leaderboard_visibility v ON v.date_key = h.level_token
      AND v.player_kind = 'real' AND v.player_id = h.user_id
    WHERE h.pack_id = 'daily-boxxy' AND h.level_token = ? AND h.user_id != ?
      AND h.completed = 1 AND h.seconds > 0 AND h.moves IS NOT NULL AND h.moves >= 0
      AND (h.assisted = 0 OR h.instant_move = 1)
      AND f.user_id IS NULL AND v.player_id IS NULL
    ORDER BY h.moves ASC, h.ended_at ASC, h.started_at ASC, h.id ASC`).bind(date, excluded).all();
  for (const row of history.results || []) {
    const candidate = {
      userId:String(row.user_id || ''), username:String(row.username || ''),
      moves:Math.max(0, Math.trunc(Number(row.moves) || 0)), tieSeconds:moveTieSeconds(row)
    };
    if (!best || performanceCompare(candidate, best) < 0) best = candidate;
  }
  return best;
}

// v567 repair: before detailed attempt metadata became reliable, v564 rebuilt
// current leaders only from progress_json. The leaderboard can also recover
// scores from level_attempt_history, so some genuine early joint leaders (for
// example a Daily #1 result present only in attempt history) never entered the
// permanent Diamond ledger. Reconcile those early dates once from BOTH sources.
// This is deliberately a write-path migration; normal account/profile/Basement
// reads remain side-effect free.
export async function reconcileLegacyCurrentDiamondLeadersIfNeeded(db, now = Date.now()) {
  try {
    const marker = await db.prepare(`SELECT value FROM daily_move_diamond_meta WHERE key = ? LIMIT 1`)
      .bind(LEGACY_CURRENT_REPAIR_KEY).first();
    if (marker) return false;

    const result = await db.prepare(`
      WITH progress_candidates AS (
        SELECT u.id AS user_id, j.key AS date_key,
          CAST(json_extract(j.value, '$.moves') AS INTEGER) AS moves
        FROM users u
        JOIN json_each(COALESCE(json_extract(u.progress_json, '$."boxxy-daily-completions-v1"'), '{}')) j
        LEFT JOIN user_feature_flags f ON f.user_id = u.id
          AND f.feature_key = 'hide_public_scores' AND f.enabled = 1
        LEFT JOIN daily_leaderboard_visibility v ON v.date_key = j.key
          AND v.player_kind = 'real' AND v.player_id = u.id
        WHERE j.key >= ? AND j.key < ?
          AND json_type(j.value, '$.moves') IN ('integer','real')
          AND CAST(json_extract(j.value, '$.moves') AS INTEGER) >= 0
          AND f.user_id IS NULL AND v.player_id IS NULL
      ),
      history_candidates AS (
        SELECT h.user_id, h.level_token AS date_key, MIN(h.moves) AS moves
        FROM level_attempt_history h
        LEFT JOIN user_feature_flags f ON f.user_id = h.user_id
          AND f.feature_key = 'hide_public_scores' AND f.enabled = 1
        LEFT JOIN daily_leaderboard_visibility v ON v.date_key = h.level_token
          AND v.player_kind = 'real' AND v.player_id = h.user_id
        WHERE h.pack_id = 'daily-boxxy'
          AND h.level_token >= ? AND h.level_token < ?
          AND h.completed = 1 AND h.seconds > 0 AND h.moves IS NOT NULL AND h.moves >= 0
          AND (h.assisted = 0 OR h.instant_move = 1)
          AND f.user_id IS NULL AND v.player_id IS NULL
        GROUP BY h.user_id, h.level_token
      ),
      combined AS (
        SELECT user_id, date_key, moves FROM progress_candidates
        UNION ALL
        SELECT user_id, date_key, moves FROM history_candidates
      ),
      per_user AS (
        SELECT user_id, date_key, MIN(moves) AS moves
        FROM combined GROUP BY user_id, date_key
      ),
      date_minimum AS (
        SELECT date_key, MIN(moves) AS moves
        FROM per_user GROUP BY date_key
      )
      SELECT p.user_id, p.date_key, p.moves
      FROM per_user p
      JOIN date_minimum d ON d.date_key = p.date_key AND d.moves = p.moves
      ORDER BY p.date_key ASC, p.user_id ASC
    `).bind(DAILY_LAUNCH_DATE, RELIABLE_DETAILED_HISTORY_DATE, DAILY_LAUNCH_DATE, RELIABLE_DETAILED_HISTORY_DATE).all();

    for (const row of result.results || []) {
      await recordDiamondAward(db, {
        userId:String(row.user_id || ''), dateKey:String(row.date_key || ''),
        moves:Math.max(0, Math.trunc(Number(row.moves) || 0)), seconds:null,
        awardedAt:now, runId:null, source:'legacy-current-repair-v567'
      });
    }
    await db.prepare(`INSERT OR REPLACE INTO daily_move_diamond_meta (key, value, updated_at)
      VALUES (?, ?, ?)`).bind(LEGACY_CURRENT_REPAIR_KEY, 'complete', now).run();
    return true;
  } catch (error) {
    if (missingDiamondSchema(error)) return false;
    throw error;
  }
}

export async function processSubmittedDailyDiamondRuns(db, userId, runIds, now = Date.now()) {
  await ensureDailyDiamondSchema(db);
  const ids = [...new Set((Array.isArray(runIds) ? runIds : []).map(value => String(value || '')).filter(Boolean))];
  if (!ids.length) return [];
  const placeholders = ids.map(() => '?').join(',');
  const result = await db.prepare(`SELECT h.id, h.user_id, u.username, h.level_token AS date_key,
      h.started_at, h.ended_at, h.seconds, h.moves, h.assisted, h.mouse_or_click_push, h.instant_move,
      h.daily_timezone_offset_minutes
    FROM level_attempt_history h
    JOIN users u ON u.id = h.user_id
    WHERE h.user_id = ? AND h.id IN (${placeholders}) AND h.pack_id = 'daily-boxxy' AND h.completed = 1`)
    .bind(String(userId || ''), ...ids).all();
  const detailedDates = new Set();
  const legacyRows = [];
  for (const row of result.results || []) {
    const date = validDateKey(row.date_key);
    if (!releasedDate(date, now) || !plausibleDetailedRun(row, now) || !moveRunQualifies(row)) continue;
    if (date >= RELIABLE_DETAILED_HISTORY_DATE) detailedDates.add(date);
    else legacyRows.push({...row, date_key:date});
  }
  for (const date of detailedDates) await rebuildDailyDiamondsForDateInternal(db, date, now);

  for (const row of legacyRows) {
    const visibility = await visibilityForDate(db, row.date_key);
    if ((visibility.get(String(userId)) || 'public') !== 'public') continue;
    const candidate = {
      userId:String(userId), username:String(row.username || ''), moves:Math.trunc(Number(row.moves)),
      tieSeconds:moveTieSeconds(row)
    };
    const competitor = await bestOtherRealMoveStanding(db, row.date_key, userId, now);
    // Time remains a leaderboard tiebreak only. A player who equals the lowest
    // move count still earns the Diamond, regardless of elapsed time.
    if (competitor && competitor.moves < candidate.moves) continue;
    await recordDiamondAward(db, {
      userId, dateKey:row.date_key, moves:candidate.moves, seconds:candidate.tieSeconds,
      awardedAt:Number(row.ended_at) || now, runId:String(row.id || ''), source:'live-historical'
    });
  }

  const marked = await db.prepare(`WITH selected AS MATERIALIZED (
      SELECT id, user_id, daily_diamond_awarded FROM level_attempt_history
      WHERE id IN (${placeholders})
    )
    SELECT id FROM selected WHERE user_id = ? AND daily_diamond_awarded = 1`)
    .bind(...ids, String(userId || '')).all();
  return (marked.results || []).map(row => String(row.id || '')).filter(Boolean);
}

export async function backfillDailyDiamondsIfNeeded(db, now = Date.now()) {
  await ensureDailyDiamondSchema(db);
  const marker = await db.prepare(`SELECT value FROM daily_move_diamond_meta WHERE key = ? LIMIT 1`)
    .bind(BACKFILL_KEY).first();
  if (marker) return false;
  await backfillDetailedHistory(db, now);
  await backfillCurrentLeaderboardLeaders(db, now);
  await db.prepare(`INSERT OR REPLACE INTO daily_move_diamond_meta (key, value, updated_at)
    VALUES (?, ?, ?)`).bind(BACKFILL_KEY, 'complete', now).run();
  return true;
}

function missingDiamondSchema(error) {
  const message = String(error?.message || error || '');
  return /no such table:\s*daily_move_diamonds/i.test(message)
    || /no such column:\s*daily_diamond_awarded/i.test(message);
}

// Read helpers must never create tables, alter attempt history or run historical
// reconstruction. A normal account/profile request is a read path. If the
// Diamond schema has not been initialised yet, the correct read value is zero.
export async function dailyDiamondCount(db, userId) {
  try {
    const row = await db.prepare(`SELECT COUNT(*) AS count FROM daily_move_diamonds WHERE user_id = ?`)
      .bind(String(userId || '')).first();
    return Math.max(0, Math.trunc(Number(row?.count) || 0));
  } catch (error) {
    if (missingDiamondSchema(error)) return 0;
    throw error;
  }
}

export async function dailyDiamondDates(db, userId) {
  try {
    const rows = await db.prepare(`SELECT date_key, awarded_at, winning_moves, winning_seconds, run_id, source
      FROM daily_move_diamonds WHERE user_id = ? ORDER BY date_key ASC`)
      .bind(String(userId || '')).all();
    return (rows.results || []).map(row => ({
      date:String(row.date_key || ''),
      awardedAt:Math.max(0, Number(row.awarded_at) || 0),
      moves:Math.max(0, Math.trunc(Number(row.winning_moves) || 0)),
      seconds:Number(row.winning_seconds) || 0,
      runId:String(row.run_id || ''), source:String(row.source || '')
    }));
  } catch (error) {
    if (missingDiamondSchema(error)) return [];
    throw error;
  }
}
