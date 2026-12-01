/* BOXXY v564 — Lantana: public profiles include permanent Daily Fewest Moves diamonds. */
/* BOXXY v428: public profiles include permanent Daily fastest-time gold medals. */
import { json, requireDatabase } from "../_lib/auth.js";
import { loadDailyMonth } from "../_lib/daily-practice-catalog.js";
import { dailyGoldMedalCount } from "../_lib/daily-gold-medals.js";
import { dailyDiamondCount } from "../_lib/daily-move-diamonds.js";
import { reconcileSpecialMedals, specialAwardsForUser } from "../_lib/special-medals.js";
import {
  avatarFromProgress,
  cleanPublicAvatarStyle,
  ensurePublicProfileSchema,
  ensureSyntheticAvatarColumn,
  publicStatsFromProgress,
  readPublicBio,
  readPublicLocation
} from "../_lib/public-profile.js";

function cleanUsername(value) {
  return String(value || "").trim().slice(0, 20);
}

async function dailySolutionPushCounts(env, requestUrl, dateKeys) {
  const months = [...new Set(dateKeys.filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date))
    .map(date => date.slice(0, 7)))];
  const groups = await Promise.all(months.map(month => loadDailyMonth(env, requestUrl, month)));
  const counts = new Map();
  groups.forEach(entries => (entries || []).forEach(puzzle => {
    counts.set(puzzle.date, (puzzle.solution.match(/[LRUD]/g) || []).length);
  }));
  return counts;
}

function currentSyntheticStreak(dateKeys) {
  const dates = [...new Set(dateKeys.filter(value => /^\d{4}-\d{2}-\d{2}$/.test(value)))].sort();
  if (!dates.length) return 0;
  let streak = 1;
  for (let index = dates.length - 1; index > 0; index--) {
    const current = Date.parse(`${dates[index]}T00:00:00Z`);
    const previous = Date.parse(`${dates[index - 1]}T00:00:00Z`);
    if (current - previous !== 86400000) break;
    streak++;
  }
  return streak;
}

export async function onRequestGet(context) {
  try {
    const db = requireDatabase(context.env);
    await ensurePublicProfileSchema(db);
    const username = cleanUsername(new URL(context.request.url).searchParams.get("username"));
    if (!username) return json({ ok:false, error:"Player is required." }, 400);

    const real = await db.prepare(`
      SELECT id, username, progress_json
      FROM users
      WHERE lower(username) = lower(?)
      LIMIT 1
    `).bind(username).first();

    if (real) {
      await reconcileSpecialMedals(db, real.id, real.progress_json);
      // Keep the two permanent Daily award-ledger backfills sequential; both
      // may perform first-run schema/history work against the same D1 tables.
      const dailyGoldMedals = await dailyGoldMedalCount(db, real.id);
      const dailyDiamonds = await dailyDiamondCount(db, real.id);
      const [bio, location, specialAwards] = await Promise.all([
        readPublicBio(db, real.id),
        readPublicLocation(db, real.id),
        specialAwardsForUser(db, real.id)
      ]);
      return json({
        ok:true,
        profile:{
          username:String(real.username),
          bio,
          location,
          dailyGoldMedals,
          dailyDiamonds,
          ...specialAwards,
          avatar:avatarFromProgress(real.progress_json),
          ...publicStatsFromProgress(real.progress_json)
        }
      });
    }

    // Synthetic players are public leaderboard fixtures, not real accounts.
    // Their profile figures are derived from their generated Daily records rather
    // than inventing a second set of counters that could drift from the scores.
    try {
      await ensureSyntheticAvatarColumn(db);
      const synthetic = await db.prepare(`
        SELECT id, username, avatar_json
        FROM synthetic_users
        WHERE username_norm = lower(?)
        LIMIT 1
      `).bind(username).first();
      if (synthetic) {
        const scores = await db.prepare(`
          SELECT date_key, moves FROM synthetic_daily_scores
          WHERE user_id = ? ORDER BY date_key ASC
        `).bind(synthetic.id).all();
        const rows = scores.results || [];
        const dailyCompleted = rows.length;
        const totalMoves = rows.reduce((sum, row) => sum + Math.max(0, Math.trunc(Number(row.moves) || 0)), 0);
        const pushCounts = await dailySolutionPushCounts(context.env, context.request.url,
          rows.map(row => String(row.date_key || "")));
        const totalPushes = rows.reduce((sum, row) => sum + (pushCounts.get(String(row.date_key || "")) || 0), 0);
        const dailyStreak = currentSyntheticStreak(rows.map(row => String(row.date_key || "")));
        return json({
          ok:true,
          profile:{
            username:String(synthetic.username),
            bio:"",
            location:{ countryCode:"", regionCode:"" },
            avatar:cleanPublicAvatarStyle(synthetic.avatar_json, { allowEmpty:true }),
            levelsCompleted:0,
            dailyCompleted,
            trophies:0,
            completedPackIds:[],
            completedDailyMonths:[],
            totalMoves,
            totalPushes,
            dailyStreak,
            dailyGoldMedals:0,
            dailyDiamonds:0,
            specialMedals:[],
            adminMedals:[],
          }
        });
      }
    } catch (error) {
      if (!String(error?.message || error).toLowerCase().includes("no such table")) throw error;
    }

    return json({ ok:false, error:"Player profile not found." }, 404);
  } catch (error) {
    console.error("BOXXY public profile error", error);
    return json({ ok:false, error:"Player profile unavailable." }, 500);
  }
}

export async function onRequest(context) {
  if (context.request.method !== "GET") return json({ ok:false, error:"Method not allowed." }, 405);
  return onRequestGet(context);
}
