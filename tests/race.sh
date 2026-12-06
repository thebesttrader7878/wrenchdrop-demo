#!/bin/bash
# Fire two simultaneous claims on the same open job from two mechanics; exactly one should win.
B=${1:-http://localhost:3311}; J=$(mktemp -d)
for m in mike luis; do curl -s -c $J/$m -H 'Content-Type: application/json' -d "{\"email\":\"$m@demo\",\"password\":\"demo123\",\"role\":\"mechanic\"}" $B/api/login >/dev/null; done
ID=$(curl -s -b $J/mike $B/api/mechanic/jobs | python3 -c 'import sys,json;print(json.load(sys.stdin)["open"][0]["id"])')
for m in mike luis; do curl -s -o /dev/null -w "$m %{http_code}\n" -b $J/$m -X POST -H 'Content-Type: application/json' -d '{}' $B/api/mechanic/jobs/$ID/claim & done; wait
