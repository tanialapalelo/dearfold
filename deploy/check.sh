#!/usr/bin/env bash
# Checks a running site: ./deploy/check.sh http://127.0.0.1:3050
set -euo pipefail
site="${1:?give the address of the site}"
fail() { echo "FAIL: $1" >&2; exit 1; }
headers() { curl -sS -o /dev/null -D - --max-time 10 "$site$1" | tr -d '\r'; }

for path in / /open /assets-do-not-exist; do
  got="$(headers "$path")"
  while read -r name; do
    grep -qi "^$name: " <<<"$got" || fail "$path is missing $name"
  done < <(sed -n 's/^add_header \([^ ]*\) .*/\1/p' "$(dirname "$0")/headers.conf")
done
grep -q ' 200' <<<"$(headers /)" || fail "/ does not answer 200"
grep -q ' 200' <<<"$(headers /open)" || fail "/open does not answer 200"
grep -q ' 404' <<<"$(headers /assets-do-not-exist)" || fail "an unknown address does not answer 404"
grep -qi '^x-robots-tag: noindex' <<<"$(headers /open)" || fail "/open can be found by search engines"
script="$(curl -sS --max-time 10 "$site/" | grep -oE '/assets/[^"]+\.js' | head -1)"
grep -qi '^cache-control: .*immutable' <<<"$(headers "$script")" || fail "$script is not cached"
grep -qi '^content-security-policy: ' <<<"$(headers "$script")" || fail "$script is missing the headers"
echo "OK: $site"
