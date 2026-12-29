#!/bin/bash
# 🐻🎤 꼬르곰 확정 목소리로 바꾸기 (창업자 2026-12-29 20:34 「1번으로 일단하고 2.3번은 킵해두자.」)
# 쓰기: bash tools/꼬르곰목소리.sh <AI가 뽑은 원본.mp3> <나올파일.mp3> [음높이 1.10] [빠르기 1.12]
# 원본 말투 글 = docs/아이디어-말하는꼬르곰-2026-12-29.md · 한 줄로 이어 붙이면 소리가 사라진다(실측) → 단계마다 파일로
set -e; t=$(mktemp -d); f="ffmpeg -y -loglevel error"
$f -i "$1" -af "silenceremove=start_periods=1:start_threshold=-40dB:stop_periods=-1:stop_duration=0.3:stop_threshold=-38dB" $t/1.wav
$f -i $t/1.wav -af "rubberband=pitch=${3:-1.10}:tempo=${4:-1.12}:formant=shifted" $t/2.wav
$f -i $t/2.wav -af "vibrato=f=6:d=0.06" $t/3.wav
$f -i $t/3.wav -af "volume=0.9,apad=pad_dur=0.3" -ar 44100 -b:a 192k "$2"; rm -r $t; echo "✅ $2"
