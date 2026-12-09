import json, urllib.request
def get(u):
    r = urllib.request.Request(u, headers={"User-Agent": "playoff-bestball/1.0"})
    with urllib.request.urlopen(r, timeout=30) as f:
        return json.load(f)
for u in ["https://gamma-api.polymarket.com/events?tag_slug=nfl&closed=false&limit=300",
          "https://gamma-api.polymarket.com/events?tag_id=450&closed=false&limit=300"]:
    try:
        d = get(u)
        games = [e for e in d if " vs" in e.get("title", "")]
        print("POLY ok", u, len(d), "events", len(games), "vs-events")
        for e in sorted(games, key=lambda e: e.get("endDate", ""))[-6:]:
            print("   ", e.get("title"), e.get("endDate"), [m.get("outcomePrices") for m in e.get("markets", [])][:1])
    except Exception as ex:
        print("POLY ERR", u, ex)
