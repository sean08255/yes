# There is something inside (66 s vertical Short)

José Rizal's last night in Fort Santiago, December 1896, and the poem hidden in a small stove.

1. `npm i --legacy-peer-deps`, `pip install kokoro-onnx pocketsphinx soundfile scipy`, and download `kokoro-v1.0.onnx` (as `kokoro.onnx`) and `voices-v1.0.bin` (as `voices.bin`) from the kokoro-onnx GitHub release `model-files-v1.0`.
2. `python3 voice.py af_heart 1.0` makes the narration and `timing.json`. Edit the lines there; shots follow the word timings. `PH` holds the corrected Filipino name pronunciations.
3. `python3 audio.py` makes the score and effects (`mix_raw.wav`); compress and normalise to -14 LUFS with ffmpeg into `mix.wav`.
4. `bash sheet.sh 0.4 mid 9x3` renders a quick contact sheet; `ends` in place of `mid` shows the first and last frame of every shot.
5. Convert the Montserrat 900 woff2 to `fonts/m.ttf`, put La Belle Aurore at the path in `render.js`, then `bash final.sh` renders `clean.mp4` and `captioned.mp4`.

`cast.js` draws the characters, `base.js` builds the sets, `shots.js` is the film. `rizal.js` with `viewer_part.js` (`bash buildview.sh`) makes the interactive 3D viewer in `site/`. `cap.ass` must be redone if the narration changes.

`look/` comes from the MIT-licensed `claude-animated-shorts` by mromidev; its licence is in that folder.

Facts and tradition: the execution at dawn, the refused request to face the squad, the Filipino firing squad backed by Spanish troops, the unmarked burial at Paco and the "R.P.J." marker are in the standard accounts. The words "There is something inside" come from his biographer Austin Craig. The bowler hat, the readers with the novel and the moment the sisters open the lamp are staged.
