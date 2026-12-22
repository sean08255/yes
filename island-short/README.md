# The island that moved (54 s vertical Short)

1. `npm i`, `pip install kokoro-onnx pocketsphinx soundfile scipy`, and download `kokoro-v1.0.onnx` (as `kokoro.onnx`) and `voices-v1.0.bin` (as `voices.bin`) from the kokoro-onnx GitHub release `model-files-v1.0`.
2. `python3 voice.py` makes the narration and `timing.json`. Edit the script lines there.
3. `python3 audio.py` makes the music and effects (`mix_raw.wav`); normalise to -14 LUFS with ffmpeg `loudnorm`.
4. `bash sheet.sh 0.33 mid` renders a quick contact sheet.
5. `node render.js video 1 30 0 1 out.mp4` renders the picture; mux it with the audio using ffmpeg.

`world.js` holds the characters, ship, islands and water. `film.js` holds the shots, lighting and captions.

Sources: Royal Australian Navy Sea Power Centre, Australian War Memorial, Wikipedia (HNLMS Abraham Crijnssen, 1936).
