# Analytics (admin dashboard)

Status: Phase 1 of `docs/analytics-plan.md` is implemented. It reads existing tables only (`GameResult`, `User`, `AuthIdentity`, `Puzzle`, `DailyPuzzle`). There is no tracking, no new table and no migration yet.

Open `/admin/analytics` as an admin. Tabs: Overview, Gameplay, Users, Puzzles. Period (today, 7, 30, 90 days) and "Include demo accounts" live in the URL, so a view can be bookmarked.

API (admin only, 401/403 otherwise): `GET /api/admin/analytics/{overview|gameplay|users|puzzles}?days=1|7|30|90&includeDemo=true|false`.

## Definitions
- **Day boundary:** UTC.
- **Demo accounts:** users whose id starts with `crowd-` (see `modules/crowd`). Excluded unless `includeDemo=true`.
- **Game:** one finished `GameResult` row (won or gave up). Abandoned games are not stored, so they are not counted.
- **Win rate:** won / finished games.
- **Active player:** distinct `userId`, or `sessionId` for anonymous players, with a finished game.
- **Returning player:** active player with finished games on 2+ different UTC days in the period.
- **DAU / WAU / MAU:** distinct active players on the day / trailing 7 days / trailing 30 days.
- **Stickiness:** average DAU over the period divided by MAU on the last day.
- **Streak:** consecutive UTC days with a finished game, ending today or yesterday.
- **Puzzle verdict:** "too easy" is over 90% solved with a median under 2 minutes. "Too hard" is under 20% solved. Cases with fewer than 10 plays are "not enough plays".
- **Mode:** Daily vs Archive. Dossier cases are stored as Archive.

## Not yet available (needs later phases)
Traffic, referrers, countries, devices, funnels, retention cohorts, SEO and crawler data, web vitals and system health. These need the tracking work in phases 2 to 5 of the plan. Easy/hard play difficulty is a client-side setting and is not stored, so it cannot be split yet.
