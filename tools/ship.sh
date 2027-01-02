#!/bin/bash
# Checks dev/, then copies it to the root (the live page). Never commits or pushes.
#   tools/ship.sh
set -e
cd "$(dirname "$0")/.."
D=dev
# not the icons: dev has its own (cold blue); `node tools/icon.js --live` writes the live ones (warm) to the root
FILES="index.html room.js bossrooms.js items.js backdrop.js tester.js sw.js dm-sans.woff2 preview.png"
for f in $FILES manifest.webmanifest; do [ -f $D/$f ] || { echo "Missing $D/$f"; exit 1; }; done

echo "1/3 the page's script parses"
node -e '
const h=require("fs").readFileSync("dev/index.html","utf8"),re=/<script>([\s\S]*?)<\/script>/g;let m,n=0;
while(m=re.exec(h)){new Function(m[1]);n++}
if(!n)throw new Error("no script found");console.log("   "+n+" scripts ok")'
echo "2/3 the rules load"
node -e 'const G=require("./tools/sim/load.js").loadRules({seed:1});G.newState();if(!G.S||!G.S.slots)throw new Error("no state");console.log("   ok")'
echo "3/3 puzzles"
node tools/sim/puzzles.js --runs 20 | tee /dev/stderr | awk 'NR>1&&$(NF-2)!=0{bad=1}END{exit bad}' || { echo "Puzzle check failed (unsolved boards)"; exit 1; }

# every check passed: copy
for f in $FILES; do cp $D/$f ./$f; done
mkdir -p launch && cp $D/launch/*.png launch/ # the pictures an iPhone shows while the game opens
sed -e 's/"name": "Tenfold Dev"/"name": "Tenfold"/' -e 's/"short_name": "Tenfold Dev"/"short_name": "Tenfold"/' $D/manifest.webmanifest > manifest.webmanifest
cmp $D/index.html index.html
grep -q '"Tenfold Dev"' manifest.webmanifest && { echo "manifest still says Dev"; exit 1; }

echo
echo "Copied dev/ to the root. Nothing is committed or pushed. Next:"
echo "  1. review:  git status && git diff --stat"
echo "  2. commit:  git add <the files> && git commit"
echo "  3. push:    git push   (Pages updates in a minute or two)"
