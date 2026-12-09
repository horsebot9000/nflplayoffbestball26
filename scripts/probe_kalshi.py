import json, sys
sys.path.insert(0, ".")
import serve
d = serve.get("series", {"category": "Sports"})
ss = [s for s in d.get("series", []) if "NFL" in (s.get("ticker", "") + s.get("title", "")).upper()]
print("SERIES", len(ss))
for s in ss:
    try:
        n = len(serve.markets(s["ticker"], status="open"))
    except Exception as e:
        n = f"err {e}"
    if n:
        print("S", s["ticker"], "|", s.get("title"), "|", n)
