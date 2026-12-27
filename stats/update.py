"""Refresh public GitHub module-package download statistics (no assets downloaded)."""
import datetime as dt
import json
import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = os.environ["GITHUB_REPOSITORY"]
ADVENTURE = REPO.lower().endswith("symbaroum-adventure-console")
PATTERN = re.compile(r"Symbaroum_Adventure_Console_v\d+\.zip" if ADVENTURE else r"symbaroum-encounter-console\.zip", re.I)
TODAY = dt.datetime.now(dt.timezone.utc).date()

def gh(*args):
    return json.loads(subprocess.check_output(["gh", "api", *args], text=True))

def pages(path):
    return [item for page in gh("--paginate", "--slurp", path) for item in page]

def collect():
    releases = pages(f"repos/{REPO}/releases?per_page=100")
    latest = gh(f"repos/{REPO}/releases/latest")["tag_name"]
    rows = []
    for release in releases:
        if release["draft"]:
            continue
        assets = pages(f"repos/{REPO}/releases/{release['id']}/assets?per_page=100")
        packages = [asset for asset in assets if PATTERN.fullmatch(asset["name"])]
        rows.append({
            "version": release["tag_name"],
            "prerelease": release["prerelease"],
            "downloads": sum(asset["download_count"] for asset in packages),
            "package_found": bool(packages),
        })
    return rows, latest

def main():
    rows, latest = collect()
    current = sum(row["downloads"] for row in rows)
    latest_row = next((row for row in rows if row["version"] == latest), None)
    if not latest_row or not latest_row["package_found"]:
        raise RuntimeError("Cannot identify the latest module ZIP; leaving previous statistics intact.")
    latest_count = latest_row["downloads"]
    path = ROOT / "downloads.json"
    history = json.loads(path.read_text()).get("history", {}) if path.exists() else {}
    history[TODAY.isoformat()] = current
    baseline = (TODAY - dt.timedelta(days=7)).isoformat()
    week = current - history[baseline] if baseline in history and current >= history[baseline] else None
    report = {
        "as_of_utc": TODAY.isoformat(),
        "total": current,
        "latest_version": latest,
        "latest_downloads": latest_count,
        "weekly_net_downloads": week,
        "history": dict(sorted(history.items())),
        "versions": rows,
    }
    lines = [
        "# Module download statistics",
        "",
        f"Last refreshed: **{TODAY.isoformat()} (UTC)**",
        "",
        "| Metric | Count |",
        "| --- | ---: |",
        f"| Total module ZIP downloads | {current:,} |",
        f"| Latest regular release ({latest}) | {latest_count:,} |",
        f"| Net downloads in the last 7 days | {f'{week:,}' if week is not None else 'Not yet available'} |",
        "",
        "## Downloads by version",
        "",
        "| Release | Module ZIP downloads |",
        "| --- | ---: |",
    ]
    for row in rows:
        label = row["version"] + (" (prerelease)" if row["prerelease"] else "")
        count = f"{row['downloads']:,}" if row["package_found"] else "No matching ZIP"
        lines.append(f"| {label} | {count} |")
    lines += [
        "",
        "## What these numbers mean",
        "",
        "- Counts come from GitHub release asset metadata and include published regular releases and prereleases. Drafts are excluded.",
        "- Only the installable module ZIP is counted. Manifest checks, source archives, documentation, collection ZIPs, individual encounters and checksums are excluded.",
        "- Downloads are not unique installations; repeat downloads, updates and automated checks may be counted.",
        "- The seven-day figure compares daily snapshots. It is unavailable until a snapshot from seven days earlier exists; deletions or replacement of release assets can reset counts, so this is net change, not unique new installs.",
        "- All currently published releases are queried with pagination. If releases are removed, their counts are no longer available from GitHub.",
        "",
        f"[GitHub Releases](https://github.com/{REPO}/releases) · [Raw GitHub statistics](https://api.github.com/repos/{REPO}/releases?per_page=100)",
        "",
    ]
    path.write_text(json.dumps(report, indent=2) + "\n")
    (ROOT / "README.md").write_text("\n".join(lines))

if __name__ == "__main__":
    main()
