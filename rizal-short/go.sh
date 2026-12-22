mkdir -p out; npx esbuild rizal.js --bundle --format=iife --outfile=bundle.js --log-level=warning || exit 1
node stills.js 1 sheet & node stills.js $1 0,1 & node stills.js $1 2,3 & node stills.js $1 4,5 & wait
ffmpeg -y -v error -framerate 1 -i out/s%d.jpg -vf "scale=620:-1,tile=6x1" -frames:v 1 all.jpg; ffmpeg -y -v error -i out/characters.jpg -vf scale=1500:-1 ch.jpg
