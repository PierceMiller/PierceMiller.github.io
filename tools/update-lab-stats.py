#!/usr/bin/env python3
"""Refresh lab-stats.json (and the HTML fallback chips) from Pegasus.

Run by Jarvis's Plex upkeep job (every 2nd day) from the Muse VM, where the
Plex helper + Tailscale route live. No Plex token ever touches this repo:
counts come from the local helper, only the numbers are written here.

Usage: update-lab-stats.py [--check]
  --check  exit 0 if already current, 3 if an update is needed (writes nothing)
Otherwise writes lab-stats.json + index.html fallback values when counts
changed, and prints "changed" or "unchanged" for the caller to decide
whether to commit. Services/openPorts are static site facts, preserved.
"""
import json, re, subprocess, sys, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
HELPER = pathlib.Path.home() / "workspace/custom-connectors/custom.plex/bin/plex.py"
SECTIONS = {"movies": "6", "shows": "5"}  # Pegasus Movies / TV Shows

def count(section):
    out = subprocess.run([sys.executable, str(HELPER), "inventory", section, "/tmp/lab-stats-inventory.json"],
                         capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        raise SystemExit(f"Plex helper failed for section {section}: {out.stderr.strip()[:300]}")
    return json.loads(out.stdout)["count"]

def main():
    stats_path = ROOT / "lab-stats.json"
    stats = json.loads(stats_path.read_text())
    live = {k: count(v) for k, v in SECTIONS.items()}
    changed = any(stats.get(k) != v for k, v in live.items())
    if "--check" in sys.argv:
        print("stale" if changed else "current", live)
        return 3 if changed else 0
    if not changed:
        print("unchanged", live); return 0
    stats.update(live)
    stats["updated"] = datetime.date.today().isoformat()
    stats_path.write_text(json.dumps(stats, indent=2) + "\n")
    idx = ROOT / "index.html"; html = idx.read_text()
    for key, label in [("movies", "MOVIES"), ("shows", "SHOWS")]:
        html, n = re.subn(rf'(data-lab-stat="{key}">)\d+ {label}', rf'\g<1>{live[key]} {label}', html)
        if n != 1: raise SystemExit(f"fallback chip for {key} not found exactly once")
    idx.write_text(html)
    print("changed", live); return 0

if __name__ == "__main__":
    sys.exit(main())
