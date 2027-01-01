#!/usr/bin/env bash
# Looks for private data before publishing. Usage: scripts/check-private.sh [file-with-private-words]
# The word list (one per line: names, SSIDs, hostnames, MACs) must live OUTSIDE this repository.
cd "$(dirname "$0")/.." || exit 2
# Public address that contains a word from the list. Only this exact text is ignored, the rest of the line is still checked.
allowed='https://www.simon42.com/samsung-klimaanlage-lokal-home-assistant/'
bad=0; hit(){ echo "FOUND: $1"; bad=1; }
g(){ grep -rnIE --exclude-dir=.git "$2" . | grep -v 'users\.noreply\.github\.com' | grep . && hit "$1"; }
g "MAC address"        '\b([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}\b'
g "private IPv4"       '\b(192\.168|10\.[0-9]+|172\.(1[6-9]|2[0-9]|3[01]))\.[0-9]+\.[0-9]+\b'
g "local IPv6"         '\b[Ff][CcDdEe][0-9A-Fa-f]{2}:[0-9A-Fa-f:]{4,}'
g "email address"      '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}'
g "base64 key"         '\b[A-Za-z0-9+/]{43}='
g "Thread dataset"     '\b0e08[0-9a-fA-F]{60,}'
find . -path ./.git -prune -o \( -name secrets.yaml -o -name '*.bin' -o -name '*.elf' \) -print | grep . && hit "file with keys"
grep -rlaE --include='*.jpg' --include='*.png' 'Exif|ns\.adobe\.com|ICC_PROFILE' . && hit "photo metadata"
for f in logs/*.txt; do t=$(mktemp); node tools/anonymize.js "$f" "$t" >/dev/null && cmp -s "$f" "$t" || hit "serial number or MAC in $f"; rm -f "$t"; done
[ -n "$1" ] && { [ -s "$1" ] || { echo "word list missing or empty"; exit 2; }; grep -rniIFf "$1" --exclude-dir=.git . | sed "s#$allowed##g" | grep -iFf "$1" && hit "private word"; }
[ $bad = 0 ] && echo "OK: nothing private found" ; exit $bad
