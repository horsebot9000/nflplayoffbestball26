#!/usr/bin/env python3
"""Local live-odds server for the playoff best ball research page.

Run:  python3 serve.py        then open  http://localhost:8765
Needs only Python 3.8+ (no installs). It serves this folder and adds:
  /odds.json        normalized live Kalshi NFL odds (make playoffs, seeds 1-7,
                    win conference, win Super Bowl) for every team, cached 60s
  /kalshi/<path>    raw pass-through to Kalshi's public read-only API
Kalshi's market-data endpoints are public and need no account or key.
"""
import json, os, random, sys, time, urllib.error, urllib.request, urllib.parse
from datetime import datetime, timezone
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

API = os.environ.get("KALSHI_API", "https://api.elections.kalshi.com/trade-api/v2")
PORT = int(os.environ.get("PORT", "8765"))
CACHE_S = 60
SERIES = {"make": "KXNFLPLAYOFF", "sb": "KXSB", "afc": "KXNFLAFCCHAMP",
          "nfc": "KXNFLNFCCHAMP", "seed": "KXNFLSEED", "rq": "KXNFLROUNDQUAL"}
ALIAS = {"JAX": "JAC", "LA": "LAR", "WSH": "WAS", "LVR": "LV"}
_cache = {"t": 0, "body": None}
ONCE = "--once" in sys.argv
GAP_S = 0.5                      # minimum time between Kalshi calls
RETRIES = 6 if ONCE else 2       # the scheduled job can wait out a rate limit; a page load can't
MAX_WAIT_S = 60 if ONCE else 5
_last = {"t": 0}


def get(path, params):
    url = f"{API}/{path}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"Accept": "application/json",
                                               "User-Agent": "playoff-bestball-local/1.0"})
    for attempt in range(RETRIES + 1):
        time.sleep(max(0, _last["t"] + GAP_S - time.monotonic()))
        _last["t"] = time.monotonic()
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if attempt == RETRIES or (e.code != 429 and e.code < 500):
                raise
            asked = e.headers.get("Retry-After") or ""
            wait = max(int(asked) if asked.isdigit() else 0, 5 * 2 ** attempt)
            wait = min(wait, MAX_WAIT_S) + random.random()
            print(f"Kalshi HTTP {e.code} on {params.get('series_ticker', path)}, retrying in {wait:.0f}s", file=sys.stderr)
            time.sleep(wait)


def markets(series, **extra):
    out, cursor = [], None
    for _ in range(20):
        p = {"series_ticker": series, "limit": 1000, **extra}
        if cursor:
            p["cursor"] = cursor
        d = get("markets", p)
        out += d.get("markets", [])
        cursor = d.get("cursor")
        if not cursor:
            break
    return out


def num(m, k):
    v = m.get(k + "_dollars", m.get(k))
    try:
        v = float(v)
    except (TypeError, ValueError):
        return None
    return v / 100 if k + "_dollars" not in m and v > 1 else v


def price(m):
    """Fair probability for one binary market: settled result, else bid/ask mid."""
    res = (m.get("result") or "").lower()
    if res in ("yes", "no"):
        return 1.0 if res == "yes" else 0.0
    bid, ask, last = num(m, "yes_bid"), num(m, "yes_ask"), num(m, "last_price")
    if bid and ask:
        return (bid + ask) / 2
    if ask:
        return ask / 3          # no bids: market floor, treat as a long shot
    return last or 0.0


def season_of(t):
    parts = t.split("-")
    return parts[1][:2] if len(parts) > 1 else ""


def build():
    raw = {k: markets(s) for k, s in SERIES.items()}
    seasons = sorted({season_of(m["ticker"]) for m in raw["make"] + raw["sb"]})
    season = os.environ.get("SEASON") or (seasons[-1] if seasons else "")
    teams = {}

    def team(m):
        c = m["ticker"].rsplit("-", 1)[-1].upper()
        c = ALIAS.get(c, c)
        return teams.setdefault(c, {"make": None, "sb": None, "conf": None,
                                    "seed": [None] * 7, "name": m.get("yes_sub_title", c)})

    for key in ("make", "sb", "afc", "nfc"):
        for m in raw[key]:
            if season_of(m["ticker"]) != season:
                continue
            t = team(m)
            t["conf" if key in ("afc", "nfc") else key] = price(m)
            if key in ("afc", "nfc"):
                t["cname"] = key.upper()
    for m in raw["rq"]:                      # KXNFLROUNDQUAL-27DIV-SF / -27CONF-SF: reach divisional / conference title game
        tag = (m.get("event_ticker", "").split("-") + [""])[1]
        if season_of(m["ticker"]) != season or not tag:
            continue
        key = "div" if tag.endswith("DIV") else "cg" if tag.endswith("CONF") else None
        if key:
            team(m)[key] = price(m)
    for m in raw["seed"]:
        ev = m.get("event_ticker", "")           # e.g. KXNFLSEED-27AFC1
        tag = ev.split("-")[-1] if "-" in ev else ""
        if season_of(m["ticker"]) != season or len(tag) < 6:
            continue
        try:
            k = int(tag[5:]) - 1
        except ValueError:
            continue
        if 0 <= k < 7:
            t = team(m)
            t["seed"][k] = price(m)
            t["cname"] = tag[2:5]
    # weekly game winner markets (open ones) and seed over/under props, kept raw for the page's season sim
    games = [{"ticker": m["ticker"], "event": m.get("event_ticker", ""), "team": ALIAS.get(m["ticker"].rsplit("-", 1)[-1].upper(), m["ticker"].rsplit("-", 1)[-1].upper()),
              "p": price(m), "close": m.get("expected_expiration_time") or m.get("close_time"), "title": m.get("title", "")}
             for m in markets("KXNFLGAME", status="open")]
    seedou = [{"ticker": m["ticker"], "event": m.get("event_ticker", ""), "p": price(m), "title": m.get("title", ""),
               "sub": m.get("yes_sub_title", ""), "strike": m.get("floor_strike", m.get("cap_strike"))}
              for m in markets("KXNFLSEEDOU", status="open")]
    raw["games"], raw["seedou"] = games, seedou
    return {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "season": season,
            "source": "Kalshi public market data (bid/ask mid)", "teams": teams, "games": games, "seedou": seedou,
            "counts": {k: len(v) for k, v in raw.items()}}


class H(SimpleHTTPRequestHandler):
    def _json(self, code, body):
        b = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        path = urllib.parse.urlparse(self.path)
        if path.path == "/odds.json":
            try:
                if time.time() - _cache["t"] > CACHE_S or _cache["body"] is None:
                    _cache["body"], _cache["t"] = build(), time.time()
                return self._json(200, _cache["body"])
            except Exception as e:  # show the real error in the page
                return self._json(502, {"error": f"{type(e).__name__}: {e}"})
        if path.path.startswith("/kalshi/"):
            try:
                q = dict(urllib.parse.parse_qsl(path.query))
                return self._json(200, get(path.path[len("/kalshi/"):], q))
            except Exception as e:
                return self._json(502, {"error": f"{type(e).__name__}: {e}"})
        return super().do_GET()


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    if ONCE:          # print the odds and exit, for a quick check
        print(json.dumps(build(), indent=1))
        sys.exit()
    print(f"Serving on http://localhost:{PORT}  (Ctrl+C to stop)")
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
