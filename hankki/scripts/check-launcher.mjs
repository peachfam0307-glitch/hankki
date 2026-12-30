// 🏷 런처명 게이트 — 홈 화면과 위젯 목록에 뜨는 앱 이름은 «한끼» 두 글자 그대로다.
//
// 왜: 예전엔 PWABuilder 가 세 글자 이상만 받아서 안 보이는 글자(U+3164)를 앞뒤에 넣었다.
//   그 글자는 폭이 있어서 이름이 쏠리거나, 위젯 목록에서 우리 것만 한 칸 들어가 보였다(창업자 2026-12-30 「우리꺼만 스페이스)한끼야. 목록에」).
//   지금은 bubblewrap 으로 직접 구워서 두 글자도 된다 → 안 보이는 글자를 «하나도» 안 넣는다.
// ⚠️ 이 값은 새 AAB 를 구워 올려야 폰에 반영된다.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = (() => {
  try { return execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim() } catch { return process.cwd() }
})()
const WANT = '한끼'
const show = (s) => [...s].map((c) => (/[가-힣A-Za-z0-9]/.test(c) ? c : `␣(U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')})`)).join(' ')

let m
try { m = JSON.parse(readFileSync(join(ROOT, 'android/twa-manifest.json'), 'utf8')) } catch (e) {
  console.error(`⛔ android/twa-manifest.json 을 못 읽었다 — ${e.message}`); process.exit(1)
}
const got = m.launcherName ?? ''
if (got !== WANT) {
  console.error(`⛔ 런처명 게이트 실패 — 있어야 할 것 [${show(WANT)}] · 지금 [${show(got)}] (${[...got].length}글자)`)
  process.exit(1)
}
console.log(`✅ 런처명 통과 — [${show(got)}] · 안 보이는 글자 0개`)
