#!/usr/bin/env python3
"""Build schedule.json (regular season results + remaining games with betting lines) from nflverse.

Source: https://github.com/nflverse/nfldata (data/games.csv), public, no key.
Usage: python3 scripts/build_schedule.py [season] > schedule.json   (stdlib only)
Each game: [week, date, away, home, away_score|null, home_score|null, spread_line|null, home_moneyline|null, neutral(0/1), div(0/1)]
spread_line is home-team points favored (nflverse convention: positive = home favored).
"""
import csv, io, json, sys, urllib.request
from datetime import datetime, timezone

URL = "https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv"
ALIAS = {"JAX": "JAC", "LA": "LAR", "WSH": "WAS", "LVR": "LV"}


def num(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return None


def main():
    now = datetime.now()
    season = sys.argv[1] if len(sys.argv) > 1 else str(now.year if now.month >= 8 else now.year - 1)
    req = urllib.request.Request(URL, headers={"User-Agent": "playoff-bestball/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        rows = list(csv.DictReader(io.TextIOWrapper(r, encoding="utf-8")))
    games = []
    for g in rows:
        if g["season"] != season or g["game_type"] != "REG":
            continue
        a, h = ALIAS.get(g["away_team"], g["away_team"]), ALIAS.get(g["home_team"], g["home_team"])
        played = g["result"] != ""
        sc = lambda k: int(float(g[k])) if played and g[k] else None
        games.append([int(g["week"]), g["gameday"], a, h, sc("away_score"), sc("home_score"),
                      num(g["spread_line"]), num(g["home_moneyline"]), 1 if g["location"] == "Neutral" else 0,
                      1 if g["div_game"] == "1" else 0])
    games.sort(key=lambda x: (x[0], x[1]))
    json.dump({"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "season": season,
               "source": "nflverse games", "games": games}, sys.stdout, separators=(",", ":"))


if __name__ == "__main__":
    main()
