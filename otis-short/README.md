# The man who had his own rope cut (59 s vertical Short)

Elisha Otis demonstrates his safety hoist, New York, 1854.

1. `npm i --legacy-peer-deps`, `pip install kokoro-onnx pocketsphinx soundfile scipy`, and download `kokoro-v1.0.onnx` (as `kokoro.onnx`) and `voices-v1.0.bin` (as `voices.bin`) from the kokoro-onnx GitHub release `model-files-v1.0`.
2. `python3 voice.py` makes the narration and `timing.json`. Edit the script lines there; shots follow the word timings.
3. `python3 audio.py` makes the music and effects (`mix_raw.wav`); compress and normalise to -14 LUFS with ffmpeg `loudnorm` into `mix.wav`.
4. `bash sheet.sh 0.4 mid 9x3` renders a quick contact sheet.
5. Convert the Montserrat 900 woff2 to `fonts/m.ttf` (fontTools), then `bash final.sh` renders `clean.mp4` and `captioned.mp4`.

`cast.js` draws the characters. `otis.js` holds the hall, hoist, city, camera moves and lighting. `cap.ass` holds the captions and must be redone if the narration changes.

`look/` (ink lines, lens blur, colour grade, two-tone light, card light) comes from the MIT-licensed `claude-animated-shorts` by mromidev; its licence is in that folder.

The crowd's dialogue is invented. "All safe, gentlemen, all safe" is the line Otis Co. attributes to him.
