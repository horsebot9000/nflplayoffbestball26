# NFL playoff best ball research page

Live site: https://horsebot9000.github.io/nflplayoffbestball26/

The page pulls Kalshi's public market data (make playoffs, seeds 1-7, conference winner,
Super Bowl winner) and reruns a 20,000-bracket playoff sim.

## Where the odds come from
1. **Straight from Kalshi** when your browser is allowed to call Kalshi's API. This is real time.
2. **`odds.json`**, rebuilt by the GitHub Actions workflow every ~10 minutes. For a fresh pull on
   demand, go to Actions > "Refresh Kalshi odds and publish site" > Run workflow (about a minute).
3. The Dec 8 snapshot built into the page, if both fail.

The page rechecks every 5 minutes and has a "Refresh live odds" button.

## Run it locally
`python3 serve.py`, then open http://localhost:8765 (serve.py builds `odds.json` live, cached 60s).
`python3 serve.py --once` prints the current odds.
