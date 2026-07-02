#!/usr/bin/env python3
"""
theory_quiz 테이블(또는 로컬 스냅샷)에서 특정 단원(theory_id)의 문제/정답/해설을 뽑아 출력한다.

사용법:
  python3 scripts/extract_quiz_by_unit.py 07
  python3 scripts/extract_quiz_by_unit.py 07 --format json > out.json

기본은 recovery/current/theory_quiz.json 스냅샷을 읽는다.
.env 에 REACT_APP_SUPABASE_URL / REACT_APP_SUPABASE_SERVICE_KEY 가 있으면
--live 옵션으로 실시간 DB에서 가져올 수 있다 (최신 데이터 필요할 때).
"""
import argparse
import json
import os
import sys
import urllib.request

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SNAPSHOT_PATH = os.path.join(REPO_ROOT, "recovery", "current", "theory_quiz.json")


def load_env(path):
    env = {}
    if not os.path.exists(path):
        return env
    with open(path) as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def fetch_live(unit):
    env = load_env(os.path.join(REPO_ROOT, ".env"))
    url = env.get("REACT_APP_SUPABASE_URL")
    key = env.get("REACT_APP_SUPABASE_SERVICE_KEY")
    if not url or not key:
        sys.exit("--live 옵션을 쓰려면 .env 에 REACT_APP_SUPABASE_URL / REACT_APP_SUPABASE_SERVICE_KEY 가 필요해요.")
    req_url = (
        f"{url}/rest/v1/theory_quiz?select=*&is_active=eq.true"
        f"&theory_id=eq.{unit}&order=id"
    )
    req = urllib.request.Request(req_url, headers={
        "apikey": key,
        "Authorization": f"Bearer {key}",
    })
    with urllib.request.urlopen(req) as resp:
        return json.load(resp)


def load_snapshot(unit):
    with open(SNAPSHOT_PATH) as f:
        rows = json.load(f)
    return [r for r in rows if r.get("theory_id") == unit and r.get("is_active", True)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("unit", help="단원 번호, 예: 07")
    ap.add_argument("--live", action="store_true", help="스냅샷 대신 Supabase에서 실시간으로 가져오기")
    ap.add_argument("--format", choices=["text", "json"], default="text")
    args = ap.parse_args()

    unit = args.unit.zfill(2)
    rows = fetch_live(unit) if args.live else load_snapshot(unit)
    rows.sort(key=lambda r: r["chapter_id"])

    if not rows:
        sys.exit(f"{unit}단원에 해당하는 문제가 없어요. (스냅샷이 오래됐다면 --live로 다시 시도)")

    if args.format == "json":
        print(json.dumps(rows, ensure_ascii=False, indent=2))
        return

    print(f"# {unit}단원 문제 {len(rows)}개\n")
    for r in rows:
        print(f"--- [{r['chapter_id']}] {r.get('exam','')}")
        print("Q:", (r.get("question") or "").replace("\n", " / "))
        print("A:", (r.get("answer") or "").replace("\n", " / "))
        if r.get("explanation"):
            print("E:", r["explanation"].replace("\n", " / "))
        if r.get("tables"):
            print("T:", r["tables"])
        print()


if __name__ == "__main__":
    main()
