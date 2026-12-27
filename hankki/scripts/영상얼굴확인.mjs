// 👀 영상 얼굴 확인판 — 움직임(kling)으로 펭펭 얼굴이 바뀌었나 «눈으로» 보는 판 (창업자 2026-12-27 「펭펭 얼굴 까맣게 되는거 다음에 영상만들때도 확인하도록 넣어줘」)
//   뿌리 = 움직임이 2~3초부터 펭펭을 진짜 펭귄처럼 바꿨다(연회색 얼굴 옆이 까매짐·눈 동그래짐·고개 돌림) · 숫자로는 못 잡는다 → 0.5초마다 낱장을 한 판에
//   쓰는 법: node hankki/scripts/영상얼굴확인.mjs <영상.mp4> [--간격 0.5] [--자르기 x,y,w,h(0~1 비율)]  → 판 png 경로를 찍는다 → Read 로 연다
//   바뀐 장면이 보이면 = 그 장면은 움직임 빼고 그림 그대로(창업자 12/27 고친 방식)
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, readdirSync } from 'node:fs'
import { join, basename } from 'node:path'
const 인자 = process.argv.slice(2), 파일 = 인자.find((x) => !x.startsWith('--'))
if (!파일) { console.error('쓰는 법: node hankki/scripts/영상얼굴확인.mjs <영상.mp4> [--간격 0.5] [--자르기 x,y,w,h]'); process.exit(1) }
const 값 = (k, d) => { const i = 인자.indexOf(k); return i >= 0 ? 인자[i + 1] : d }
const 간격 = Number(값('--간격', '0.5')), 자르기 = 값('--자르기', '')
const 길이 = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 파일]).toString())
const 폴더 = join('/tmp/claude-0', '영상얼굴확인-' + basename(파일, '.mp4')); rmSync(폴더, { recursive: true, force: true }); mkdirSync(폴더, { recursive: true })
let 거름 = `fps=1/${간격}`
if (자르기) { const [x, y, w, h] = 자르기.split(',').map(Number); 거름 += `,crop=iw*${w}:ih*${h}:iw*${x}:ih*${y}` }
거름 += ',scale=200:-1'
execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 파일, '-vf', 거름, join(폴더, '%03d.jpg')])
const 장 = readdirSync(폴더).filter((f) => f.endsWith('.jpg')).length
const 열 = 10, 판 = join(폴더, '판.png')
execFileSync('ffmpeg', ['-loglevel', 'error', '-i', join(폴더, '%03d.jpg'), '-vf', `tile=${열}x${Math.ceil(장 / 열)}:padding=4:color=white`, '-frames:v', '1', 판])
console.log(`👀 ${basename(파일)} · ${길이.toFixed(1)}초 · ${간격}초마다 ${장}장 → ${판}`)
console.log('   ⛔ 펭펭: 얼굴 옆 연회색이 까매졌나 · 눈이 동그래졌나 · 고개를 돌려 검은 옆모습이 보이나 — 하나라도 보이면 그 장면은 그림 그대로')
