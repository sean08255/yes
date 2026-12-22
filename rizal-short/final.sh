s=$(date +%s); rm -f p*.mp4 p*.log
seq 0 15 | xargs -P4 -I{} sh -c 'node render.js video 1 30 {} 16 p{}.mp4 > p{}.log 2>&1'
for k in $(seq 0 15); do echo "file p$k.mp4"; done > l.txt
ffmpeg -y -v error -f concat -i l.txt -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest master.mp4
E1="-c:v libx264 -preset medium -crf 18 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -movflags +faststart -c:a copy"
ffmpeg -y -v error -i master.mp4 $E1 clean.mp4
ffmpeg -y -v error -i master.mp4 -vf "ass=cap.ass:fontsdir=fonts" $E1 captioned.mp4
echo total $(( $(date +%s)-s ))s; ls -la clean.mp4 captioned.mp4; echo errors: $(cat p*.log | grep -c ERR)
