#!/usr/bin/env bash
# Mengubah tema bergambar (src/theme) menjadi template kanvas di public/templat dan public/images/templat.
# Nyalakan dulu server uji (node scripts/dev-test.mjs), lalu: bash scripts/templat/jalan.sh "Jawa" "Bali Senja"
# Urutannya: ukur tinggi blok di kanvas, potret tema aslinya dengan tinggi yang sama, rakit jadi dokumen.
set -e
AKAR="$(cd "$(dirname "$0")/../.." && (pwd -W 2>/dev/null || pwd))"; T="$AKAR/scripts/templat"; export S="$AKAR/node_modules/.cache/templat"; mkdir -p "$S"
rakit() { (cd "$AKAR" && node "$S/rakit.cjs" "$@"); }
(cd "$AKAR" && node_modules/.bin/esbuild "$T/rakit.ts" --bundle --platform=node --format=cjs --outfile="$S/rakit.cjs" --tsconfig=tsconfig.json --log-level=error --jsx=automatic)
cd "$S"
UKUR=1 node "$T/ubah.mjs" "$@" > /dev/null; rakit "$@" > /dev/null
node "$T/ukur.mjs" "$@"; node "$T/ubah.mjs" "$@"; rakit "$@"; node "$T/bawaan.mjs"
