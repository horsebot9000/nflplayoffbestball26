import sys, time
sys.path.insert(0, ".")
import serve
for s in ["KXNFLROUNDQUAL", "KXNFLSTAGEOFELIM", "KXNFLSBOUTCOME", "KXNFL1SEED", "KXNFLPLAYOFFHOST", "KXNFLAFCEAST", "KXNFLCHAMPDIVISION"]:
    time.sleep(1.5)
    try:
        ms = serve.markets(s, status="open")
    except Exception as e:
        print("S", s, "ERR", e); continue
    evs = sorted({m.get("event_ticker") for m in ms})
    print("S", s, len(ms), "markets", len(evs), "events:", evs[:8])
    for m in ms[:4]:
        print("   ", m["ticker"], "|", m.get("title"), "|", m.get("yes_sub_title"), "|", round(serve.price(m), 3))
