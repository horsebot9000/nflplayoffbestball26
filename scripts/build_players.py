#!/usr/bin/env python3
"""Build players.json for the research page from nflverse data (nflfastR's data releases).

Sources (public, no key): https://github.com/nflverse/nflverse-data/releases
  weekly_rosters/roster_weekly_<season>.csv   current team + status (latest week per player)
  stats_player/stats_player_week_<season>.csv game logs (regular season + playoffs)
  injuries/injuries_<season>.csv              weekly injury report: game status + practice status
Injury notes and current status also come from ESPN's public NFL injuries feed when it answers.
Writes { updated, season, last_week, players: { gsis_id: {...} } } for QB/RB/WR/TE.
Usage: python3 scripts/build_players.py [season] > players.json   (stdlib only)
"""
import csv, io, json, sys, urllib.request
from datetime import datetime, timezone

BASE = "https://github.com/nflverse/nflverse-data/releases/download"
POS = {"QB", "RB", "WR", "TE", "FB"}
ALIAS = {"JAX": "JAC", "LA": "LAR", "WSH": "WAS", "LVR": "LV"}   # page's team codes


def rows(path):
    req = urllib.request.Request(f"{BASE}/{path}", headers={"User-Agent": "playoff-bestball/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return list(csv.DictReader(io.TextIOWrapper(r, encoding="utf-8")))


def f(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return 0.0


def team(c):
    c = (c or "").upper()
    return ALIAS.get(c, c)


GAME_STATUS = {"questionable": "Q", "doubtful": "D", "out": "O"}


def nkey(n):
    w = (n or "").lower().replace(".", "").replace("'", "").replace("\u2019", "").replace("-", " ").split()
    return " ".join(x for x in w if x not in ("jr", "sr", "ii", "iii", "iv", "v"))


def add_injuries(out, season):
    """inj = {s: Q/D/O/IR/PUP/SUS, what, prac, wk, note, date, ret}. Latest report week only."""
    try:
        rep = rows(f"injuries/injuries_{season}.csv")
        last = {}  # each team's latest report week (teams file on different days)
        for r in rep:
            if r["week"] and r["game_type"] == r["season_type"]:
                last[r["team"]] = max(last.get(r["team"], 0), int(r["week"]))
        wk = max(last.values(), default=0)
        n = 0
        for r in rep:
            if int(r["week"] or 0) != last.get(r["team"]) or r["gsis_id"] not in out:
                continue
            st = GAME_STATUS.get((r["report_status"] or "").lower(), "")
            prac = (r["practice_status"] or "").replace(" in Practice", "").replace(" In Practice", "")
            what = r["report_primary_injury"] or r["practice_primary_injury"] or ""
            if not (st or prac):
                continue
            out[r["gsis_id"]]["inj"] = {"s": st, "what": what, "prac": prac, "wk": int(r["week"])}
            n += 1
        print(f"nflverse injuries: week {wk}, {n} players", file=sys.stderr)
    except Exception as e:  # report still builds without injuries
        print(f"nflverse injuries failed: {e}", file=sys.stderr)
    try:
        req = urllib.request.Request("https://site.api.espn.com/apis/site/v2/sports/football/nfl/injuries",
                                     headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            d = json.load(r)
        idx = {}
        for pid, p in out.items():
            idx.setdefault(nkey(p["n"]), []).append(pid)
        n = 0
        for tm in d.get("injuries", []):
            for i in tm.get("injuries", []):
                a = i.get("athlete") or {}
                ids = idx.get(nkey(a.get("displayName")), [])
                if len(ids) > 1:
                    ab = team(((a.get("team") or {}).get("abbreviation")) or "")
                    ids = [x for x in ids if out[x]["team"] == ab or out[x]["last_team"] == ab] or ids[:1]
                if not ids:
                    continue
                p = out[ids[0]]
                inj = p.setdefault("inj", {"s": "", "what": "", "prac": "", "wk": 0})
                det = i.get("details") or {}
                st = (i.get("status") or "").lower()
                fs = ((det.get("fantasyStatus") or {}).get("abbreviation") or "").upper()
                code = GAME_STATUS.get(st) or ("IR" if "reserve" in st or fs == "IR" else "SUS" if "suspen" in st else "PUP" if "pup" in st or "physically" in st else "")
                if code and not inj["s"]:
                    inj["s"] = code
                if not inj["what"]:
                    inj["what"] = " ".join(x for x in (det.get("side") if det.get("side") not in (None, "Not Specified") else "", det.get("type")) if x)
                inj["note"] = i.get("longComment") or i.get("shortComment") or ""
                inj["date"] = (i.get("date") or "")[:10]
                if det.get("returnDate"):
                    inj["ret"] = det["returnDate"][:10]
                n += 1
        print(f"ESPN injuries: {n} matched", file=sys.stderr)
    except Exception as e:
        print(f"ESPN injuries failed: {e}", file=sys.stderr)


def main():
    season = sys.argv[1] if len(sys.argv) > 1 else str(datetime.now().year if datetime.now().month >= 8 else datetime.now().year - 1)
    out = {}
    latest = {}
    for r in rows(f"weekly_rosters/roster_weekly_{season}.csv"):
        if r["position"] not in POS or not r["gsis_id"]:
            continue
        wk = (1 if r["game_type"] != "REG" else 0, int(r["week"] or 0))
        if r["gsis_id"] not in latest or wk >= latest[r["gsis_id"]][0]:
            latest[r["gsis_id"]] = (wk, r)
    for pid, (wk, r) in latest.items():
        st = r["status"] or ""                    # ACT, RES (IR etc.), INA, DEV (practice squad), CUT
        cut = st == "CUT" or (r.get("status_description_abbr") or "").startswith("W")
        out[pid] = {"n": r["full_name"], "pos": r["position"], "team": "FA" if cut else team(r["team"]),
                    "last_team": team(r["team"]), "status": "CUT" if cut else st, "wk": wk[1],
                    "hs": r["headshot_url"], "logs": []}
    last_week = 0
    # log columns: wk, type, opp, cmp, att, pyd, ptd, int, car, ryd, rtd, tgt, rec, rcyd, rctd, fl, two (2-pt conversions)
    for s in rows(f"stats_player/stats_player_week_{season}.csv"):
        pid = s["player_id"]
        if s["position"] not in POS and pid not in out:
            continue
        p = out.setdefault(pid, {"n": s["player_display_name"], "pos": s["position"], "team": team(s["team"]),
                                 "last_team": team(s["team"]), "status": "", "wk": 0, "hs": s["headshot_url"], "logs": []})
        w = int(s["week"]); last_week = max(last_week, w)
        p["logs"].append([w, "P" if s["season_type"] == "POST" else "R", team(s["opponent_team"]),
                          int(f(s["completions"])), int(f(s["attempts"])), int(f(s["passing_yards"])), int(f(s["passing_tds"])),
                          int(f(s["passing_interceptions"])), int(f(s["carries"])), int(f(s["rushing_yards"])), int(f(s["rushing_tds"])),
                          int(f(s["targets"])), int(f(s["receptions"])), int(f(s["receiving_yards"])), int(f(s["receiving_tds"])),
                          int(f(s["rushing_fumbles_lost"]) + f(s["receiving_fumbles_lost"]) + f(s["sack_fumbles_lost"])),
                          int(f(s["passing_2pt_conversions"]) + f(s["rushing_2pt_conversions"]) + f(s["receiving_2pt_conversions"]))])
    for p in out.values():
        p["logs"].sort(key=lambda l: (l[1] == "P", l[0]))
    # drop practice-squad/depth players who never recorded a stat and aren't active
    out = {k: v for k, v in out.items() if v["logs"] or v["status"] in ("ACT", "RES", "INA")}
    add_injuries(out, season)
    json.dump({"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "season": season,
               "last_week": last_week, "source": "nflverse (nflfastR) weekly rosters + player stats",
               "players": out}, sys.stdout, separators=(",", ":"))


if __name__ == "__main__":
    main()
