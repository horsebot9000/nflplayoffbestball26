# DraftKings Playoff Bestball Research Station

Live site: https://horsebot9000.github.io/nflplayoffbestball26/

The page pulls Kalshi's public market data (make playoffs, seeds 1-7, conference winner,
Super Bowl winner) and reruns a 20,000-bracket playoff sim.

Draft companion: https://horsebot9000.github.io/nflplayoffbestball26/draft.html. Keep it in a window next to
the DraftKings draft room and click each player as they go (or type a name and press Enter). It never
connects to DraftKings. Picks save in the browser, so a refresh mid-draft is safe. The model code both
pages share lives in `core.js`.

Mock drafts: the Mock Draft button in the companion fills the other seats with bots (`mock.js`). Set each seat's drafter
type or use the field sharpness slider. Bots are tuned on the spot so a default field lands on the current ADP plus its recent
trend (`data/adp_history.json`). A mock never touches your real draft or portfolio, and pasting a DraftKings board leaves it.
The mock is the companion page itself running on its own draft, so every companion feature must work in both. The top right page
buttons come from `siteNav` in `core.js` on every page.

## Where the odds come from
Kalshi refuses API calls made from a web page, so the page can't call Kalshi itself. In order:
1. **Live relay (on demand):** a Google Apps Script web app (`apps-script/Code.gs`) that fetches Kalshi
   server side each time you hit "Refresh live odds" (cached 20 seconds). Setup below.
2. **`odds.json`**, rebuilt by the GitHub Actions workflow every 2 hours, and every 15 minutes during NFL game windows (Sat and Sun afternoons, Sat, Sun, Mon and Thu nights, Christmas). GitHub can run these late. For a fresh pull,
   go to Actions > "Refresh Kalshi odds and publish site" > Run workflow (about a minute).
   If Kalshi rate-limits the workflow it waits and retries; if it still fails, the last good odds
   (`data/odds.json`) stay up and the run is marked failed.
3. Nothing. There is no saved snapshot: if both fail, the odds columns stay blank.

The page rechecks every 5 minutes.

## Old data
- Odds over 30 minutes old get a yellow bar with their age. Odds over 6 hours old are not used.
- Injuries, player stats and schedule show a warning after 12 hours, or when final scores or a week of stats are missing.
- ADP shows its date (`ADP_DATE` in `core.js`, change it with every ADP update) and a warning after 2 days.
  An open tab asks for a reload when newer ADP is on the site. An uploaded ADP file is dropped once the built-in list is newer.

## Set up the live relay (5 minutes, free)
1. Go to https://script.google.com > New project. Replace the code with `apps-script/Code.gs`. Save.
2. Pick `test` in the function menu and Run it. Approve the permission prompt (it only needs to fetch URLs).
   The log should show 32 teams.
3. Deploy > New deployment > type **Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy.
4. Copy the Web app URL (ends in `/exec`) and paste it into `RELAY_URL` in `core.js`.
   To try it first without editing, open the site with `?relay=<that URL>`. It applies to that page load only.

If you later edit Code.gs, use Deploy > Manage deployments > edit > New version so the same URL picks it up.

## Season sim
`scripts/build_schedule.py` pulls the nflverse schedule into `schedule.json`. The page plays out every
remaining regular-season game (Kalshi game market if listed, else the sportsbook spread, else a power
rating fit to those lines), applies tiebreakers (record, head-to-head, division, conference), seeds 1-7,
and calibrates to Kalshi's make-playoff, seed and seed over/under markets. Click a team for its card.

## Player data
`scripts/build_players.py` pulls nflverse (nflfastR) weekly rosters and player stats into `players.json`:
current team and injury/roster status (overrides the team column in DK's ADP file), game logs, and
DK points. The workflow rebuilds it on every run. Click a player's name on the page for the card.

## Run it locally
`python3 scripts/build_players.py > players.json` once, then `python3 serve.py` and open http://localhost:8765 (serve.py builds `odds.json` live, cached 60s).
`python3 serve.py --once` prints the current odds.
