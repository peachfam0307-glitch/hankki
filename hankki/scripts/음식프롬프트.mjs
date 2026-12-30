// 🍳 음식 그림 프롬프트 «고정» 틀 — 창업자 2026-11-23 「매번 바꾸지말고」 · 「크레딧 너무 아까워」
// ⛔ 이 파일의 문장은 창업자 확정본이다(11/23 죽 6장 「오 조아」). 내 판단으로 고치지 않는다.
//    바꿀 일이 생기면 1장만 시험 → 창업자 OK → 그때 여기를 고친다.
// 쓰는 법: node hankki/scripts/음식프롬프트.mjs "<음식 영어 설명>" --레시피 <이름조각> [--밥] [--죽] [--다짐] [--국] [--데침]
//   ⭐ --레시피 를 «늘» 붙인다 = 뽑기 전에 레시피를 열어 보이고, 데치·삶 → --데침 · 국/탕/찌개 → --국 을 저절로 켠다
//   ⚠️ --밥 = 밥알이 보이는 음식(김밥·볶음밥)만 · 밥 없는 음식에 밥 문장을 넣으면 밥을 그려 넣는다(11/23 마녀스프에 밥알 생김)
//   ⭐ 음식 설명은 recipe.mjs 로 레시피를 열어 «재료 모양 그대로» 쓴다
const 앞 = 'Real food photograph, 3/4 angle, soft natural daylight, plain pure white background (#FFFFFF), isolated: '
const 몸 = 'Looks exactly like real food in a real photo, natural textures, nothing stylized or patterned. It looks like a casual smartphone photo of real homemade food, slightly uneven and imperfect, never like a plastic food model, a display replica or an illustration.'   // ➕ 창업자 2026-11-25 「실제그림처럼. 모형같지않게」 · 오믈렛·김국수 다시 뽑아 「좋아」
const 밥 = 'Rice grains look soft, irregular and naturally clumped, never like uniform beads, dots or a repeating pattern. Rice never clumps into flower, petal or snowflake shapes, and grains are never individually drawn or outlined; it looks like plain real cooked rice. The rice is moist and sticky, pressed together in soft natural lumps like real home-cooked rice scooped with a rice paddle, so individual grains melt together and are not distinguishable.'   // ➕ 창업자 2026-11-26 15:2x 「밥알 제대로 프롬프트써줘」 → 대패솥밥 2판(쿠스쿠스 같던 1판 고침)   // ➕ 창업자 2026-11-26 「밥알 꽃모양으로 뭉치는 것 금지. 밥알 모양인위적으로 그리는 것도 금지」
const 죽 = 'The porridge is silky and smooth, rice fully softened and melted into the porridge so individual grains are barely visible, not lumpy, not clumped, never like uniform beads, dots or a repeating pattern.'
const 다짐 = 'The minced meat is in tiny loose flecks, no meatballs, no round lumps, not crumbly clusters.'
// ⚠️ 나물·면 문장은 «그 음식일 때만» 넣는다 — 늘 넣었더니 또띠아 토스트 옆에 면·나물을 그려 넣었다(2026-11-26 · 밥 문장 때와 같은 사고)
// ⏩ 창업자 2026-11-26 17:13 「이대로 쓰고 프롬프트도 바꿔줘」(양파 무나물·무생채 3판) — 옛 「strands curving and lying in different directions」 = 나물마다 격자의 원인이라 뺐다(창업자 「나물 저거 뽑을때 매번 저러네」)
//    채 = 성냥개비처럼 가늘게(3mm) · 젓가락으로 한 번 집어 놓은 작은 한 더미 · 대체로 한 방향 · 엇갈리는 선 금지 (2판 = 「뭉친」만 넣었더니 떡처럼 굵어짐)
const 나물 = 'The noodles or namul look picked up once with chopsticks and set down as one small compact moist heap, the strands clinging together in soft bunches and mostly lying the same way, never spread out flat, never fanned out, never crossing each other in thin lines, never arranged in a grid, never piled into a net, mesh, crosshatch or spider-web look. Julienned vegetables are thin matchstick strips about 3 mm wide, never thick like sticks or fries.'   // ➕ 창업자 2026-11-26 「나물류 특히 배치에 신경써줘. 손으로 집어 담은 것 처럼. 그물모양으로 쌓아올리는 것 절대금지」 → --나물
// ➕ 창업자 2026-11-26 「면위로 토핑들이 보이니까 면이 덜보여서 훨씬좋아」(해물오일파스타 2판 · 1판 = 가는 면 「거미줄같아」) → 면 = 굵게 · 토핑 위로
// ➕ 창업자 2026-11-26 「소면은 따로 쓰고」(비빔김국수 1판 = 굵기 문장 때문에 우동처럼 나옴) → 재료에 소면이면 --소면 (가늘게 한 다발)
const 면 = 'Noodles are thick and smooth, bundled in a few soft twisted ropes, never thin crossing lines or a spider-web look, and the toppings rest on top so less of the noodles shows.'
const 소면 = 'The noodles are thin Korean somen, gathered into one soft neat twisted bundle like a real noodle-shop serving, never loose thin crossing lines or a spider-web look, and the sauce and toppings cover the top so less of the noodles shows.'
// ➕ 창업자 2026-11-26 「훨씬좋아 이대로 하자. 프롬프트 수정해줘」(스팸땡초김밥 2판) → --김밥 · 1판(썬 조각만 줄지어) = 단면 밥알이 구슬처럼 「완전 징그럽다」
// ⏩ 정정(08:22) 창업자가 좋다고 한 건 2판이 아니라 «지금 앱 김밥 그림 n3096» 이었다(「위에 잘나왔는데」「이게 진짜 김밥같아」「이거를 그릇에 넣자」)
//    → 김밥은 «앱에 이미 있는 그 레시피 그림»을 참고 그림 ①로 넣고 「음식은 그대로, 접시만 바꿔」로 뽑는다(3판 = 창업자 OK 대기)
const 김밥 = 'Thick gimbap slices piled casually, cut faces showing chunky fillings and real sticky rice, glossy dark seaweed.'
// 🔧 2026-12-30 꼬마김밥(통째)·삼각김밥(김 없음)에는 이 문장을 안 붙인다 — 「썬 조각·까만 김」이 레시피 모양과 어긋난다
const 데침 ='The blanched or boiled vegetables are soft, limp and wilted, gently curving and bending naturally, never stiff or straight like sticks.'   // ➕ 창업자 2026-11-26 「나물류중에 데쳐서 무치는 종류는 부드럽게 그리면 더 좋을 듯해」 → --데침
const 국 ='Green onion is cut on a long diagonal bias into slanted oval slices (Korean eoseut-sseolgi), never round rings.'   // ➕ 창업자 2026-11-26 「파를 어슷썰면 더 좋겠다- 다음에 탕이나 국 뽑을때」 → --국
// ➕ 창업자 2026-11-26 「구슬모양 너무 징그러워」(만능양념간장 다진 양파가 구슬로 나옴) → 끝에 «다진 채소 = 납작한 제각각 조각» 문장
// ➕ 창업자 2026-12-02 「돼지고기 표면이 무늬랑 울퉁불퉁한 모양이 있어서 징그러워」→「프롬프트(고기) 수정해줘」 — 고기 = 매끈한 표면(주름·울퉁불퉁·벌집결 ✗) 문장 추가 (두루치기 흰 그릇 새 판 「2번째꺼조아」)
// ➕ 창업자 2026-11-26 「실제음식처럼 뽑는거 제일 중요. 면이나, 나물류 격자배치금지(손으로 담은 것 처럼) 고기표면에 징그러운(동그란)무늬 금지」
const 끝 = 'Noodles, strands and greens are simply scooped in loose natural clumps, no stacking, no lattice or crisscross, no repeating texture. Anything long and thin (namul, noodles, glass noodles, sprouts, kelp, julienned strips) lies in soft bunches mostly the same way like food set down by hand, never stacked up, never crossing in a grid, net, mesh or crisscross of sticks. Show only this one dish, no side dishes, no extra foods. No disturbing surface patterns on meat, no round spots, dots or circular bumps on the meat surface. Meat pieces have smooth, plain cooked surfaces that look soft and tender, never crinkled, wrinkled, ridged, lumpy, honeycomb-like or bumpy, no rough grainy texture. Chopped or minced vegetables are small flat irregular bits of different sizes, never round beads, balls, pebbles or bubbles packed together. No sesame seeds, no text. The whole dish is fully visible and centered, small in the frame with wide empty white margin on every side.'

