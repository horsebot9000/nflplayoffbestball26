import json, urllib.request
def get(u):
    r = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0", "Accept": "application/json"})
    with urllib.request.urlopen(r, timeout=30) as f:
        return json.load(f)
for wk in (15, 16, 17, 18):
    try:
        d = get(f"https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?week={wk}&seasontype=2&dates=2026")
        evs = d.get("events", [])
        withodds = [e for e in evs if e["competitions"][0].get("odds")]
        print("ESPN wk", wk, len(evs), "events", len(withodds), "with odds")
        for e in withodds[:2]:
            o = e["competitions"][0]["odds"][0]
            print("  ", e["shortName"], {k: o.get(k) for k in ("details", "spread", "provider")}, json.dumps(o.get("moneyline", {}))[:200])
    except Exception as ex:
        print("ESPN wk", wk, "ERR", ex)
for u in ["https://gamma-api.polymarket.com/events?tag_slug=nfl&closed=false&limit=200",
          "https://gamma-api.polymarket.com/events?series_slug=nfl&closed=false&limit=200"]:
    try:
        d = get(u)
        print("POLY", u, len(d))
        for e in d[:200]:
            t = e.get("title", "")
            if " vs" in t or "@" in t:
                print("  ", t, e.get("endDate") or e.get("startDate"), len(e.get("markets", [])))
    except Exception as ex:
        print("POLY ERR", u, ex)
