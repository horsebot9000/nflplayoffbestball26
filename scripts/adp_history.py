"""Add the ADP list now in core.js to data/adp_history.json, one entry per DK export date.

The Players tab compares the current ADP with the exports from about 1 and 2 weeks earlier.
Runs in the publish workflow, so replacing the ADP line and ADP_DATE in core.js is enough.
"""
import json, re, sys
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "adp_history.json"
KEEP_DAYS = 45


def read_core(text):
    day = re.search(r"^const ADP_DATE='(\d{4}-\d\d-\d\d)'", text, re.M)
    rows = re.search(r"^const ADP=(\[\[.*\]\]);", text, re.M)
    if not day or not rows:
        sys.exit("ADP_DATE or ADP line not found in core.js")
    return day[1], json.loads(rows[1])


def pack(rows):
    return {f"{pos}|{name}": adp for name, pos, _team, adp in rows}


def save(days):
    first = (date.fromisoformat(max(days)) - timedelta(days=KEEP_DAYS)).isoformat()
    days = {d: days[d] for d in sorted(days) if d >= first}
    lines = ",\n".join(f"{json.dumps(d)}:{json.dumps(v, separators=(',', ':'), ensure_ascii=False)}" for d, v in days.items())
    OUT.write_text("{\n" + lines + "\n}\n", encoding="utf-8")
    return days


if __name__ == "__main__":
    days = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    day, rows = read_core((ROOT / "core.js").read_text(encoding="utf-8"))
    days[day] = pack(rows)
    print("ADP history:", ", ".join(save(days)))