// ⛔⛔ [절대원칙 · 창업자 2026-11-29 11:31 「내가 면이랑 밥 프롬프트 줬자나 저장안했어? 그물격자모양금지 손으로담은것처럼. 시오콘부너무두꺼워. 밥알 꽃모양 뭉친모양금지. 실제음식 사직찍은것처럼. 다 절대원칙이야 안지키면 뽑지마」]
//    뿌리 = 플래그(--밥·--나물)를 «내가 손으로» 켜야 해서 빼먹었다(콩나물잡채에 나물 문장 없이 뽑음 → 격자) → 음식 설명 «글자»를 보고 저절로 켠다(끌 수 없다)
//    + 밥은 한 덩어리로 보이게(알갱이·꽃·뭉친 모양 ✗) · 시오콘부는 머리카락처럼 가늘게
const 밥2 = 'The rice looks like one soft glossy mass in a real phone photo, individual grains not visible, no flower, petal, cluster or rosette shapes, no grainy bead texture. The rice surface is smooth and soft like real cooked rice, never bumpy, scaly or studded, never like a pinecone, a scored squid, corn kernels or rows of round pellets.'   // ➕ 창업자 2026-12-03 「밥 프롬프트좀 수정해서 저장해놔. 계속 솔방울 오징어처럼 나오니까」(파인애플 볶음밥 1판 = 알알이 구슬)
// 🍳 볶음밥 = 밥이 «소스에 버무려져» 촉촉하게 엉겨 붙은 모양 — 볶음밥은 알이 살아 있다는 말을 넣으면 알갱이 구슬이 된다(12/03 파인애플 볶음밥 1판)
const 볶음밥 = 'The fried rice looks like real home-cooked fried rice just tossed in a hot pan: cooked rice lightly coated in oil and sauce, loosely scattered on the plate with soft natural unevenness and a gentle oily sheen, a few grains separate and some lying together, never pressed into lumps or a sticky mass, rice never clumps into flower, petal, rosette, cluster or snowflake shapes, never like uniform beads, dots or a repeating pattern, never every grain round and outlined.'   // 🔧 창업자 2026-12-15 「밥종류는 둘다 별로네」(미나리볶음밥 2판 = 떡진 구슬덩이) → 뭉침·끈적 빼고 팬에 볶은 결
const 솥밥 = 'The pot rice (sotbap) looks like real freshly cooked rice from a pot: fluffy and glossy, the surface gently loosened with a rice paddle so it is soft and slightly uneven, rice still holding its shape, never soupy, never mushy or watery, never pressed into a cake, never like uniform beads, dots, a pinecone or a repeating pattern, grains never individually drawn or outlined.'   // ➕ 창업자 2026-12-15 「좋아」(전복솥밥 2판 = 죽 같음 → 솥밥 문장 따로)
const 시오콘부 = 'Shio kombu is thin short dark shreds about 3 mm wide, like real packaged shio kombu, never thick ribbons or wide strips. Each shred is dry and slightly crinkled like kelp stir-fried until all moisture is gone, irregular natural curls, with no ridges, grooves or screw-like spiral pattern on the surface, lightly sprinkled with very fine tiny pale specks of powder, never visible sugar crystals or grains.'   // ➕ 창업자 12:13 「나사모양처럼 균일 … 표면에 모양없이」 · 12:17 실사(마른 결·하얀 가루) + 「설탕 모양없이 작은입자가 흩뿌려지게」 · 레시피 = 꼬독꼬독 볶아 마스코바도 뿌림   // ✍️ 창업자 11:40 「머리카락처럼 가늘게는 아니야 한3mm정도?」
export function 음식프롬프트(음식, { 죽임 = false, 다짐임 = false, 밥임 = false, 국임 = false, 데침임 = false, 나물임 = false, 김밥임 = false, 소면임 = false, 면임 = false } = {}) {
  const 글 = 음식.toLowerCase()
  if (/\brice\b(?! paper)|gimbap|donburi|fried rice/.test(글)) 밥임 = true
  // ⛔ 창업자 2026-11-29 12:15 「내가 말한 모든 규칙은 다 자동으로 적용되게 넣어」 → 손으로 켜던 플래그 전부 글자로 저절로 켠다(끌 수 없다)
  // 🔧 2026-12-30 「not porridge」(죽 아님)를 죽으로 읽어 「죽처럼 부드럽게」 문장이 붙던 것 고침
  if (/(?<!(?:not|no|never) )porridge|\bjuk\b/.test(글)) 죽임 = true
  // 🔧 2026-12-14 「minced garlic」에도 다진고기 문장이 붙어 오이탕탕이에 고기 알갱이가 나왔다 → 고기일 때만
  if (/(minced|ground) (beef|pork|meat|chicken)/.test(글)) 다짐임 = true
  if (/soup|stew|\btang\b|jjigae|jeongol|hot pot|hotpot|broth/.test(글)) 국임 = true
  if (/blanch|boiled|parboil|wilted|steamed greens/.test(글)) 데침임 = true
  if (/gimbap|kimbap/.test(글)) 김밥임 = true
  if (/somen|thin wheat noodle/.test(글)) 소면임 = true
  // 창업자 2026-11-29 12:14 「나물류도 쌓아올리는거 격자 하지말라했자나 제발」 → 채·가닥·시오콘부 더미도 나물 문장(한 더미·엇갈림 금지)
  if (/glass noodle|japchae|namul|muchim|bean sprout|soybean sprout|vermicelli|shredded|julienne|strips|homemade shio kombu/.test(글) && !소면임 && !면임) 나물임 = true
  if (/noodle|pasta|fettuccine|spaghetti|chow mein|udon|ramen/.test(글) && !나물임 && !소면임) 면임 = true
  if (김밥임) 밥임 = true
  return [앞 + 음식.replace(/\.$/, '') + '.', 김밥임 && !/finger-length|triangle|without seaweed/.test(글) ? 김밥 : '', 몸, 죽임 ? 죽 : 밥임 ? (/sotbap|pot rice|솥밥/.test(글) ? 솥밥 : /fried rice|bokkeumbap|볶음밥/.test(글) ? 볶음밥 : 밥 + ' ' + 밥2) : '', 다짐임 ? 다짐 : '', 국임 ? 국 : '', 나물임 ? 나물 : '', 소면임 ? 소면 : 면임 ? 면 : '', 데침임 ? 데침 : '', /shio kombu|kelp/.test(글) ? 시오콘부 : '', 끝].filter(Boolean).join(' ')
}

