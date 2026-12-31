#!/usr/bin/env python3
"""Build players.json for the research page from nflverse data (nflfastR's data releases).

Sources (public, no key): https://github.com/nflverse/nflverse-data/releases
  weekly_rosters/roster_weekly_<season>.csv   current team + status (latest week per player)
  stats_player/stats_player_week_<season>.csv game logs (regular season + playoffs)
  injuries/injuries_<season>.csv              weekly injury report: game status + practice status
  ffverse/ffopportunity ep_weekly_<season>.csv expected yards, catches, TDs, INTs and 2-pt conversions per game
Injury notes and current status also come from ESPN's public NFL injuries feed when it answers.
Writes { updated, season, last_week, players: { gsis_id: {...} } } for QB/RB/WR/TE.
Usage: python3 scripts/build_players.py [season] > players.json   (stdlib only)
"""
import csv, io, json, sys, urllib.request
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

BASE = "https://github.com/nflverse/nflverse-data/releases/download"
EP_BASE = "https://github.com/ffverse/ffopportunity/releases/download"
# DK points for each expected stat (keep in step with SCORING in core.js). Yardage bonuses and fumbles have no expected value here.
EP_PTS = {"pass_yards_gained_exp": .04, "pass_touchdown_exp": 4, "pass_interception_exp": -1, "pass_two_point_conv_exp": 2,
          "rush_yards_gained_exp": .1, "rush_touchdown_exp": 6, "rush_two_point_conv_exp": 2,
          "receptions_exp": 1, "rec_yards_gained_exp": .1, "rec_touchdown_exp": 6, "rec_two_point_conv_exp": 2}
POS = {"QB", "RB", "WR", "TE", "FB"}
ALIAS = {"JAX": "JAC", "LA": "LAR", "WSH": "WAS", "LVR": "LV"}   # page's team codes


def rows(path, base=BASE):
    req = urllib.request.Request(f"{base}/{path}", headers={"User-Agent": "playoff-bestball/1.0"})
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


def last_played(season):
    """{team: (week, kickoff)} of each team's latest finished game, to tell this week's injury status from last week's."""
    req = urllib.request.Request("https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv", headers={"User-Agent": "playoff-bestball/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        games = list(csv.DictReader(io.TextIOWrapper(r, encoding="utf-8")))
    out = {}
    for g in games:
        if g["season"] != season or g["result"] == "":
            continue
        ko = datetime.fromisoformat(f"{g['gameday']}T{g['gametime'] or '13:00'}").replace(tzinfo=ZoneInfo("America/New_York"))
        for t in (team(g["away_team"]), team(g["home_team"])):
            out[t] = max(out.get(t, (0, ko)), (int(g["week"]), ko))
    return out


def add_injuries(out, season):
    """inj = {s: Q/D/O/IR/PUP/SUS, what, prac, wk, note, date, ret, old}. old = status set before the team's last game.
    Returns when the current-status feed last answered; if it is down, the previous build's injuries carry over with their own time."""
    played = last_played(season)
    updated = None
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
            if int(r["week"]) <= played.get(team(r["team"]), (0,))[0]:
                continue   # that game is over, so its status is history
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
                ko = played.get(p["last_team"], (0, None))[1]
                before = bool(ko and i.get("date") and datetime.fromisoformat(i["date"].replace("Z", "+00:00")) < ko)
                if code and not (before and inj["s"]):   # current status beats the weekly report, unless it predates the last game
                    inj["s"] = code
                if not inj["what"]:
                    inj["what"] = " ".join(x for x in (det.get("side") if det.get("side") not in (None, "Not Specified") else "", det.get("type")) if x)
                inj["note"] = i.get("longComment") or i.get("shortComment") or ""
                inj["date"] = (i.get("date") or "")[:10]
                if det.get("returnDate"):
                    inj["ret"] = det["returnDate"][:10]
                if before and not inj["wk"] and inj["s"] in ("Q", "D", "O"):
                    inj["old"] = 1
                n += 1
        if not n:
            raise ValueError("no injuries in the feed")
        updated = datetime.now(timezone.utc).isoformat(timespec="seconds")
        print(f"ESPN injuries: {n} matched", file=sys.stderr)
    except Exception as e:
        print(f"ESPN injuries failed: {e}", file=sys.stderr)
        try:
            with open("data/players.json") as fh:
                prev = json.load(fh)
            if prev["season"] == season and prev.get("inj_updated"):
                updated = prev["inj_updated"]
                for pid, x in prev["players"].items():
                    if x.get("inj") and pid in out:
                        now = out[pid].get("inj") or {}
                        out[pid]["inj"] = {**x["inj"], **{k: v for k, v in now.items() if v}}
        except Exception as e2:
            print(f"No earlier injuries to carry over: {e2}", file=sys.stderr)
    return updated


def add_expected(out, season):
    """Append expected DK points to every game log, last column. 0 = the game is in the data but he had no chances;
    None = no expected data for that game yet. If the feed is down, finished games keep the previous build's values."""
    exp, games = {}, set()
    try:
        for r in rows(f"latest-data/ep_weekly_{season}.csv", EP_BASE):
            w = int(f(r["week"]))
            games.add((team(r["posteam"]), w))
            k = (r["player_id"], w)
            exp[k] = exp.get(k, 0) + sum(f(r[c]) * v for c, v in EP_PTS.items())
        if not exp:
            raise ValueError("no rows")
        print(f"expected points: through week {max(w for _, w in games)}, {len(exp)} player games", file=sys.stderr)
    except Exception as e:
        print(f"expected points failed: {e}", file=sys.stderr)
        exp, games = {}, set()
        try:
            with open("data/players.json") as fh:
                prev = json.load(fh)
            if prev["season"] == season:
                exp = {(pid, l[0]): l[17] for pid, x in prev["players"].items() for l in x["logs"] if len(l) > 17 and l[17] is not None}
        except Exception as e2:
            print(f"No earlier expected points to carry over: {e2}", file=sys.stderr)
    for pid, p in out.items():
        for l in p["logs"]:
            v = exp.get((pid, l[0]))
            # l[2] is the opponent: both teams of a finished game are in the data
            l.append((round(v, 1) or 0) if v is not None else 0 if (l[2], l[0]) in games else None)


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
    # log columns: wk, type, opp, cmp, att, pyd, ptd, int, car, ryd, rtd, tgt, rec, rcyd, rctd, fl, two (2-pt conversions), xfp (expected DK points)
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
    newest = {}
    for v in out.values():
        newest[v["last_team"]] = max(newest.get(v["last_team"], 0), v["wk"])
    for v in out.values():     # dropped from his team's roster without a cut listed
        if v["wk"] and v["wk"] < newest[v["last_team"]] and v["status"] != "CUT":
            v["off"] = v["wk"] + 1
    add_expected(out, season)
    inj_updated = add_injuries(out, season)
    json.dump({"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "inj_updated": inj_updated, "season": season,
               "last_week": last_week, "source": "nflverse (nflfastR) weekly rosters + player stats",
               "players": out}, sys.stdout, separators=(",", ":"))


if __name__ == "__main__":
    main()
