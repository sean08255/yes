rm -rf fr; mkdir fr; cat base.js shots.js > film.js; npx esbuild film.js --bundle --format=iife --loader:.json=json --outfile=bundle.js --log-level=warning || exit 1
for k in 0 1 2 3; do node render.js sheet $1 $2 $k/4 & done; wait
ffmpeg -y -v error -framerate 1 -pattern_type glob -i 'fr/*.jpg' -vf "scale=${4:-270}:-1,tile=${3:-7x4}" -frames:v 1 sheet.jpg