if (process.argv[1]?.endsWith('음식프롬프트.mjs')) {
  const 인자 = process.argv.slice(2)
  // ➕ 창업자 2026-11-26 「뽑기전에 레시피 확인하고, 데치거나 삶는 나물을 부드럽게 휘게 그려줘」
  //    --레시피 <이름조각> = 레시피를 «열어» 재료·만드는 법을 찍고, 데치·삶 이 있으면 --데침 · 국/탕/찌개면 --국 을 «저절로» 켠다
  const 레i = 인자.indexOf('--레시피')
  if (레i >= 0) {
    const 이름 = 인자.splice(레i, 2)[1]
    const { 레시피들 } = await import('./recipe.mjs')
    const r = 레시피들().find((x) => x.title.includes(이름))
    if (!r) { console.error(`⛔ 레시피 «${이름}» 를 못 찾았다 — 확인하고 뽑는다`); process.exit(1) }
    const 걸음 = (r.steps || []).map((s) => (typeof s === 'string' ? s : s.text || '')).join(' ')
    console.error(`🍳 ${r.title} · ${r.category || ''}\n   재료: ${(r.ingredients || []).map((i) => (typeof i === 'string' ? i : i.name || '')).join(', ')}\n   만드는 법: ${걸음}`)
    // ➕ 창업자 2026-11-29 「레시피와 완성된 모양 확인 후 최대한 비슷하게 이미지를 뽑는다」
    //    (리본 초코 1판 = 접기 전 리본 모양 → 실제 마무리는 접어 감싼 둥근 꾸러미 · 두부 샐러드 1판 = 두부를 데친다는 말에 --데침이 켜져 생양상추가 숨죽음)
    //    → 뽑기 전에 «마지막 걸음 = 완성 모양»을 찍고, 영상이 있으면 영상 마무리 장면과 맞춘다 · 음식 설명엔 완성 모양(모양·담음새·위에 올린 것)을 그대로 쓴다
    const 끝걸음 = (r.steps || []).slice(-2).map((s) => (typeof s === 'string' ? s : s.text || '')).join(' ')
    console.error(`   🎯 완성 모양(마지막 걸음): ${끝걸음}\n   ⛔ 음식 설명이 이 완성 모양·재료와 다르면 뽑지 않는다(레시피에 없는 재료 넣지 않기)`)
    if (/데치|데쳐|삶/.test(걸음) && !/샐러드/.test(r.title) && !인자.includes('--데침')) { 인자.push('--데침'); console.error('   ➕ 데치·삶 있음 → --데침 켬') }
    if (/김밥/.test(r.title) && !인자.includes('--김밥')) { 인자.push('--김밥'); console.error('   ➕ 김밥 → --김밥 켬(안 썬 한 줄 ＋ 조각 셋)') }
    if (/나물|무침|순|국수|면|파스타|채|겉절이/.test(r.title) && !인자.includes('--나물')) { 인자.push('--나물'); console.error('   ➕ 나물·면 요리 → --나물 켬') }
    const 재료글 = (r.ingredients || []).map((i) => (typeof i === 'string' ? i : i.name || '')).join(' ')
    if (/소면|국수/.test(재료글 + r.title) && !인자.includes('--소면')) { 인자.push('--소면'); console.error('   ➕ 소면 → --소면 켬(가늘게 한 다발)') }
    else if (/파스타|면|우동|라면/.test(r.title) && !인자.includes('--면')) { 인자.push('--면'); console.error('   ➕ 굵은 면 → --면 켬') }
    if (/(국|탕|찌개)$/.test(r.title) && !인자.includes('--국')) { 인자.push('--국'); console.error('   ➕ 국물 요리 → --국 켬') }
  }
  // ⛔ 창업자 2026-11-29 12:18 「자동프롬프트 적용할때 레시피 완성모양보고 뽑는거 넣어. 네 맘대로 뽑으면 못뽑도록 해」
  //    → --레시피 없이는 프롬프트를 안 찍는다(레시피 아닌 그림 = --레시피아님 "<이유>") · 찍은 프롬프트엔 표식 문장이 붙고, 훅이 표식 없으면 막는다
  const 아님i = 인자.indexOf('--레시피아님')
  const 아님 = 아님i >= 0 ? 인자.splice(아님i, 2)[1] : null
  if (레i < 0 && !아님) { console.error('⛔ --레시피 <이름> 로 완성 모양을 먼저 연다 (레시피 아닌 그림이면 --레시피아님 "<이유>")'); process.exit(1) }
  const 음식 = 인자.find((x) => !x.startsWith('--'))
  if (!음식) { console.error('쓰는 법: node hankki/scripts/음식프롬프트.mjs "<음식 영어 설명>" [--죽] [--다짐]'); process.exit(1) }
  // 🎫 [창업자 12/02 「완성이미지 확인하고 부합하는 그림」·「내 지시가 없어도 완벽하게」] 레시피 그림은 그림뽑기.mjs 로만(썸네일 확인·그릇·참고·발급) · 여기는 «레시피 아닌» 음식만 발급
  if (레i >= 0) { console.error('⛔ 레시피 그림은 node hankki/scripts/그림뽑기.mjs --레시피 <이름> 로 (완성 이미지 확인 · 그릇·참고 자동 · 발급)'); process.exit(2) }
  const 나온 = 'Not a recipe dish. ' + 음식프롬프트(음식, { 죽임: 인자.includes('--죽'), 다짐임: 인자.includes('--다짐'), 밥임: 인자.includes('--밥'), 국임: 인자.includes('--국'), 데침임: 인자.includes('--데침'), 나물임: 인자.includes('--나물'), 김밥임: 인자.includes('--김밥'), 소면임: 인자.includes('--소면'), 면임: 인자.includes('--면') })
  const { createHash } = await import('node:crypto')
  const { appendFileSync } = await import('node:fs')
  appendFileSync('/tmp/그림뽑기-발급.txt', JSON.stringify({ 때: Date.now(), id: '레시피아님:' + 아님, 해시: createHash('sha1').update(나온.normalize('NFC').replace(/\s+/g, ' ').trim()).digest('hex'), 참고: null }) + '\n')
  console.log(나온)
}
