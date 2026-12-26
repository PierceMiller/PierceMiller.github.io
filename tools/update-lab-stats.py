#!/usr/bin/env python3
"""Refresh lab-stats.json (and the HTML fallback chips) for the Lab section.

Chips shown on the site: services, photos (Immich asset count),
domainsBlocked (Pi-hole gravity unique domains), openPorts. Movie/TV
counts are deliberately no longer displayed (Pierce, 27 Dec 2026).

Run by Jarvis's homelab upkeep from the Muse VM with fresh counts, e.g.:
  update-lab-stats.py --photos 2944 --domains-blocked 357589
  update-lab-stats.py --check   # verify fallback chips match lab-stats.json
Services/openPorts are static site facts, preserved unless passed explicitly.
Only the numbers are written here; no tokens ever touch this repo.
"""
import argparse, json, re, sys, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
LABELS = {"services": "SERVICES", "photos": "PHOTOS",
          "domainsBlocked": "DOMAINS BLOCKED", "openPorts": "OPEN PORTS"}

def display(key, value):
    if key == "domainsBlocked" and value >= 1000:
        return f"{value // 1000}K"
    return f"{value:,}"

def chip_pattern(key):
    return rf'(data-lab-stat="{key}">)[^<]+'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--services", type=int)
    ap.add_argument("--photos", type=int)
    ap.add_argument("--domains-blocked", type=int, dest="domainsBlocked")
    ap.add_argument("--open-ports", type=int, dest="openPorts")
    args = ap.parse_args()
    stats_path = ROOT / "lab-stats.json"
    stats = json.loads(stats_path.read_text())
    idx = ROOT / "index.html"
    html = idx.read_text()
    if args.check:
        stale = []
        for key, label in LABELS.items():
            m = re.search(chip_pattern(key), html)
            want = f"{display(key, stats[key])} {label}"
            if not m or m.group(0).split(">", 1)[1] != want:
                stale.append(key)
        print("stale" if stale else "current", stats, stale or "")
        return 3 if stale else 0
    updates = {k: getattr(args, k) for k in LABELS if getattr(args, k) is not None}
    if not any(stats.get(k) != v for k, v in updates.items()):
        print("unchanged", stats)
        return 0
    stats.update(updates)
    stats["updated"] = datetime.date.today().isoformat()
    stats_path.write_text(json.dumps(stats, indent=2) + "\n")
    for key, label in LABELS.items():
        html, n = re.subn(chip_pattern(key),
                          rf'\g<1>{display(key, stats[key])} {label}', html)
        if n != 1:
            raise SystemExit(f"fallback chip for {key} not found exactly once")
    idx.write_text(html)
    print("changed", stats)
    return 0

if __name__ == "__main__":
    sys.exit(main())
