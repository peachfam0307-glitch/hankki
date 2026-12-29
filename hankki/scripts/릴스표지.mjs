// 🖼 릴스 표지 뽑기 — 창업자 2026-12-30 「인스타 올리면제목또 안보이는데」
//   인스타가 아무 순간이나 표지로 걸면 제목이 잘리거나 빈 화면이 된다 → 편마다 «표지 파일»을 영상과 같이 보낸다.
//   프로필 칸은 3:4 = 1080×1920 에서 위 240 · 아래 240 이 잘린다(2026-12-30 창업자 화면으로 잼).
// 실행: node scripts/릴스표지.mjs <영상.mp4> [초=2.2]  → <영상>-표지.png ＋ 프로필에 보이는 모습 /tmp/claude-0/표지확인/<영상>.png (Read 로 꼭 본다)
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { basename } from 'node:path'
const [, , 영상, 초 = '2.2'] = process.argv
if (!영상 || !existsSync(영상)) { console.error('⛔ 영상이 없다:', 영상); process.exit(1) }
const 표지 = 영상.slice(0, -4) + '-표지.png', 방 = '/tmp/claude-0/표지확인'; mkdirSync(방, { recursive: true })
const 확인 = `${방}/${basename(영상).slice(0, -4)}.png`
execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-ss', 초, '-i', 영상, '-frames:v', '1', '-vf', 'scale=1080:1920', 표지])
execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-i', 표지, '-vf', 'crop=1080:1440:0:240,scale=270:-1', 확인])
console.log('✅', 표지, '\n👀', 확인)
