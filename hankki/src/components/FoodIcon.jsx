// 한끼 브랜드 재료 아이콘 세트 — 앱 쿨톤과 어울리는 채도 낮은 컬러 듀오톤.
// 이름으로 자동 매칭(guessFoodIcon)되거나, 픽커에서 직접 고를 수 있다.
import { PHOTO_FAMILY } from './Stickers' // 🍱 뉴 음식 이모지(다꾸본 완성요리 PNG)도 레시피 아이콘으로 쓸 수 있게
import { ING_RULES, ING_SRC, ingIconOf } from '../data/ingIcons' // 🥕 냉장고·장보기 «재료» 그림 171컷(창업자 2026-08-12)

const I = {
  // ── 곡물·면 ──
  // 🍚 rice(공기밥) = **픽커·자동매칭에서 뺐다**(창업자 2026-07-29 "공기밥은 빼자").
  //    레시피 표지에 흰밥 한 공기가 붙으면 '요리'로 안 보인다.
  //    ⚠️ 그림 정의는 남겨둔다 — 예전에 이 아이콘으로 저장된 레시피·프로필이 깨지면 안 되니까.
  rice: (
    <>
      <path d="M12 24h24a1 1 0 0 1 1 1c0 8-6 14-13 14s-13-6-13-14a1 1 0 0 1 1-1z" fill="#cdbe9a" />
      <ellipse cx="24" cy="24.5" rx="12" ry="3.6" fill="#f2ead6" />
      <path d="M17 20c0 2-1 3-1 4M24 18.5c0 2-1 3-1 4M31 20c0 2-1 3-1 4" stroke="#ddd0ad" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  noodle: (
    <>
      <path d="M10 23.5h28c-.5 8-6.5 14-14 14s-13.5-6-14-14z" fill="#bfc6c1" />
      <ellipse cx="24" cy="23.5" rx="13" ry="4.6" fill="#ecd9a8" />
      <path d="M13.5 22.8c3 1.6 4.6-1 7.2 0s4.2 1.5 6.8 0 4.6 1 6.7 0" stroke="#cbab6a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M18.5 12.5c-1 2 .2 3 1 4M27 11.5c-1 2 .2 3 1 4" stroke="#cdd3ce" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  bread: (
    <>
      <path d="M13 22c0-5 5-8 11-8s11 3 11 8v11a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2z" fill="#cf9a5e" />
      <path d="M13 24h22" stroke="#a5723f" strokeWidth="1.6" />
      <path d="M18 19c0-2 1-3 2-3M24 18c0-2 1-3 2-3" stroke="#efe3cd" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  tteok: (
    <>
      <rect x="12" y="19" width="24" height="10" rx="5" fill="#f1ead6" stroke="#d8c9a6" strokeWidth="1.6" />
      <path d="M20 19v10M28 19v10" stroke="#d8c9a6" strokeWidth="1.4" />
    </>
  ),
  donburi: (
    <>
      <path d="M11 22.5h26c-.3 9-6.3 15-13 15S11.3 31.5 11 22.5z" fill="#c9b892" />
      <ellipse cx="24" cy="22.5" rx="13" ry="4.3" fill="#f2ead6" />
      <path d="M14 21.5c2.5-2 6-3 10-3s7.5 1 10 3c-2.5 1.8-6 2.8-10 2.8s-7.5-1-10-2.8z" fill="#a5643f" />
      <circle cx="24" cy="20.8" r="2.8" fill="#f4ead2" /><circle cx="24" cy="20.8" r="1.5" fill="#c6923f" />
      <path d="M17 19.5c-1-1.5-1.2-2.5-1-3.6M31 19.5c1-1.5 1.2-2.5 1-3.6" stroke="#8fa96a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </>
  ),
  guksu: (
    <>
      <path d="M11 24h26c-.3 8-6 13.5-13 13.5S11.3 32 11 24z" fill="#c6ccc5" />
      <ellipse cx="24" cy="24" rx="12.5" ry="4.2" fill="#ecd9a8" />
      <path d="M14 23.5c3 1.5 4.5-1 7 0s4 1.5 6.5 0 4.5 1 6.5 0" stroke="#cbab6a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M27 23c3.5-4.5 6-8.5 10.5-11.5M30 24.5c3.5-4 6-7 9.5-9" stroke="#a5865c" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M26.5 21.5c2-1.2 4-1 5.5 1" stroke="#d6b877" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </>
  ),
  // ── 채소 ──
  cabbage: (
    <>
      <path d="M24 8c8 3 12 10 12 18 0 7-5 12-12 12s-12-5-12-12c0-8 4-15 12-18z" fill="#93a06e" />
      <path d="M24 10c-4 4-6 9-6 16M24 10c4 4 6 9 6 16M24 11v25" stroke="#eaf0d8" strokeWidth="1.9" fill="none" strokeLinecap="round" />
    </>
  ),
  lettuce: (
    <>
      <path d="M24 12c6-3 12-2 14 2-2 3-2 4 0 7-3 4-9 7-14 7s-11-3-14-7c2-3 2-4 0-7 2-4 8-5 14-2z" fill="#8fa568" />
      <path d="M24 12v14" stroke="#eaf0d8" strokeWidth="1.7" strokeLinecap="round" />
    </>
  ),
  onion: (
    <>
      <path d="M24 13c6 0 11 6 11 13 0 6-5 10-11 10s-11-4-11-10c0-7 5-13 11-13z" fill="#d9b7c4" />
      <path d="M24 10c-2 2-2 4 0 5 2-1 2-3 0-5z" fill="#8fa568" />
      <path d="M19 20c-1 5 0 11 3 15M29 20c1 5 0 11-3 15" stroke="#b98ba0" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </>
  ),
  garlic: (
    <>
      <path d="M24 12.5c-1.3-1.9-.7-3.9 0-4.8.7.9 1.3 2.9 0 4.8z" fill="#b3b087" />
      <path d="M24 13.5c5.6 2 8.6 6.6 8.6 12.6C32.6 32.2 28.6 36.2 24 36.2s-8.6-4-8.6-10.1C15.4 20.1 18.4 15.5 24 13.5z" fill="#efe7d9" stroke="#c7b89e" strokeWidth="1.6" />
      <path d="M24 15v20.6M19.4 18.4c-2.1 4.2-2.1 10.2 0 14.8M28.6 18.4c2.1 4.2 2.1 10.2 0 14.8" stroke="#cabfa6" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  ),
  greenOnion: (
    <>
      <path d="M18 34c-1-8 0-16 3-22M24 35c0-9 1-17 2-23M30 34c1-8 0-15-2-21" stroke="#8fa568" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M20 33c-1-4-1-8 0-11M24 34c0-4 0-8 1-11M28 33c1-4 1-7 0-10" stroke="#eef3e2" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  ),
  potato: (
    <>
      <path d="M13 25c-1-7 4-12 10-11.5 3 .3 4.6 1.6 7.6 1.2 3-.4 5.9 2.3 5.9 6.3 0 7-5 12.5-11 12.5-6.2 0-12.4-2-12.5-8.5z" fill="#c69f6b" />
      <path d="M18 22.5l1.4 1M25 20l1.4 1M22 28l1.4 1M29.5 25.5l1.4 1" stroke="#95703f" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  carrot: (
    <>
      <path d="M29 13c1-3 4-4 7-3-1 3-3 5-6 6z" fill="#7c8a55" />
      <path d="M31 16c3 4 2 12-3 19-4 6-9 8-12 6s-1-9 3-15 9-11 12-10z" fill="#cf8a3e" />
      <path d="M19 27c3 1 4 4 3 7M25 22c3 1 4 4 3 7" stroke="#a86a28" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </>
  ),
  chili: (
    <>
      <path d="M30 14c-1.2.2-2 1.3-2 3-4.5-.4-10 1.8-12.5 6.5-2 3.8-1.4 8 1.6 9.6 3.4 1.8 8-.4 11.5-4.5 3-3.6 4.6-8.4 4-12.4-.3-2-1-2.5-2.6-2.2z" fill="#c0402f" />
      <path d="M28 17c2-.5 3.6-2 4-4.2 1.8.3 3 1.6 3.2 3.6" fill="none" stroke="#7c9a55" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M18 26c1.4 2.8 3.8 4.7 6.6 5.2" fill="none" stroke="#e08475" strokeWidth="1.6" strokeLinecap="round" opacity=".6" />
    </>
  ),
  tomato: (
    <>
      <circle cx="24" cy="27" r="12.5" fill="#cf4f3c" />
      <path d="M24 16c-1.5-3-4.5-4-7-3 1 3 3.5 4 7 3zM24 16c1.5-3 4.5-4 7-3-1 3-3.5 4-7 3zM24 16.5c0-3-1-5.5 0-7.5 1 2 1 4.5 0 7.5z" fill="#7c9a55" />
      <ellipse cx="19.5" cy="23" rx="3.4" ry="2.2" fill="#e07a68" opacity=".55" />
    </>
  ),
  gochujang: (
    <>
      <path d="M13 21h22l-1.8 13.5a3 3 0 0 1-3 2.5H17.8a3 3 0 0 1-3-2.5z" fill="#8a5a38" />
      <ellipse cx="24" cy="21" rx="11" ry="3.6" fill="#b83f2c" />
      <ellipse cx="24" cy="20.5" rx="6.5" ry="2" fill="#9a3222" />
      <path d="M30 17l4-5" stroke="#cbb18d" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="34" cy="12" r="2.4" fill="#cbb18d" />
    </>
  ),
  doenjang: (
    <>
      <path d="M13 21h22l-1.8 13.5a3 3 0 0 1-3 2.5H17.8a3 3 0 0 1-3-2.5z" fill="#8a5a38" />
      <ellipse cx="24" cy="21" rx="11" ry="3.6" fill="#c8a25a" />
      <ellipse cx="24" cy="20.5" rx="6.5" ry="2" fill="#b08a44" />
      <path d="M30 17l4-5" stroke="#cbb18d" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="34" cy="12" r="2.4" fill="#cbb18d" />
    </>
  ),
  cucumber: (
    <>
      <path d="M15 33c-2.5-2.5-2.3-6 .5-8.8l9.7-9.7c2.8-2.8 6.3-3 8.8-.5s2.3 6-.5 8.8l-9.7 9.7c-2.8 2.8-6.3 3-8.8.5z" fill="#6f9a4b" />
      <path d="M33.6 17.2l1.6-1.6M13.4 32.8l-1.6 1.6" stroke="#c7d9a8" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M19 30.5l11.5-11.5" stroke="#9dbd72" strokeWidth="2" strokeLinecap="round" opacity=".6" />
      <circle cx="20.5" cy="27.5" r=".95" fill="#557a37" /><circle cx="24.5" cy="23.5" r=".95" fill="#557a37" /><circle cx="28.5" cy="19.5" r=".95" fill="#557a37" />
    </>
  ),
  mushroom: (
    <>
      <path d="M11 24c0-7 6-12 13-12s13 5 13 12z" fill="#b98a6a" />
      <path d="M20 24v7a4 4 0 0 0 8 0v-7z" fill="#efe3cd" />
      <circle cx="18" cy="20" r="1.6" fill="#e6d3bd" /><circle cx="28" cy="19" r="1.4" fill="#e6d3bd" />
    </>
  ),
  broccoli: (
    <>
      <path d="M16 20a5 5 0 0 1 2-8 5 5 0 0 1 8-2 5 5 0 0 1 8 5 5 5 0 0 1-2 7z" fill="#74855a" />
      <path d="M20 20v10a3 3 0 0 0 6 0V20" fill="#9fae7f" />
    </>
  ),
  beans: (
    <>
      <path d="M15 20c0-4 4-6 8-5s6 4 5 7-4 5-8 4-5-3-5-6z" fill="#8a9a6b" />
      <path d="M24 24c0-4 4-6 7-5s5 4 4 7-4 4-7 3" fill="#a0af80" />
    </>
  ),
  kimchi: (
    <>
      <path d="M24 9c7 3 11 9 11 17 0 7-5 11-11 11s-11-4-11-11c0-8 4-14 11-17z" fill="#c24a30" />
      <path d="M24 11c-3.6 4-5.6 9-5.6 15M24 11c3.6 4 5.6 9 5.6 15M24 12v24" stroke="#eddca0" strokeWidth="1.9" fill="none" strokeLinecap="round" />
      <path d="M18.5 21c1.6 1.6 2.6 5 2.6 9.5M29.5 21c-1.6 1.6-2.6 5-2.6 9.5" stroke="#a83b26" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    </>
  ),
  sprout: (
    <>
      <path d="M20 36c-2-7-3-13-4-17M24 37c0-7 0-13 0-18M28 36c2-7 3-12 4-16" stroke="#eee6cf" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <ellipse cx="15.5" cy="17" rx="3" ry="2.2" transform="rotate(-20 15.5 17)" fill="#d3b455" />
      <ellipse cx="24" cy="15" rx="3" ry="2.2" fill="#d3b455" />
      <ellipse cx="32.5" cy="18" rx="3" ry="2.2" transform="rotate(20 32.5 18)" fill="#d3b455" />
    </>
  ),
  pepper: (
    <>
      <path d="M18 18c-2 3-2 8 0 12 1.5 3 3.5 4 4 6 .3 1.5 3.7 1.5 4 0 .5-2 2.5-3 4-6 2-4 2-9 0-12-1.5-2.2-4-2.5-6-1-2-1.5-4.5-1.2-6 1z" fill="#d8a83e" />
      <path d="M23 17c0-2.5.5-4 2.5-4.5" stroke="#7c9a55" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M24 20v14" stroke="#e6bd68" strokeWidth="1.4" opacity=".5" />
    </>
  ),
  eggplant: (
    <>
      <path d="M30 14c3 1 5 4 4 8-1.5 6-7 13-14 13-4 0-7-3-6-7 1.5-6 8-13 14-14 .7-.1 1.4-.1 2 0z" fill="#7a5a86" />
      <path d="M30 14c1-2.5 3.5-3.5 6-3-.3 2.6-2.2 4.4-4.8 4.8" fill="none" stroke="#7c9a55" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M20 30c1.5 1.5 4 2 6.5 1" stroke="#9c7ba8" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".6" />
    </>
  ),
  corn: (
    <>
      <path d="M24 11c4.5 0 7.5 5 7.5 12s-3 13-7.5 13-7.5-6-7.5-13 3-12 7.5-12z" fill="#e6c24c" />
      <path d="M18 17h12M17.5 21h13M17.5 25.5h13M18 30h12" stroke="#cba62f" strokeWidth="1.2" />
      <path d="M22 13v21M26 13v21" stroke="#cba62f" strokeWidth="1.1" opacity=".7" />
      <path d="M17 19c-3-.5-5-2.5-5.5-5.5 3-.3 5.3.8 6.5 3z" fill="#88a557" />
    </>
  ),
  radish: (
    <>
      <path d="M19 19c-1.5 4-1 9 2 12.5 3 3.5 7 3.5 10 0 3-3.5 3.5-8.5 2-12.5-1.4-3.6-4-5-6.9-5s-5.6 1.4-7.1 5z" fill="#f1f2ed" stroke="#d7dbd2" strokeWidth="1.2" />
      <path d="M22 16c-1.5-2.5-3.5-3.5-6.5-3 .8 3 2.6 4.4 5.2 4.6M26 16c1.5-2.5 3.5-3.5 6.5-3-.8 3-2.6 4.4-5.2 4.6M24 16c-.3-3 .6-5 2.6-6.2" stroke="#7c9a55" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </>
  ),
  // ── 과일 ──
  apple: (
    <>
      <path d="M24 16c3-2 8-2 10 2 3 5 1 14-3 18-2 2-3 1-7 1s-5 1-7-1c-4-4-6-13-3-18 2-4 7-4 10-2z" fill="#c65a4a" />
      <path d="M24 16c0-3 1-5 3-6" stroke="#7c8a55" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </>
  ),
  banana: (
    <>
      <path d="M15 15c1 10 8 18 17.5 18.8 2.6.2 3.8-1.2 2.8-3-.6-1-1.6-1-3-1.2-7.5-1-13.3-7.3-14.3-15.6-.2-1.8-.8-2.6-2-2.4-1 .2-1.2 1.4-1 3.4z" fill="#dcb43f" />
      <path d="M15 15c-.3-2 .8-3 2-2.8M35.3 30.8c1 1.8-.2 3.2-2.8 3" stroke="#9c7c34" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M19 18c1.4 6.5 6.6 11.4 12.6 13" stroke="#ecd071" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".55" />
    </>
  ),
  strawberry: (
    <>
      <path d="M24 17c6 0 11 3 11 8 0 6-6 11-11 11s-11-5-11-11c0-5 5-8 11-8z" fill="#c15044" />
      <path d="M18 15c2 2 4 2 6 2s4 0 6-2c-1 3-3 4-6 4s-5-1-6-4z" fill="#7c8a55" />
      <circle cx="20" cy="25" r="1" fill="#f1ead6" /><circle cx="27" cy="24" r="1" fill="#f1ead6" /><circle cx="24" cy="30" r="1" fill="#f1ead6" />
    </>
  ),
  grape: (
    <>
      <g fill="#8f7ba0">
        <circle cx="20" cy="22" r="4" /><circle cx="28" cy="22" r="4" /><circle cx="24" cy="28" r="4" /><circle cx="18" cy="29" r="4" /><circle cx="30" cy="29" r="4" /><circle cx="24" cy="35" r="4" />
      </g>
      <path d="M24 18c0-3 2-5 5-6" stroke="#7c8a55" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  ),
  lemon: (
    <>
      <path d="M14 26c0-6 5-11 11-11 5 0 10 3 11 8 1 6-4 12-11 12-6 0-11-4-11-9z" fill="#d8b84a" />
      <path d="M34 22l3-2M12 28l-3 2" stroke="#c2a23c" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  orange: (
    <>
      <circle cx="24" cy="26" r="12" fill="#d98a3e" />
      <path d="M24 14c-2-2-2-4 0-5 2 1 2 3 0 5z" fill="#7c8a55" />
      <circle cx="24" cy="26" r="4" fill="#e5a45c" opacity=".6" />
    </>
  ),
  avocado: (
    <>
      <path d="M24 12c6 0 10 6 10 13s-4 12-10 12-10-5-10-12 4-13 10-13z" fill="#7c8a55" />
      <path d="M24 18c4 0 6 4 6 8s-2 7-6 7-6-3-6-7 2-8 6-8z" fill="#d8c98a" />
      <circle cx="24" cy="27" r="3.4" fill="#9c6f45" />
    </>
  ),
  // ── 고기·해산물 ──
  beef: (
    <>
      <path d="M16 12.5c8-2.4 16-1 19.5 3.2 3 3.6 2.4 8.4-2.6 11.4-6.5 3.9-15.7 4-20.6-1-3-3.1-2.6-8.2 1-11 .8-.6 1.7-1.2 2.7-1.6z" fill="#c15a48" />
      <path d="M17.5 15c5.5-1.3 11-.4 14.3 2.5" stroke="#f1e3d3" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".9" />
      <path d="M13.2 31.4c-2.7.5-5.3-.5-6-2.9-.6-2.2.8-4.1 3-4.5.9 2.7 1.8 5.1 3 7.4z" fill="#f4ecda" stroke="#dac7a9" strokeWidth="1.2" />
      <path d="M22.5 19.6c2.4 1.1 3.7 3.5 3.8 6.7M28.2 19c1.8 1.3 2.6 3.3 2.6 5.7" stroke="#dd8574" strokeWidth="1.7" fill="none" strokeLinecap="round" />
    </>
  ),
  pork: (
    <>
      <path d="M12 19c0-1.5 1.2-2.6 2.8-2.4 6 .9 12.4.9 18.4 0 1.6-.2 2.8.9 2.8 2.4v10c0 1.5-1.2 2.6-2.8 2.4-6-.9-12.4-.9-18.4 0C13.2 31.6 12 30.5 12 29z" fill="#dca9a1" />
      <path d="M13.2 21.6c6-.7 15.6-.7 21.6 0M13.2 25c6-.7 15.6-.7 21.6 0M13.2 28.4c6-.7 15.6-.7 21.6 0" stroke="#f3e6da" strokeWidth="1.9" strokeLinecap="round" />
    </>
  ),
  chicken: (
    <>
      {/* 뼈(다리) — 톤다운해서 살코기 옆에서 하얗게 안 튀게 */}
      <path d="M21.5 26.5l-6.5 7" stroke="#e7dac0" strokeWidth="4.6" strokeLinecap="round" />
      <circle cx="14.2" cy="34" r="3" fill="#e7dac0" stroke="#d3c3a2" strokeWidth="0.8" />
      <circle cx="17.4" cy="30.8" r="2.4" fill="#e7dac0" stroke="#d3c3a2" strokeWidth="0.8" />
      {/* 살코기 — 상단 뾰족한 뿔을 둥글게 다듬음 */}
      <path d="M31 14.5c3.2 2.8 3.8 7.6 1.4 11.2-1.8 2.7-5 3.8-8 2.9-2.3-.7-4.4.2-5.8 2.1-1.1 1.5-3.3.8-3.2-1.1.2-4.2 2.3-7.8 5.9-9.9 1.6-.9 2.5-2 3-3.4C25 10 29 10 31 14.5z" fill="#d0a066" />
    </>
  ),
  egg: (
    <>
      <path d="M24 9c6.5 0 11.5 9.5 11.5 17A11.5 11.5 0 1 1 12.5 26C12.5 16.5 17.5 9 24 9z" fill="#f3ead7" stroke="#cbb187" strokeWidth="1.8" />
      <circle cx="24" cy="27" r="5.5" fill="#c6923f" /><circle cx="22" cy="25" r="2" fill="#eec269" />
    </>
  ),
  fish: (
    <>
      <path d="M8 24c5-7 12-10 18-10 5 0 9 3 12 5-2 3-3 4-3 5s1 2 3 5c-3 2-7 5-12 5-6 0-13-3-18-10z" fill="#8aa0a8" />
      <path d="M38 19c2 2 3 4 3 5s-1 3-3 5" fill="#728a92" />
      <circle cx="17" cy="23" r="1.8" fill="#eef1f0" />
      <path d="M22 20c3 3 3 5 0 8" stroke="#728a92" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </>
  ),
  shrimp: (
    <>
      <path d="M32 15c-8-1-18 3-19 12-.4 4 2 7 6 7 8 0 15-6 16-14" fill="#d98a6a" />
      <path d="M13 27c-2 1-4 0-4-2M32 15c2-1 4 0 4 2" stroke="#b56a4a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="30" cy="19" r="1.4" fill="#6b4f3a" />
    </>
  ),
  squid: (
    <>
      <path d="M24 9c4 0 6.5 3.5 6.5 9 0 4-1 7-1 9.5h-11c0-2.5-1-5.5-1-9.5C17.5 12.5 20 9 24 9z" fill="#e0a892" />
      <circle cx="21" cy="18" r="1.4" fill="#6b4f3a" /><circle cx="27" cy="18" r="1.4" fill="#6b4f3a" />
      <path d="M19 27c-1 4-2 7-3 9M22 27.5c-.5 4-1 7-1.5 9.5M26 27.5c.5 4 1 7 1.5 9.5M29 27c1 4 2 7 3 9" stroke="#d49a84" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  clam: (
    <>
      <path d="M24 33c-9 0-15-7-14-15 0-1.2 1-2 2.2-1.8 8 1.4 15.6 1.4 23.6 0C37 16 38 16.8 38 18c1 8-5 15-14 15z" fill="#e6c8a0" />
      <path d="M24 33V18M18 32c-1-5-2-9-3-13M30 32c1-5 2-9 3-13" stroke="#cba876" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M13 17c3-2.5 6-3.5 11-3.5s8 1 11 3.5" fill="#d8b488" />
    </>
  ),
  // ── 유제품 ──
  milk: (
    <>
      <path d="M18 17.5l6-7.5 6 7.5v17a2.2 2.2 0 0 1-2.2 2.2H20.2a2.2 2.2 0 0 1-2.2-2.2z" fill="#eef1ee" stroke="#cfd6d1" strokeWidth="1.3" />
      <path d="M18 17.5h12" stroke="#cfd6d1" strokeWidth="1.3" />
      <path d="M24 10v7.5" stroke="#cfd6d1" strokeWidth="1.3" />
      <rect x="18" y="23.5" width="12" height="6.5" fill="#8fb0bd" />
      <path d="M24 25c1.4 1.7 2.1 2.9 2.1 3.8a2.1 2.1 0 0 1-4.2 0c0-.9.7-2.1 2.1-3.8z" fill="#eef1ee" />
    </>
  ),
  cheese: (
    <>
      <path d="M10 22l24-6v18a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z" fill="#d8a23c" />
      <path d="M10 22l24-6-2 6z" fill="#e8bd6a" />
      <circle cx="18" cy="30" r="2" fill="#efe3cd" /><circle cx="26" cy="28" r="1.6" fill="#efe3cd" />
    </>
  ),
  butter: (
    <>
      <path d="M12 22.5l6-3.5 12 2-6 3.5z" fill="#f2e0a2" />
      <path d="M12 22.5l12 2v10.5l-12-2z" fill="#e6c76c" />
      <path d="M24 24.5l6-3.5v10.5l-6 3.5z" fill="#d6b356" />
      <path d="M15 26l6 1M15 29l6 1" stroke="#d8b85c" strokeWidth="1.1" strokeLinecap="round" opacity=".7" />
    </>
  ),
  // ── 조미료·액체 ──
  soy: (
    <>
      <rect x="20" y="6" width="8" height="5" rx="1.6" fill="#6b4f3a" />
      <path d="M21 11h6v3l3.4 5v17a3 3 0 0 1-3 3h-6.8a3 3 0 0 1-3-3V19l3.4-5z" fill="#8a5a2f" />
      <rect x="17.6" y="26" width="12.8" height="10.5" rx="2.4" fill="#efe3cd" />
      <rect x="20" y="29.5" width="8" height="1.8" rx=".9" fill="#b1926a" />
    </>
  ),
  soyLong: (
    <>
      <rect x="21.5" y="5" width="5" height="4" rx="1" fill="#6b4f3a" />
      <path d="M22 9h4v8h1l2 4v14a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3V21l2-4h1z" fill="#7c5a3d" />
      <rect x="18.5" y="25" width="11" height="9" rx="1.8" fill="#efe3cd" />
      <rect x="21" y="28.5" width="6" height="1.6" rx=".8" fill="#b1926a" />
    </>
  ),
  sesameOil: (
    <>
      <rect x="21.5" y="5" width="5" height="4" rx="1" fill="#6b4f3a" />
      <path d="M22 9h4v8h1l2 4v14a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3V21l2-4h1z" fill="#b5832f" />
      <rect x="18.5" y="25" width="11" height="9" rx="1.8" fill="#efe3cd" />
      <rect x="21" y="28.5" width="6" height="1.6" rx=".8" fill="#b1926a" />
    </>
  ),
  vinegar: (
    <>
      <rect x="21" y="6" width="6" height="4" rx="1" fill="#8a9a6b" />
      <path d="M22 10h4v5l3 4v14a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3V19l3-4z" fill="#eef1ea" stroke="#d3d9cf" strokeWidth="1.2" />
      <path d="M19 24h10v9a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2z" fill="#dbe5c4" />
      <rect x="20.5" y="21" width="7" height="3.4" rx="1" fill="#cfd8b8" />
    </>
  ),
  fishSauce: (
    <>
      <rect x="21" y="6" width="6" height="4" rx="1" fill="#6b4f3a" />
      <path d="M22 10h4v5l3 4v14a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3V19l3-4z" fill="#b8823a" />
      <rect x="18.5" y="24" width="11" height="9" rx="1.8" fill="#efe3cd" />
      <path d="M21 28.5c1.5-1.5 3.5-1.5 5 0-1.5 1.5-3.5 1.5-5 0z" fill="#b8823a" />
      <path d="M26.2 28.5l2-1.2v2.4z" fill="#b8823a" />
    </>
  ),
  jar: (
    <>
      <rect x="16" y="9" width="16" height="5" rx="1.6" fill="#6b4f3a" />
      <path d="M16 14h16v20a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3z" fill="#a5643f" />
      <rect x="18.5" y="20" width="11" height="12" rx="2" fill="#efe3cd" />
    </>
  ),
  salt: (
    <>
      <path d="M18 16h12l1 6c1 5 1 11 0 15a1 1 0 0 1-1 1H18a1 1 0 0 1-1-1c-1-4-1-10 0-15z" fill="#eef1ee" stroke="#cdd3cf" strokeWidth="1.2" />
      <rect x="19" y="12" width="10" height="5" rx="1.4" fill="#9aa6a2" />
      <path d="M22 14h.01M26 14h.01" stroke="#6b7570" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  oil: (
    <>
      <path d="M21 8h6v4l4 6v16a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V18l4-6z" fill="#c9a24a" opacity=".9" />
      <path d="M20 22h8v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" fill="#d8b24a" />
      <rect x="22" y="6" width="4" height="3" rx="1" fill="#6b4f3a" />
    </>
  ),
  honey: (
    <>
      <path d="M17 21h14v12a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3z" fill="#e3a530" />
      <path d="M18 25.5c3.5 1 8.5 1 12 0v6a1.5 1.5 0 0 1-1.2 1.5c-3.2.6-6.4.6-9.6 0A1.5 1.5 0 0 1 18 31.5z" fill="#d0902a" opacity=".55" />
      <path d="M15.8 17.5h16.4l-1.2 3.6H17z" fill="#bf8420" />
      <path d="M31 10l-6 10.5" stroke="#9a713d" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24.4" cy="21.2" r="2.6" fill="#c99b45" />
    </>
  ),
  coffee: (
    <>
      <path d="M13 18h20v7a10 10 0 0 1-20 0z" fill="#8a6a4a" />
      <path d="M33 20h3a4 4 0 0 1 0 8h-3" fill="none" stroke="#8a6a4a" strokeWidth="2.4" />
      <path d="M18 12c0 2-1 3-1 4M24 12c0 2-1 3-1 4" stroke="#c9b89a" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  water: (
    <>
      <path d="M24 9c5 8 9 13 9 18a9 9 0 1 1-18 0c0-5 4-10 9-18z" fill="#9fb6bd" />
      <path d="M20 27c0 3 2 5 4 5" stroke="#e6eff1" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  // ── 기타 ──
  tofu: (
    <>
      <path d="M12 20l12-5 12 5-12 5z" fill="#f1ead6" />
      <path d="M12 20v9l12 5V25z" fill="#e3d8bd" />
      <path d="M36 20v9l-12 5V25z" fill="#d8cbac" />
    </>
  ),
  seaweed: (
    <>
      <rect x="14" y="12" width="20" height="24" rx="3" fill="#40473f" />
      <path d="M18 16v16M24 16v16M30 16v16" stroke="#5a6355" strokeWidth="1.2" />
    </>
  ),
  nuts: (
    <>
      <path d="M17 18c0-4 3-6 7-6s7 2 7 6c0 6-3 14-7 14s-7-8-7-14z" fill="#b98a5a" />
      <path d="M24 14v16" stroke="#8a6540" strokeWidth="1.5" />
    </>
  ),
  // ── 요리(카테고리) ──
  salad: (
    <>
      <path d="M10 24h28c0 8-6 13-14 13s-14-5-14-13z" fill="#d6dcd3" />
      <path d="M10 24h28" stroke="#c3cabf" strokeWidth="1.4" />
      <path d="M15 22c2-4 5-6 9-6M22 22c2-4 5-6 9-5" stroke="#a7c07e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M14 23c2-3 5-4 8-4 2 0 3 1 3 3" fill="#8fa96a" />
      <circle cx="19" cy="21.5" r="2.3" fill="#a5553f" /><circle cx="29" cy="22" r="1.9" fill="#c6923f" />
    </>
  ),
  soup: (
    <>
      <path d="M11 23.5h26c-.4 8-6.4 13.5-13 13.5S11.4 31.5 11 23.5z" fill="#cdd3ce" />
      <ellipse cx="24" cy="23.5" rx="12.5" ry="4" fill="#e5d3ac" />
      <circle cx="20" cy="23" r="1.2" fill="#8fa96a" /><circle cx="27" cy="24" r="1" fill="#a5553f" />
      <path d="M31 20l6-5" stroke="#b0987a" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M18 14c-1 2 .2 3 1 4M27 13c-1 2 .2 3 1 4" stroke="#cdd3ce" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  stew: (
    <>
      <path d="M12 22h24l-1.5 11a4 4 0 0 1-4 3.5H17.5a4 4 0 0 1-4-3.5z" fill="#7c5240" />
      <path d="M9 21h30v2.2a1.6 1.6 0 0 1-1.6 1.6H10.6A1.6 1.6 0 0 1 9 23.2z" fill="#684433" />
      <ellipse cx="24" cy="21.4" rx="12" ry="2.8" fill="#984836" />
      <circle cx="20" cy="21" r="1.5" fill="#ab5c42" /><circle cx="27.5" cy="21.6" r="1.2" fill="#ab5c42" />
      <path d="M19 14c-1 2 .2 3.4 1 4.4M28 13c-1 2 .2 3.4 1 4.4" stroke="#cdd3ce" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  stirfry: (
    <>
      <circle cx="22" cy="26" r="12" fill="#57534e" />
      <circle cx="22" cy="25" r="9.3" fill="#7c6a52" />
      <path d="M34 24.5h8.5a1.5 1.5 0 0 1 0 3H34" fill="none" stroke="#57534e" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="19" cy="24" r="1.8" fill="#a5553f" /><circle cx="25" cy="26" r="1.6" fill="#8fa96a" /><circle cx="22.5" cy="22" r="1.5" fill="#c6923f" />
    </>
  ),
  stirfryspicy: (
    <>
      <path d="M15 31c-2-2.5-1.1-5 .1-6.4.5 1.9 1.7 2.3 2.1.8 1 1.7.6 3.9-.8 5.6z" fill="#cb8c3d" />
      <path d="M28.5 31.4c-2.1-2.7-1.1-5.4.2-6.9.5 2 1.9 2.4 2.3.9 1.1 1.9.6 4.2-1 6z" fill="#cb8c3d" />
      <path d="M21.7 32.6c-2.3-2.9-1.2-6 .2-7.5.6 2.3 2 2.7 2.5 1 1.2 2.1.6 4.6-1.1 6.5z" fill="#dc4a2b" />
      <circle cx="22" cy="24" r="10.4" fill="#57534e" />
      <circle cx="22" cy="23.2" r="8" fill="#b5472f" />
      <path d="M32.4 22.8h7.9a1.4 1.4 0 0 1 0 2.8h-7.9" fill="none" stroke="#57534e" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="19" cy="23" r="1.4" fill="#cd9c46" /><circle cx="24.6" cy="24" r="1.3" fill="#f0d0a0" />
      <path d="M20.5 15.6c3-.7 5.2.6 6.6 2.4-2.2.7-4.7.2-6.8-1.1z" fill="#cf3b28" />
      <path d="M20.2 14.9c.8-.2 1.3.2 1.2 1l-1 .2z" fill="#6f9a4a" />
    </>
  ),
  stirfryveg: (
    <>
      <circle cx="21.5" cy="26.5" r="10.2" fill="#57534e" />
      <circle cx="21.5" cy="25.8" r="7.8" fill="#3f3a34" />
      <path d="M31.7 25.2h7.9a1.4 1.4 0 0 1 0 2.8h-7.9" fill="none" stroke="#57534e" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M12.5 26c1.4-5.3 4.8-8.1 9-8.1s7.6 2.8 9 8.1z" fill="#6f8a4e" />
      <circle cx="16.6" cy="22.1" r="2.3" fill="#8fb060" /><circle cx="21.3" cy="19.8" r="2.6" fill="#7ea24a" /><circle cx="26" cy="22.1" r="2.3" fill="#8fb060" />
      <circle cx="18.8" cy="24.6" r="1.4" fill="#e08a3a" /><circle cx="24" cy="24.8" r="1.3" fill="#d15a44" />
      <path d="M21.3 18.6c0-2.4 1-4 2.2-4.9" stroke="#7ea24a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </>
  ),
  pot: (
    <>
      <path d="M13 24h22l-1 8.5a4 4 0 0 1-4 3.5H18a4 4 0 0 1-4-3.5z" fill="#8a8f93" />
      <path d="M11 21.4h26v2.2a1.5 1.5 0 0 1-1.5 1.5h-23A1.5 1.5 0 0 1 11 23.6z" fill="#6f757a" />
      <path d="M11 22.4H7.4a1.6 1.6 0 0 1 0-3.2H11M37 22.4h3.6a1.6 1.6 0 0 0 0-3.2H37" fill="none" stroke="#6f757a" strokeWidth="2.3" strokeLinecap="round" />
      <ellipse cx="24" cy="19.2" rx="9.5" ry="2.2" fill="#9aa0a4" />
      <rect x="22.4" y="15.2" width="3.2" height="2.6" rx="1.3" fill="#6f757a" />
      <path d="M18.5 16.6c-.8 1.6.2 2.7.9 3.6M27.5 16.2c-.8 1.6.2 2.7.9 3.6" stroke="#cdd3ce" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </>
  ),
  spicybowl: (
    <>
      <path d="M11 23.5h26c-.4 8-6.4 13.5-13 13.5S11.4 31.5 11 23.5z" fill="#cdd3ce" />
      <ellipse cx="24" cy="23.5" rx="12.5" ry="4" fill="#984836" />
      <circle cx="19.5" cy="23.2" r="1.3" fill="#e0663f" /><circle cx="27" cy="24" r="1.1" fill="#7f9a5c" /><circle cx="23.5" cy="24.4" r="1.1" fill="#cd9c46" />
      <path d="M20 15.4c3.1-.7 5.4.7 6.9 2.6-2.3.7-5 .1-7.2-1.3z" fill="#cf3b28" />
      <path d="M19.7 14.6c.9-.3 1.5.2 1.3 1.1l-1.1.2z" fill="#6f9a4a" />
    </>
  ),
  grill: (
    <>
      <path d="M14 18c6-2 14-2 20 0 2 .7 3 2 2.5 3.8l-1.5 6c-.5 2-2 3.2-4 3.4-4.5.5-9.5.5-14 0-2-.2-3.5-1.4-4-3.4l-1.5-6C11 20 12 18.7 14 18z" fill="#a5643f" />
      <path d="M18 19.5v13M24 18.8v14.4M30 19.5v13" stroke="#66401f" strokeWidth="1.6" opacity=".5" />
      <path d="M14.5 24h19" stroke="#66401f" strokeWidth="1.6" opacity=".5" />
    </>
  ),
  fried: (
    <>
      <path d="M16 20c-2-3 0-7 4-7 2 0 3 .8 4 .8s2-.8 4-.8c4 0 6 3.5 4.5 6.5 2.5 1 3 4 1 6 .5 3-2.5 5.5-6 5.5-1.5 1.8-5.5 1.8-7 0-3.5 0-6.5-2.5-6-5.5-2-2-1.5-5 1.5-6z" fill="#d9a548" />
      <circle cx="20" cy="21" r="1.1" fill="#b7842a" /><circle cx="26" cy="20.5" r="1.1" fill="#b7842a" /><circle cx="23" cy="25" r="1.1" fill="#b7842a" /><circle cx="28" cy="25.5" r="1.1" fill="#b7842a" /><circle cx="18.5" cy="26" r="1.1" fill="#b7842a" />
    </>
  ),
  dessert: (
    <>
      <path d="M24 14l11 20H13z" fill="#f2dab4" />
      <path d="M18.5 23.5h11M16 28h16" stroke="#e0a88a" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="15.5" r="2.4" fill="#c8503f" />
    </>
  ),
  icecream: (
    <>
      {/* 요거트 소프트 스월 */}
      <path d="M15 21.5c0-3 2-4.6 4.5-4.6-.4-2.2 1.6-3.9 4.5-3.9s4.9 1.7 4.5 3.9c2.5 0 4.5 1.6 4.5 4.6z" fill="#f5efe4" />
      <path d="M18.5 20.4c1-1.2 2.6-1.9 5.5-1.9s4.5.7 5.5 1.9" fill="none" stroke="#e6d7c0" strokeWidth="1.3" strokeLinecap="round" />
      {/* 토핑 */}
      <circle cx="24" cy="11.6" r="2.2" fill="#d47f6c" />
      {/* 컵 */}
      <path d="M14 21.5h20l-2.1 15c-.25 2-1.95 3.5-3.95 3.5h-7.9c-2 0-3.7-1.5-3.95-3.5z" fill="#e7d9bf" />
      <path d="M15.2 27h17.6" stroke="#d3c1a0" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  seafood: (
    <>
      <ellipse cx="24" cy="31" rx="15" ry="4.5" fill="#d5dbd4" />
      <ellipse cx="24" cy="30" rx="11.5" ry="3.2" fill="#eef1ec" />
      <path d="M30 18c-7-.7-14 3-14.5 8.5-.2 2.6 1.6 4.4 4.2 4.4 5.6 0 10.6-4.4 11.3-9.4" fill="#dd9070" />
      <path d="M15.8 27.5c-1.4.7-2.8 0-2.8-1.5M30 18c1.4-.7 2.8 0 2.8 1.5" stroke="#c17a5a" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      <circle cx="27.5" cy="21" r="1.1" fill="#6b4f3a" />
    </>
  ),
  bibimbap: (
    <>
      <path d="M10 23h28c0 8-6 14-14 14s-14-6-14-14z" fill="#c6ccc5" />
      <ellipse cx="24" cy="23" rx="13" ry="4.6" fill="#f2ead6" />
      <path d="M11.5 24c1.5-2.5 4-3.8 7-4" stroke="#8fa96a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M15 27.5c2-1.5 5-2 8-1.8" stroke="#a5553f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M25 26c2.5-.4 5.5 0 8 1.2" stroke="#bf873c" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M29 24c2-1 4-1.8 6.5-2" stroke="#8a6a4a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="24.5" r="3" fill="#f4ead2" /><circle cx="24" cy="24.5" r="1.6" fill="#c6923f" />
    </>
  ),
  gimbap: (
    <>
      <circle cx="30" cy="26" r="8.5" fill="#3d473a" />
      <circle cx="30" cy="26" r="6.4" fill="#f1e9d5" />
      <circle cx="30" cy="26" r="1.8" fill="#8fa96a" />
      <circle cx="28" cy="24.5" r="1.2" fill="#a5553f" /><circle cx="32" cy="24.5" r="1.2" fill="#bf873c" /><circle cx="30" cy="28.5" r="1.2" fill="#c6923f" />
      <circle cx="18" cy="23" r="10" fill="#3d473a" />
      <circle cx="18" cy="23" r="7.6" fill="#f2ead6" />
      <circle cx="18" cy="23" r="2.3" fill="#c6923f" />
      <circle cx="14.8" cy="21" r="1.5" fill="#a5553f" /><circle cx="21.2" cy="21" r="1.5" fill="#8fa96a" /><circle cx="15.5" cy="25.5" r="1.5" fill="#bf873c" /><circle cx="21" cy="25.5" r="1.5" fill="#6b8a4a" />
    </>
  ),
  sushi: (
    <>
      <ellipse cx="24" cy="29" rx="13" ry="6" fill="#f2ead6" stroke="#e2d7ba" strokeWidth="1" />
      <path d="M11.5 25c2-3 7-4.5 12.5-4.5s10.5 1.5 12.5 4.5c1.2 1.8 0 3.3-2 3.5-7 .7-14 .7-21 0-2-.2-3.2-1.7-2-3.5z" fill="#e0906c" />
      <path d="M13 24.5c3.5 1.5 18 1.5 22 0" stroke="#eeb499" strokeWidth="1.4" fill="none" opacity=".7" />
      <rect x="21" y="21.5" width="6" height="10.5" rx="1" fill="#3d473a" />
    </>
  ),
  pasta: (
    <>
      <ellipse cx="24" cy="31" rx="16" ry="4.5" fill="#d8ded7" />
      <ellipse cx="24" cy="30" rx="12.5" ry="3.4" fill="#eef1ec" />
      <path d="M13 28c3-6 8-9 14-9 4 0 7 1 9 3M14 30c2-5 7-8 13-8M16 31.5c2-4 6-6 11-6.5M13 26c1-2 3-4 6-5" stroke="#d6b877" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="27" cy="25.5" r="2.6" fill="#984836" />
    </>
  ),
  // ── 쇼핑 ──
  bag: (
    <>
      <path d="M19 16v-1a5 5 0 0 1 10 0v1" fill="none" stroke="#9c6038" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M14.5 17h19l-1.4 20a2.2 2.2 0 0 1-2.2 2H18.1a2.2 2.2 0 0 1-2.2-2z" fill="#c68a52" />
      <path d="M14.5 17h19l-.4 5H14.9z" fill="#b0723f" />
    </>
  ),
  cart: (
    <>
      <path d="M12 15h4l3 16h13l3-11H19" fill="none" stroke="#7c5a3d" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="36" r="2.4" fill="#c68a52" /><circle cx="30" cy="36" r="2.4" fill="#c68a52" />
    </>
  ),
  store: (
    <>
      <path d="M13 20h22v15a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2z" fill="#cf9a5e" />
      <path d="M12 14h24l2 6H10z" fill="#9c7a4e" />
      <rect x="20" y="26" width="8" height="11" rx="1" fill="#efe3cd" />
    </>
  ),
  box: (
    <>
      <path d="M24 12l11 5v14l-11 5-11-5V17z" fill="#cf9a5e" />
      <path d="M24 12l11 5-11 5-11-5z" fill="#e0bd8a" />
      <path d="M24 22v14" stroke="#9c7a4e" strokeWidth="1.6" /><path d="M13 17l11 5 11-5" fill="none" stroke="#9c7a4e" strokeWidth="1.6" />
    </>
  ),
  basket: (
    <>
      <path d="M18 19c0-5 2.5-8 6-8s6 3 6 8" fill="none" stroke="#9c6038" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M11 19h26l-2.6 15a3 3 0 0 1-3 2.5H16.6a3 3 0 0 1-3-2.5z" fill="#c68a52" />
      <path d="M11 19h26l-.5 3.4H11.5z" fill="#a86b45" />
      <path d="M18 23.5v12M24 23.5v12.5M30 23.5v12" stroke="#a86b45" strokeWidth="1.3" opacity=".55" />
      <path d="M13.4 27.5h21.2M14 32h20" stroke="#a86b45" strokeWidth="1.3" opacity=".55" />
    </>
  ),
  // 기본 — 제목에서 요리를 못 알아냈을 때 붙는 그림. 「아직 안 정해졌다」는 뜻이다.
  //
  // ⛔⛔ [2026-08-21 창업자 제보] 옛 그림은 **베이지 동그라미에 ✕(가위표)** 였다.
  //    📮 창업자가 링크로 담은 레시피를 보고 짚었다 — 썸네일이 ✕ 로 떠 있었다.
  //    ⭐ ✕ 는 세상 어디서나 **「없음·실패·닫기」**다. 그래서 유저는 「그림이 아직 없다」가 아니라
  //       **「저장이 잘못됐다」**로 읽는다. 표시하려던 것과 반대로 읽히는 그림이었다.
  //    ✅ 빈 접시로 바꿨다 — 「담을 자리인데 아직 비었다」가 그림 그대로 읽힌다.
  //
  // ⭐ 키(`default`)는 «안 바꿨다» — 이미 저장된 레시피에 이 키가 박혀 있어서
  //    그림만 갈면 **이미 깔린 폰에서도 저절로 고쳐진다**(규칙 18 ⓙ).
  //    ＋ 냉장고 재료 기본값(`PantryView`)·아이콘 픽커도 같은 키를 써서 셋이 한꺼번에 좋아진다.
  default: (
    <>
      <ellipse cx="24" cy="34.6" rx="11.5" ry="1.7" fill="#8a6a3a" opacity=".09" />
      <circle cx="24" cy="24" r="12.4" fill="#e6dac0" />
      <circle cx="24" cy="24" r="12.4" fill="none" stroke="#d2c19c" strokeWidth="1.1" />
      <circle cx="24" cy="24" r="7.6" fill="#f2ead8" />
      <circle cx="24" cy="24" r="7.6" fill="none" stroke="#d9caa8" strokeWidth="1" />
    </>
  ),
}


// 픽커용 — 카테고리별 아이콘 키
//
// ⭐⭐ 분류 축은 «하나만» 쓴다 (창업자 2026-08-01 *"분류자체가 좀 이상한듯해"* → 대수술)
//   전엔 **나라 축**(한식·양식·중식·일식)과 **성격 축**(해산물·반찬·분식·빵)이 한 줄에 섞여 있었다.
//   그래서 «연어롤은 일식이면서 해산물»이고 «떡볶이는 한식이면서 분식»이라 —
//   ⛔ **한 요리가 두 집에 살 수밖에 없었다.** 손으로 정리해도 다시 어긋난다.
//
//   ⭐ 새 기준 = **「무엇을 만들었나」** (창업자 확정 2026-08-01)
//      · 한식은 60개가 넘어 한 칸에 못 담는다 → **밥·국탕찌개·면·구이튀김·볶음조림·반찬·분식** 으로 쪼갠다
//      · 외국 음식은 나라마다 20개 안팎이라 안 쪼갠다 → **양식·중식·일식·동남아**
//      · 판정 순서가 하나뿐이라 겹치지 않는다 — 「한식이면 종류로, 아니면 나라로」
//
// 🔒 **한 컷은 한 집에만 산다.** `scripts/check-foodtab.mjs` 가 세서 **중복이 생기면 배포가 막힌다.**
// ⛔ **파일은 안 지운다** — 픽커에서 내리기만 한다. 이미 그 아이콘으로 저장한 레시피가 깨지면 안 된다.
//    (내린 것 = 같은 요리를 두 번 그린 «뒷세대» — `fh_hnc/htj/hnb`·`fy_yng`·`fj_jsk`·`fi_isk`·`fb_bun`.
//     이 세대는 **제목 자동매칭이 하나도 없고 해상도도 낮다**. 근거 = 2026-08-01 실측)
export const FOOD_ICON_GROUPS = [
  // ── 🇰🇷 한식은 «무엇을 만들었나» 로 쪼갠다 ──
  { label: '밥', items: ['n3315', 'n3314', 'n3313', 'n3312', 'n3310', 'n3299', 'n3295', 'n3292', 'n3290', 'n3287', 'n3282', 'n3281', 'n3278', 'n3273', 'n3270', 'n3268', 'n3267', 'n3265', 'n3263', 'n3262', 'n3261', 'n3260', 'n3259', 'n3258', 'n3244', 'n3231', 'n3228', 'n3227', 'n3218', 'n3212', 'n3200', 'n3195', 'n3194', 'n3191', 'n3188', 'n3181', 'n3164', 'n3159', 'n3145', 'n3146', 'n3147', 'n3156', 'n3096', 'n3097', 'n3098', 'n3099', 'n3113', 'n3114', 'n3115', 'n3116', 'n3117', 'n3118', 'n3094', 'n3090', 'n3091', 'n3092', 'n3093', 'n3076', 'n3052', 'n3055', 'n3037', 'n3014', 'n3001', 'n3003', 'n3005', 'n0105', 'gr_454', 'gr_455', 'gr_456', 'gr_459', 'gr_449', 'gr_355', 'fe_434', 'gr_342', 'gr_338', 'gr_341', 'gr_344', 'gr_348', 'gr_347', 'gr_324', 'fe_487', 'fe_488', 'fe_489', 'gr_325', 'gr_340', 'fe_182', 'fe_491', 'gr_437', 'gr_407', 'gr_438', 'gr_048', 'gr_346', 'fe_504', 'gr_337', 'gr_343', 'gr_001', 'gr_319', 'fe_01', 'fe_02', 'fe_03', 'fe_512', 'gr_339'] },
  { label: '국·탕·찌개', items: ['n3318', 'n3286', 'n3284', 'n3222', 'n3214', 'n3213', 'n3207', 'n3204', 'n3197', 'n3192', 'n3183', 'n3162', 'n3150', 'n3154', 'n3129', 'n3074', 'n3079', 'n3080', 'n3085', 'n3067', 'n3054', 'n3057', 'n3044', 'n3030', 'n3031', 'n3022', 'gr_458', 'gr_445', 'gr_442', 'gr_360', 'gr_359', 'gr_356', 'gr_227', 'gr_229', 'gr_317', 'fe_528', 'fe_526', 'fe_520', 'fe_519', 'fe_518', 'fe_517', 'fe_516', 'fe_513', 'gr_354', 'fe_479', 'fe_314', 'fe_316', 'fe_318', 'fe_262', 'gr_321', 'gr_322', 'gr_372', 'gr_351', 'fe_485', 'gr_371', 'gr_318', 'fe_477', 'fe_478', 'gr_311', 'gr_312', 'gr_350', 'gr_313', 'gr_314', 'fe_114', 'gr_404', 'gr_315', 'fe_133', 'fh_k02', 'gr_369', 'gr_367', 'fh_k06', 'fh_k07', 'fh_k08', 'gr_316', 'fh_k10', 'gr_228', 'gr_368', 'gr_352', 'gr_370', 'fb_b02'] },
  { label: '면', items: ['n3308', 'n3305', 'n3301', 'n3300', 'n3256', 'n3251', 'n3250', 'n3242', 'n3226', 'n3209', 'n3206', 'n3184', 'n3167', 'n3168', 'n3127', 'n3072', 'n3066', 'n3046', 'gr_105', 'gr_106', 'gr_230', 'gr_231', 'gr_232', 'fe_396', 'fe_397', 'fe_398', 'fe_399', 'fe_400', 'gr_224', 'gr_225', 'fh_k26', 'fe_18', 'gr_226', 'fe_38', 'gr_104', 'fe_395'] },
  { label: '구이·튀김·전', items: ['n3304', 'n3291', 'n3283', 'n3277', 'n3275', 'n3274', 'n3271', 'n3269', 'n3266', 'n3249', 'n3248', 'n3246', 'n3245', 'n3241', 'n3240', 'n3225', 'n3211', 'n3210', 'n3185', 'n3166', 'n3163', 'n3161', 'n3123', 'n3075', 'n3081', 'n3073', 'n3009', 'n3010', 'n3012', 'n3019', 'n3025', 'n3026', 'n3027', 'fe_514', 'gr_074', 'gr_103', 'gr_107', 'gr_108', 'fe_305', 'gr_418', 'gr_397', 'fe_285', 'gr_419', 'gr_075', 'fe_208', 'gr_076', 'gr_077', 'gr_078', 'fe_393', 'gr_396', 'gr_099', 'fe_162', 'gr_100', 'gr_101', 'gr_102', 'gr_073', 'gr_402', 'gr_220', 'fe_107', 'gr_403', 'gr_097', 'fh_k14', 'fh_k18', 'gr_222', 'fh_k29', 'gr_098', 'fe_65', 'gr_223', 'gr_451'] },
  // 🥄 소스·양념장은 «볶음·조림 맨 끝»에 (창업자 2026-08-05 *"볶음 마지막에 소스넣자"*).
  //    ⭐ 소스는 그 자체가 요리가 아니라 «볶고 조릴 때 쓰는 것»이라 그 옆이 손이 간다.
  //    ⛔ 재료 축의 「양념·장」(gochujang·soy…)과 다르다 — 저건 병에 든 재료, 이건 만들어 담은 것.
  { label: '볶음·조림·찜', items: ['n3319', 'n3311', 'n3296', 'n3293', 'n3254', 'n3232', 'n3223', 'n3196', 'n3190', 'n3189', 'n3187', 'n3160', 'n3158', 'n3139', 'n3141', 'n3128', 'n3095', 'n3069', 'n3058', 'n3053', 'n3056', 'n3051', 'n3045', 'n3042', 'n3023', 'n3011', 'n3015', 'n3016', 'n3017', 'n3024', 'n3029', 'n3033', 'n3004', 'n3007', 'n0101', 'n0104', 'gr_457', 'gr_364', 'gr_263', 'gr_040', 'gr_406', 'gr_056', 'fe_417', 'gr_254', 'fe_319', 'fe_328', 'fe_325', 'fe_326', 'gr_053', 'gr_054', 'gr_091', 'fe_306', 'fe_286', 'gr_092', 'fe_507', 'fe_283', 'gr_093', 'fe_207', 'gr_094', 'fe_224', 'gr_388', 'gr_264', 'gr_265', 'gr_266', 'gr_267', 'gr_373', 'gr_377', 'gr_361', 'gr_005', 'gr_006', 'fe_502', 'gr_055', 'fe_134', 'fe_135', 'gr_051', 'gr_052', 'fe_415', 'gr_253', 'fh_k11', 'fe_419', 'gr_387', 'fh_k19', 'fh_k34', 'gr_376', 'fe_75', 'gr_386', 'gr_365', 'gr_366', 'gr_385', 'gr_320'] },
  // 🍱 [2026-09-03] 새 4컷을 «맨 앞»에 — 새것이 뒤에 묻히면 유저가 못 찾는다(창업자 = "이거 지금 필요한거라")
  { label: '반찬·나물·김치', items: ['n3317', 'n3272', 'n3257', 'n3255', 'n3238', 'n3237', 'n3236', 'n3235', 'n3234', 'n3233', 'n3217', 'n3216', 'n3202', 'n3201', 'n3199', 'n3186', 'n3179', 'n3165', 'n3144', 'n3148', 'n3149', 'n3153', 'n3157', 'n3077', 'n3078', 'n3082', 'n3083', 'n3084', 'n3071', 'n3070', 'n3068', 'n3039', 'n3040', 'n3041', 'n3043', 'n3013', 'n3021', 'n3032', 'n3006', 'n3008', 'n2901', 'n2902', 'n2903', 'n2904', 'n2701', 'n2702', 'n2703', 'n2704', 'n0102', 'n0103', 'gr_448', 'gr_444', 'fe_527', 'fe_521', 'gr_037', 'gr_046', 'gr_233', 'gr_414', 'gr_238', 'fe_498', 'gr_416', 'gr_004', 'gr_241', 'fe_291', 'fe_274', 'n3049', 'n3050', 'gr_245', 'gr_246', 'gr_043', 'gr_044', 'gr_045', 'gr_047', 'fe_248', 'gr_038', 'gr_039', 'fe_258', 'fe_156', 'fe_161', 'fe_165', 'fe_179', 'fe_496', 'gr_382', 'fe_495', 'gr_380', 'fe_195', 'fe_200', 'fe_143', 'fe_146', 'gr_417', 'gr_384', 'fe_104', 'fe_105', 'fe_108', 'fe_111', 'gr_095', 'gr_096', 'gr_079', 'gr_080', 'gr_081', 'gr_389', 'fe_11', 'fe_499', 'gr_379', 'fe_14', 'gr_392', 'gr_235', 'gr_236', 'fe_76', 'fe_77', 'fe_92', 'gr_237', 'gr_450', 'gr_452'] },
  { label: '포케·샐러드', items: ['n3306', 'n3220', 'n3219', 'n3178', 'n3152', 'n3140', 'n3125', 'n3018', 'n3002', 'n2802', 'n2803', 'fe_511', 'gr_349', 'fe_07', 'gr_391', 'gr_242', 'gr_243', 'fe_116'] },
  // ⭐ 2026-08-02 신설 — v9.38 에 조리법 축을 세울 때 «날것»과 «삶음»이 빠져 있었다.
  //    그래서 회·육회·대구뭉티기·수육이 「구이·튀김」에 얹혀 있었다(창업자 지적).
  //    ⚠️ 2026-08-05 창업자가 순서를 다시 잡으며 「회」를 두 번 적었는데(반찬 뒤·일식 뒤)
  //       *"일식뒤에 회빼고"* 로 확정 — **한식 묶음 맨 끝 한 곳**이다.
  { label: '회·수육', items: ['n3309', 'n3297', 'n3253', 'n3252', 'n3229', 'gr_441', 'fe_322', 'fe_323', 'fe_324', 'gr_279', 'fe_136', 'gr_082', 'fe_22', 'fe_501'] },
  // ── 🌍 외국 음식은 나라로 ──
  { label: '양념·소스', items: ['gr_375', 'gr_336', 'gr_335', 'fe_525', 'fe_524', 'fe_523', 'fe_522', 'gr_334', 'gr_332', 'gr_362', 'gr_363', 'fe_500', 'gr_374', 'gr_331', 'gr_405', 'gr_333', 'gr_395', 'gr_415', 'gr_394', 'gr_390', 'gr_383', 'gr_393', 'gr_381', 'fe_304'] },
  { label: '양식', items: ['n3307', 'n3298', 'n3285', 'n3264', 'n3224', 'n3142', 'n3143', 'n3131', 'n3132', 'n3133', 'n3135', 'n3108', 'n3109', 'n3110', 'n3111', 'n3112', 'n3120', 'n3124', 'n3126', 'n3086', 'n3087', 'n3088', 'n3089', 'n3048', 'n3020', 'n3028', 'n2801', 'n2804', 'gr_446', 'gr_288', 'gr_297', 'gr_280', 'gr_281', 'gr_282', 'fe_270', 'gr_274', 'gr_400', 'gr_426', 'fe_429', 'gr_276', 'gr_294', 'gr_277', 'gr_401', 'gr_295', 'gr_296', 'fe_446', 'gr_298', 'gr_299', 'fe_456', 'gr_289', 'gr_439', 'gr_427', 'gr_345', 'gr_291', 'fe_505', 'fe_510', 'gr_429', 'gr_292', 'gr_293', 'gr_399', 'gr_428', 'gr_283', 'gr_284', 'gr_285', 'gr_286', 'gr_430'] },
  { label: '중식', items: ['n3303', 'n3294', 'n3247', 'n3203', 'n3180', 'n3172', 'n3151', 'n3138', 'n0106', 'gr_084', 'gr_425', 'gr_409', 'fe_91', 'gr_440', 'gr_306', 'gr_307', 'gr_308', 'gr_309', 'fe_466', 'gr_310', 'gr_300', 'gr_083', 'gr_302', 'gr_303', 'gr_304', 'gr_305', 'gr_408'] },
  { label: '일식', items: ['n3036', 'n3038', 'n3034', 'n3035', 'gr_328', 'fe_493', 'fe_509', 'gr_413', 'gr_031', 'fe_121', 'gr_032', 'fe_506', 'gr_431', 'gr_330', 'gr_421', 'fe_503', 'gr_433', 'gr_434', 'gr_423', 'gr_436', 'gr_420', 'gr_422', 'gr_435', 'gr_432'] },
  { label: '동남아', items: ['n3302', 'n3288', 'n3221', 'n3177', 'n3155', 'n3047', 'gr_034', 'gr_033', 'gr_035', 'fe_115', 'gr_036', 'gr_025', 'gr_026', 'gr_027', 'gr_028', 'gr_410', 'gr_061', 'gr_062'] },
  // 🍢 분식·빵디저트는 «맨 뒤로» (창업자 2026-08-05 순서 확정). 끼니가 앞, 군것질이 뒤다.
  { label: '분식', items: ['n3279', 'n3243', 'n3100', 'n3101', 'n3102', 'n3103', 'n3104', 'n3105', 'n3106', 'n3107', 'gr_443', 'gr_378', 'gr_003', 'gr_069', 'gr_071', 'gr_063', 'fh_k22', 'gr_064', 'gr_065', 'gr_066', 'gr_067', 'gr_398', 'gr_068', 'gr_021', 'gr_070', 'gr_453'] },
  { label: '빵·디저트·음료', items: ['n3316', 'n3289', 'n3280', 'n3276', 'n3239', 'n3230', 'n3215', 'n3208', 'n3205', 'n3198', 'n3193', 'n3182', 'n3169', 'n3170', 'n3171', 'n3173', 'n3174', 'n3175', 'n3176', 'n3130', 'n3134', 'n3136', 'n3137', 'n3119', 'n3121', 'n3122', 'gr_008', 'gr_016', 'gr_017', 'gr_018', 'gr_086', 'gr_072', 'gr_085', 'gr_411', 'gr_087', 'gr_088', 'gr_089', 'gr_090', 'gr_007', 'gr_010', 'gr_011', 'gr_012', 'gr_412', 'fe_17', 'fe_19', 'gr_014', 'gr_015', 'fe_508', 'fb_b09', 'gr_009'] },
  // ── 🥕 아래는 «요리 사진»이 아니라 재료·도구 SVG 아이콘. 성격이 달라서 따로 둔다. ──
  //
  // 🥕🥕 `kind: 'ing'` = **냉장고에 «들어가는 것»** (창업자 폰 제보 2026-08-16)
  //   📮 창업자 *"냉장고에 유통기한넣을때 아이콘바꾸는거 **음식이 먼저다떠**"*
  //   ⭐ 맞는 지적 — 「재료 담기」 시트인데 요리 갈래 14줄(밥·국탕찌개·면…)을 지나야 채소가 나왔다.
  //      **거기서 고르는 건 「무엇을 만들었나」가 아니라 「무엇을 넣어뒀나」다.**
  //   ⛔ **라벨 글자로 가르지 않는다** — 라벨은 «표시용»이라 다듬으면 분류가 깨진다
  //      (2026-07-30 `asset-map.mjs` 의 `CAT()` 이 정확히 그렇게 터졌다 · CLAUDE.md 「분류 원칙」).
  //      그래서 **갈래마다 `kind` 를 직접 적는다.** 새 갈래를 넣는 사람이 여기서 한 번 고르면 끝이다.
  //   ⛔ 요리 갈래를 «지우지» 않는다 — 남은 된장찌개를 통째로 넣어둘 수도 있다. 밑에 그대로 둔다.
  //   ⛔ 「쇼핑」(bag·cart)은 ing 이 아니다 — 냉장고에 장바구니를 넣진 않는다. 쇼핑몰 아이콘용이다.
  //
  // 🥕🥕🥕 [2026-08-16] 재료 갈래를 **창업자 그림 171컷**으로 갈아끼웠다.
  //   📮 창업자 *"근데 우리 이거 아이콘 내가 새로 다 뽑은걸로 기억하는데"* · *"**다 어디갔어?????**"*
  //   ⛔⛔ **2026-08-12 에 «절반만» 연결돼 있었다** (커밋 005a9b6):
  //      ✅ 그림 171장 ＋ 이름표 ＋ 「이름을 치면 붙기」(guessIngredientIcon)
  //      ⛔ **「아이콘 선택」 목록엔 한 컷도 안 실었다** → 바꾸려고 열면 옛 SVG 도형만 나왔다
  //      ⛔ 그때 만든 검사 5칸이 «전부» 「이름 치면 붙나」만 재서 **픽커가 텅 빈 채로 5/5 초록불**이었다
  //         📌 규칙 18 ⓘ — 「통과했나」가 아니라 **「무엇을 보고 통과했나」**.
  //      ⛔ 그리고 재료 갈래가 픽커 15번째에 파묻혀 있어 **아무도 안 열어봐서 3일 넘게 안 들켰다.**
  //   ⛔ 옛 SVG 재료 55컷(cabbage·kimchi…)은 **픽커에서 내리기만 한다 — 파일·코드는 남긴다.**
  //      그걸로 저장한 재료가 깨지면 안 된다(kf_c_·sf_ 때와 같은 방식).
  //   ⭐ 덤으로 이름표도 고쳐졌다 — 옛 도형은 제 이름이 없어 요리 규칙에서 빌려 썼다
  //      (떡 → 「떡볶이」 · 두부 → 「순두부」 · 무 → 「무말랭이」). 창업자 컷은 제 이름이 박혀 있다.
  //   🔢 갈래 나누기는 손으로 세지 않았다 — `scratchpad/분류-재료171.mjs` 가 빠짐·중복을 대조한다
  //      (채소 47 · 과일 20 · 고기해산물 34 · 유제품 8 · 양념장 33 · 밥면빵 22 · 음료기타 7 = 171).
  { label: '요리 아이콘', items: ['donburi', 'bibimbap', 'gimbap', 'guksu', 'pasta', 'soup', 'stew', 'pot', 'stirfry', 'stirfryspicy', 'stirfryveg', 'grill', 'fried', 'salad', 'seafood', 'sushi', 'dessert', 'icecream'] },
  { label: '채소', kind: 'ing', items: ['ig_s1_01', 'ig_s1_02', 'ig_s1_03', 'ig_s1_04', 'ig_s1_05', 'ig_s1_06', 'ig_s1_09', 'ig_s1_10', 'ig_s1_11', 'ig_s1_13', 'ig_s1_14', 'ig_s1_15', 'ig_s1_16', 'ig_s2_01', 'ig_s2_02', 'ig_s2_03', 'ig_s2_04', 'ig_s2_05', 'ig_s2_06', 'ig_s2_07', 'ig_s2_08', 'ig_s2_09', 'ig_s2_10', 'ig_s2_11', 'ig_s2_12', 'ig_s2_14', 'ig_s2_15', 'ig_s2_16', 'ig_s3_01', 'ig_s3_02', 'ig_s3_03', 'ig_s3_04', 'ig_s3_05', 'ig_s3_06', 'ig_s3_07', 'ig_s3_08', 'ig_s3_09', 'ig_s3_10', 'ig_s3_11', 'ig_s3_12', 'ig_s3_13', 'ig_s3_14', 'ig_s3_15', 'ig_s3_16', 'ig_s8_13', 'ig_s8_01', 'ig_s11_02', 'ig_add01'] },
  { label: '과일', kind: 'ing', items: ['ig_s7_04', 'ig_s7_05', 'ig_s7_06', 'ig_s7_07', 'ig_s7_08', 'ig_s7_09', 'ig_s7_10', 'ig_s7_11', 'ig_s7_12', 'ig_s7_13', 'ig_s7_14', 'ig_s7_15', 'ig_s7_16', 'ig_s10_01', 'ig_s10_02', 'ig_s10_03', 'ig_s10_04', 'ig_s10_05', 'ig_s10_06', 'ig_s10_07'] },
  { label: '고기·해산물', kind: 'ing', items: ['ig_s6_01', 'ig_s6_02', 'ig_s6_03', 'ig_s6_04', 'ig_s6_05', 'ig_s6_07', 'ig_s6_08', 'ig_s6_09', 'ig_s6_10', 'ig_s6_11', 'ig_s6_12', 'ig_s6_13', 'ig_s6_14', 'ig_s6_15', 'ig_s6_16', 'ig_s8_03', 'ig_s8_04', 'ig_s8_05', 'ig_s8_06', 'ig_s8_07', 'ig_s8_08', 'ig_s8_09', 'ig_s8_10', 'ig_s8_14', 'ig_s8_15', 'ig_s9_13', 'ig_s9_14', 'ig_s9_15', 'ig_s9_16', 'ig_s12_01', 'ig_s12_02', 'ig_s12_03', 'ig_s9_01', 'ig_s6_06', 'ig_s4_16', 'ig_s8_11', 'ig_s8_02'] },
  { label: '유제품', kind: 'ing', items: ['ig_s7_01', 'ig_s7_02', 'ig_s7_03', 'ig_s9_09', 'ig_s9_10', 'ig_s10_09', 'ig_s8_16', 'ig_s11_09'] },
  { label: '양념·장', kind: 'ing', items: ['ig_s1_07', 'ig_s4_01', 'ig_s12_04', 'ig_s4_02', 'ig_s4_03', 'ig_s4_04', 'ig_s4_05', 'ig_s4_06', 'ig_s4_07', 'ig_s4_08', 'ig_s4_09', 'ig_s4_10', 'ig_s4_11', 'ig_s4_12', 'ig_s4_13', 'ig_s4_14', 'ig_s4_15', 'ig_s5_01', 'ig_s5_02', 'ig_s5_03', 'ig_s5_04', 'ig_s5_05', 'ig_s5_06', 'ig_s5_07', 'ig_s5_08', 'ig_s5_09', 'ig_s5_11', 'ig_s5_13', 'ig_s5_14', 'ig_s5_15', 'ig_s5_16', 'ig_s10_12', 'ig_s10_13', 'ig_s10_16'] },
  { label: '밥·면·빵', kind: 'ing', items: ['ig_s9_02', 'ig_s9_11', 'ig_s11_16', 'ig_s9_03', 'ig_s9_06', 'ig_s9_07', 'ig_s9_04', 'ig_s11_04', 'ig_s11_06', 'ig_s11_07', 'ig_s11_08', 'ig_s8_12', 'ig_s11_15', 'ig_s9_05', 'ig_s11_10', 'ig_s11_11', 'ig_s11_12', 'ig_s11_03', 'ig_s11_05', 'ig_s10_11', 'ig_s10_14', 'ig_s10_15'] },
  { label: '음료·기타', kind: 'ing', items: ['ig_s9_12', 'ig_s10_08', 'ig_s9_08', 'ig_s10_10', 'ig_s11_01', 'ig_s11_13', 'ig_s11_14'] },
  { label: '쇼핑', items: ['bag', 'cart', 'basket', 'store', 'box'] },
]

// 이름만 치면 어울리는 아이콘 키를 자동으로. (위에서부터 먼저 매칭 — 구체적 키워드를 앞에)
const ICON_RULES = [
  // 🍱 [2026-09-01] 창업자 새 컷 6장 — ⭐여기 셋만 규칙을 준다(나머지 셋은 이미 사진이 있다)
  //    📮 창업자 = *"옥수수 들어간 음식6컷"* · *"음식 6컷도 꼭 넣어저"*
  //    · n0101 소불고기 = 규칙이 «없던» 요리다
  //    · n0102 찐옥수수 = 지금은 「옥수수」가 **재료 도형 `corn`** 으로 떨어져 사실상 «음식 사진 없음»이었다
  //    · n0105 오징어애호박덮밥 = 규칙이 «없던» 요리다
  //    ⛔ 무생채(fe_108) · 제육볶음(gr_387) · 마라탕(gr_083) 은 **이미 사진이 있어** 규칙을 안 건드린다.
  //       어느 그림이 예쁜지는 창업자가 정한다(규칙 11) — 픽커엔 여섯 다 실어서 골라 쓸 수 있게 했다.
  [['소불고기'], 'n0101'],
  [['찐옥수수', '옥수수구이'], 'n0102'],
  [['오징어애호박덮밥', '오징어애호박'], 'n0105'],
  // 🍱🍱 2026-08-27 — 창업자 새 컷 119개로 갈아끼웠다.
  //   📮 창업자 = *"다 잘라서 앱에 1:1로 짝찾아서 갈아끼워줘. 앱에 옛컷 아직도 있거든(카와이스타일) 다 빼줘"*
  //   ⛔ 여기가 «맨 위»여야 한다(구체어 먼저 · v10.89) — 아래 넓은 규칙이 먼저 잡으면 옛 그림이 나온다.
  //   ⭐ 이름이 같은 컷은 «원본이 큰 쪽»만 여기 올린다 — 둘이 올라오면 아래 것이 영영 안 뜨는 유령이 된다(v11.13).
  [['샐러드소스 모둠', '샐러드소스모둠'], 'gr_332'],
  [['소스 모둠', '소스모둠'], 'gr_334'],
  [['소스 모둠', '소스모둠'], 'gr_335'],
  [['양념장 모둠', '양념장모둠'], 'gr_336'],
  [['애호박새우파스타'], 'gr_345'],
  [['카레라이스'], 'gr_348'],
  // ⛔ gr_353 맑은소고기무국 — 「맑은소고기무국」 자동매칭은 n0605(원본이 크다)이 맡는다 · 픽커엔 둘 다 있다
  // ⛔ gr_354 오징어무국 — 「오징어무국」 자동매칭은 n0606(원본이 크다)이 맡는다 · 픽커엔 둘 다 있다
  // ⛔ gr_355 아채포케볼 — 「아채포케볼」 자동매칭은 n0501(원본이 크다)이 맡는다 · 픽커엔 둘 다 있다
  [['고등어김치찜', '고등어 김치찜'], 'fe_326'],   // ⛔아래 '김치찜'(돼지고기)에 먹히지 않게 «위»에
  [['돼지고기김치찜', '김치찜'], 'gr_356'],
  // ⛔ gr_357 냉이된장찌개 — 「냉이된장찌개」 자동매칭은 n0503(원본이 크다)이 맡는다 · 픽커엔 둘 다 있다
  // ⛔ gr_358 맑은국 — 「맑은국」 자동매칭은 n0504(원본이 크다)이 맡는다 · 픽커엔 둘 다 있다
  [['맑은소고기무국'], 'gr_359'],
  // 🦑🦑 2026-08-27 — 창업자 = *"오징어무국은 얼큰이랑 맑은 2가지가 다 들어가야하거든?"* → **둘 다 산다.**
  //   ⛔ 얼큰 줄이 «맑은 줄보다 위»에 있어야 한다 — `guessFoodIcon` 은 `제목.includes(낱말)` 이라
  //      「매운오징어무국」이라는 제목에도 '오징어무국' 이 «들어 있어» 맑은 줄이 먼저 먹는다.
  //   ⛔ 옛 이름이 `'(매운)오징어무국'` 이라 «괄호까지 쳐야» 걸렸다 = 사실상 아무도 못 부르던 이름이다.
  [['얼큰오징어무국', '얼큰 오징어무국', '매운오징어무국', '매운 오징어무국', '얼큰오징어국', '매운오징어국'], 'gr_317'],
  [['맑은오징어무국', '맑은 오징어무국', '오징어무국', '오징어국'], 'gr_360'],
  // ⛔ gr_363 매운양념장 — 「매운양념장」 자동매칭은 n1003(원본이 크다)이 맡는다 · 픽커엔 둘 다 있다
  // ⛔ gr_364 「볶음-범용」은 «자동매칭을 안 준다» — 이름이 홑낱말 「볶음」이라
  //    맨 위에 앉으면 「백순대볶음」·「가지볶음」 같은 모든 볶음 요리를 통째로 먹는다(게이트가 잡았다).
  //    픽커에서 «골라» 쓰는 컷이다 → 이름표는 `EXTRA_NAMES` 에.
  [['소고기육개장'], 'gr_372'],
  [['매운양념장'], 'gr_375'],
  [['소세지떡볶음'], 'gr_378'],
  // ⛔ gr_424 모둠튀김 — 「모둠튀김」 자동매칭은 n1403(원본이 크다)이 맡는다 · 픽커엔 둘 다 있다
  [['돼지고기수육'], 'gr_441'],
  [['두부참치전골', '두부참치찌개', '두부 참치찌개'], 'gr_442'],
  [['간장떡볶이'], 'gr_443'],
  [['총각무지짐'], 'gr_444'],
  [['사골만두전골'], 'gr_445'],
  // ⛔ gr_446 뚝배기파스타 — 「뚝배기파스타」 자동매칭은 n1405(원본이 크다)이 맡는다 · 픽커엔 둘 다 있다
  // ⛔ gr_447 버섯솥밥 — 「버섯솥밥」 자동매칭은 n0401(원본이 크다)이 맡는다 · 픽커엔 둘 다 있다
  [['미나리오징어무침'], 'gr_448'],
  [['대패삼겹달래덮밥', '대패삼겹 달래덮밥'], 'gr_449'],
  // 🍲 2026-08-27 창업자 시트26 — 새 컷 넷(팟타이·해물누룽지탕은 «키를 갈아끼웠다»라 규칙이 그대로다)
  //   ⛔ 여기가 「미나리오징어무침」 «아래»여야 한다 — 「오징어무침」이 위에 있으면 그 편을 훔친다.
  //   ⛔ 「바질크림떡볶이」는 837줄 「떡볶이」 «위»라야 한다(구체어 먼저 · v10.89).
  [['닭가슴살냉채', '닭가슴살 냉채'], 'gr_450'],
  [['깻잎오징어전'], 'gr_451'],
  [['오징어무침'], 'gr_452'],
  [['바질크림떡볶이', '크림떡볶이'], 'gr_453'],
  // 🍝 창업자 쌍 판정 = *"뚝배기파스타 : 둘 다 남긴다 -왼쪽거 해장파스타로"*
  //   ⛔ 기본 레시피 「해장 파스타」·「뚝배기 파스타」에 박힌 icon(fe_436)은 «안 건드린다» —
  //      v90 에서 «일부러» 박은 값이고 v11.34 사고가 정확히 그 자리다(BASICS_VERSION 95 주석).
  [['해장파스타', '해장 파스타'], 'gr_446'],
  // 🍱🍱 2026-08-26 밤 — 창업자가 준 컷 중 «앱에 안 들어가 있던 것»을 한 번에 넣었다.
  //   📮 창업자 = *"삼계탕 불고기 떡갈비등등 내 레시피에서는 다 예전걸로보여."*
  //   ⛔ 여기가 «맨 위»여야 한다(구체어 먼저 · v10.89) — 아래 넓은 규칙이 먼저 잡으면 옛 그림이 나온다.
  //   ⭐ 낱말이 여럿인 줄은 «넓은 이름»(닭곰탕·삼계탕…)도 새 컷을 가리키게 한 것이다.
  [['맑은소고기무국', '(맑은)소고기무국'], 'fe_513'],
  [['들깨버섯전골', '버섯전골'], 'fe_516'],
  // 🍱🍱 [2026-09-03] 창업자 시트 4컷 — 이름은 **창업자가 시트에 적은 그대로**다(내가 바꾸면 안 걸린다).
  //    ⛔⛔ 둘이 «이미 있는 넓은 규칙»과 겹친다 → 그래서 여기(맨 위)에 둔다:
  //       · 「멸치볶음」 = 1050줄 `gr_266` 이 이미 잡는다 → 「꽈리고추 멸치볶음」이 먼저 걸려야 한다
  //       · 「무김치」   = 1178줄 `fe_108`(무생채) 이 이미 잡는다 → 「보쌈무김치」가 먼저 걸려야 한다
  //    📌 넓은 규칙이 먼저 잡으면 **새 컷이 있는데 옛 그림이 나온다**(v10.89 사고와 같은 자리).
  // 🍱 창업자 컷 2026-09-06 (음식-창업자-2026-09-06) — 유튜브·인스타 편 넷
  [['족발', '집에서 하는 족발', '간장족발'], 'n2901'],
  [['감자타코', '타코'], 'n2902'],
  [['어묵당면볶음', '어묵 당면볶음', '오뎅당면볶음', '당면볶음'], 'n2903'],
  [['애호박국밥', '애호박 국밥', '애호박찌개'], 'n2904'],
  // 🌯 [2026-09-08] 창업자 시트 4컷 — 규칙이 «없던» 요리 넷이다(앱에 레시피도 아직 없다).
  //    유저가 제목에 이렇게 쓰면 바로 그림이 붙는다.
  [['치킨부리또', '치킨 부리또', '닭고기부리또', '치킨브리또', '치킨 브리또', '닭고기브리또'], 'n2801'],
  [['샐러드파스타', '샐러드 파스타', '파스타샐러드', '파스타 샐러드'], 'n2802'],
  [['무화과부라타샐러드', '부라타샐러드', '무화과샐러드', '부라타치즈샐러드', '무화과부라타루꼴라샐러드'], 'n2803'],
  [['고구마치즈부리또', '고구마 치즈부리또', '고구마부리또', '고구마치즈브리또', '고구마 치즈브리또', '고구마브리또'], 'n2804'],
  // 🌯 [2026-09-12 · 창업자 폰 제보] 「닭가슴살 피자 브리또」에 «피자 그림»이 붙었다.
  //    ⛔ 규칙에 「부리또」 표기만 있어 제목이 통째로 안 걸렸고, 그 다음으로 「피자」가 걸린 것이다.
  //    ⭐ 단독 낱말 규칙은 «맨 뒤»에 둔다 — 위에 두면 「고구마치즈부리또」까지 n2801 로 삼킨다.
  // 🌯 [2026-09-15] 창업자가 준 두 편 — ⛔아래 「브리또」 단독 규칙보다 «먼저» 와야 한다.
  //    안 그러면 둘 다 n2801(치킨부리또)로 삼켜져 «닭고기 그림»이 붙는다(check-iconmatch 가 실제로 잡았다).
  [['비프페퍼브리또', '비프페퍼 브리또'], 'n3034'],
  [['무스비맛브리또', '무스비맛 브리또', '무스비브리또'], 'n3035'],
  [['브리또', '부리또', '브리토', '부리토'], 'n2801'],
  [['꽈리고추멸치볶음', '꽈리고추 멸치볶음', '꽈리고추멸치'], 'n2701'],
  [['계란후라이간장조림', '계란후라이 간장조림', '계란간장조림', '계란후라이조림'], 'n2702'],
  [['광어깻잎무침', '광어 깻잎무침', '광어회무침'], 'n2703'],
  [['보쌈무김치', '보쌈 무김치', '쌈무김치'], 'n2704'],
  // 🐔 [창업자 2026-08-26] *"맑은 닭곰탕은 지피티가 맵게 그릴까봐 그렇게 해놓은거야"*
  //    ⭐ 「맑은」은 **뽑을 때 쓴 말**이지 요리 이름이 아니다 → 첫 낱말을 「닭곰탕」으로 (그게 이름표가 된다).
  //    ⛔ 「맑은닭곰탕」도 그대로 남긴다 — 그 이름으로 저장한 사람이 있을 수 있다.
  [['맑은닭곰탕', '닭곰탕'], 'fe_517'],
  // 🍲 [창업자 2026-08-26] *"맑은황태국, 매운꽃게탕, 매운순두부찌개도 떼줘"*
  //    ⭐ 「맑은」·「매운」은 **뽑을 때 GPT 에게 준 말**이지 요리 이름이 아니다(닭곰탕과 같은 이유).
  //       이름표는 규칙의 «첫 낱말»이 되므로 첫 자리를 맨 이름으로 돌린다.
  //    ⛔ 붙였던 이름도 뒤에 남긴다 — 그 이름으로 저장한 사람이 있을 수 있다.
  [['맑은황태국', '황태국', '북어국', '황태해장국', '북어해장국'], 'fe_518'],
  [['매운꽃게탕', '꽃게탕', '꽃게찌개'], 'fe_519'],
  [['매운순두부찌개', '순두부찌개', '순두부'], 'fe_520'],
  [['매운황태무침', '황태무침'], 'fe_521'],
  [['소스 종지2', '범용소스-종지2'], 'fe_522'],
  [['소스 종지3', '범용소스-종지3'], 'fe_523'],
  [['소스 종지4', '범용소스-종지4'], 'fe_524'],
  [['샐러드소스'], 'fe_525'],
  [['소고기미역국', '미역국'], 'fe_526'],
  [['오이무침(소금양념)'], 'fe_527'],
  // ⛔ 「누룽지탕」을 뺐다 — 그 이름의 «새 컷»이 8/26 시트⑥으로 따로 왔고 `fe_114` 에 덮였다.
  //    여기 두면 짧은 이름이 긴 이름을 먹어 「누룽지탕」이 해물 그림으로 뜬다(2026-08-15 탕수육 사고와 같은 자리).
  [['해물누룽지탕'], 'fe_528'],
  // 🍱 2026-08-26 창업자 판정 「갈아끼자」 — 넓은 규칙(「소스」·「덮밥」·「샐러드」…)에 걸려
  //   «남의 자리»를 빌려 쓰던 것들에 전용 키를 줬다. ⛔ 여기가 «맨 위»여야 한다(구체어 먼저).
  [['간장깻잎장아찌'], 'fe_495'],
  [['간장마늘쫑장아찌'], 'fe_496'],
  [['간장양념소스'], 'gr_405'],
  [['고추장황태장아찌'], 'fe_498'],
  [['공심채볶음'], 'fe_499'],
  [['달래양념장', '달래장'], 'fe_500'],
  [['돼지고기수육'], 'fe_501'],
  [['매운두부조림', '두부고추장조림'], 'fe_502'],
  [['모듬튀김'], 'fe_503'],
  [['베이컨김치볶음밥'], 'fe_504'],
  [['사과연근들깨샐러드'], 'fe_505'],
  [['소고기규동'], 'fe_506'],
  [['순살찜닭'], 'fe_507'],
  [['아보카도바나나스무디'], 'fe_508'],
  [['야키니쿠덮밥'], 'fe_509'],
  [['연근들깨샐러드'], 'fe_510'],
  [['연어포케볼'], 'fe_511'],
  [['장어데리야끼덮밥'], 'fe_512'],
  [['감자탕', '매운감자탕'], 'gr_227'],
  [['알탕', '매운알탕'], 'gr_229'],
  [['양배추돼지고기볶음(하얀)'], 'gr_255'],
  [['얼큰오징어무국', '(매운)오징어무국'], 'gr_317'],
  // 🍽 [2026-08-26] 창업자 「그릇」 컷 — «전용 그림이 처음 생긴» 19개만 새 줄로 적는다
  //   ⭐ 나머지 76개는 «같은 이름의 옛 규칙 키만 새 키로 갈아끼웠다»(줄을 안 늘린다)
  //   ⛔ 구체어 먼저 — 이 블록이 아래 넓은 규칙(「무침」·「국」·「볶음」)보다 «위»에 있어야 한다
  [['빨간떡볶이', '떡볶이'], 'gr_003'],
  [['여러가지쿠키'], 'gr_008'],
  [['생크림케이크'], 'gr_016'],
  [['딸기와플'], 'gr_017'],
  [['딸기쉐이크'], 'gr_018'],
  [['쌀국수'], 'gr_034'],
  [['오이무침'], 'gr_037'],
  [['계란말이'], 'gr_040'],
  [['계란찜'], 'gr_406'],
  [['깍두기'], 'gr_046'],
  [['해물볶음', '매운해물볶음'], 'gr_056'],
  [['한국식핫도그'], 'gr_069'],
  [['만두튀김'], 'gr_071'],
  [['군만두'], 'gr_084'],
  [['무화과그릭요거트디저트'], 'gr_086'],
  [['매운양념치킨'], 'gr_103'],
  [['들기름막국수', '들기름 막국수'], 'gr_105'],
  [['매운막국수', '막국수'], 'gr_106'],

  // 🍽🍽 2026-08-24 창업자 실사 컷 106개 — «전용 그림이 처음 생긴» 12개만 여기 새로 적는다
  //   ⭐ 나머지 94개는 «같은 이름의 옛 규칙 키만 새 키로 갈아끼웠다»(줄을 새로 안 만든다)
  //   ⛔ 구체어 먼저 — 이 블록이 아래 넓은 규칙(「무침」·「국」·「파스타」)보다 «위»에 있어야 한다
  [['빨간콩나물무침', '빨간 콩나물무침', '매운콩나물무침'], 'gr_233'],
  [['콩나물무침', '하얀콩나물무침', '하얀 콩나물무침', '콩나물무침(하얀)'], 'gr_414'],
  [['전복장', '전복 간장게장', '전복간장절임'], 'gr_238'],
  [['돼지고기두루치기', '매운돼지고기두루치기', '두루치기'], 'fe_417'],
  // ⛔ [2026-09-13] gr_254 였는데 **그림이 고추장색 빨간 제육**이었다 — 창업자 "간장인데 고추장 들어가고".
  //    레시피는 간장만 쓴다(고추장 없음) → 간장색 고기볶음 컷 gr_271 로 바꿨다. 눈으로 열어 보고 골랐다.
  [['간장제육볶음', '간장 제육볶음', '간장제육'], 'gr_257'],
  [['봉골레파스타'], 'gr_275'],
  [['크림리조또', '크림 리조또', '리조또'], 'gr_278'],
  [['육회비빔밥', '육회 비빔밥'], 'fe_434'],
  [['토마토샐러드', '토마토 샐러드', '카프레제'], 'gr_288'],
  [['매운오징어무국', '매운 오징어무국', '오징어무국'], 'fe_474'],
  [['맑은소고기무국', '맑은 소고기무국', '소고기무국'], 'fe_476'],
  [['매운낙지전골', '낙지전골', '매운 낙지전골'], 'fe_479'],
  // 🍱🍱 2026-08-14 창업자 새 시트 3장(15컷) ＋ 「줬는데 안 넣었던」 8컷 → fe_261~fe_283
  //   ⭐ 앞 셋(꽃게탕·전찌개·대하소금구이)은 **레시피에 그림이 아예 없어 «도형»으로 나가던 자리**다.
  //      2026-08-14 전수조사에서 찾아 창업자에게 알렸고 그날 바로 뽑아 줬다.
  //   ⭐ 「찜닭」은 창업자가 «이미 줬는데 우리가 안 넣어서» 「순살찜닭」에 닭볶음탕 그림이 뜨던 자리다.
  //   ⛔ 「떡볶이」·「라면」 홑낱말엔 규칙을 «안» 준다 — 「국물 떡볶이」(fh_k27)처럼
  //      전용 그림이 이미 붙은 편을 내가 창업자 판정 없이 갈아치우면 안 된다(규칙 11). 픽커엔 올라간다.
  // 🍱🍱 2026-08-15 창업자 새 시트 4장(20컷) → fe_285~fe_304
  //   📮 창업자 *"맞는 그림이 아예 없는 5편 이건 또 뭐야? 다뽑아줬는데"* → **그 다섯이 여기 다 있다.**
  //   ⭐ 내가 「없다」고 적어둔 다섯(황태장아찌·고구마맛탕·고구마전·소고기솥밥·마늘쫑비빔밥)이
  //      이 시트 첫 장에 통째로 들어왔다. ＋고구마누룽지 보너스.
  //   ⭐⭐ **소스 아홉 종이 처음 생겼다** — 그동안 소스 레시피엔 붙는 그림이 없었다.
  //   ⛔ 여기 «위»에 둔다 — 아래 넓은 규칙(「국수」·「전」·「소스」)이 먼저 걸리면 새 컷이 묻힌다.
  [['고구마누룽지', '고구마 누룽지', '고구마크룽지', '고구마 크룽지'], 'fe_285'],
  [['고구마맛탕', '고구마 맛탕', '맛탕'], 'fe_286'],
  [['고구마전', '고구마 전'], 'gr_418'],
  [['황태장아찌', '황태 장아찌'], 'gr_416'],
  [['마늘쫑비빔밥', '마늘쫑 비빔밥', '마늘종비빔밥'], 'gr_341'],
  [['소고기솥밥', '소고기 솥밥', '쇠고기솥밥'], 'gr_344'],
  [['분짜소스', '분짜 소스', '느억짬'], 'fe_291'],
  [['초무침소스', '초무침 소스', '초고추장무침'], 'gr_395'],
  [['파절이소스', '파절이 소스', '파무침소스'], 'gr_415'],
  [['코울슬로', '콜슬로', '양배추샐러드'], 'gr_004'],
  [['오징어감자전', '오징어 감자전'], 'gr_397'],
  [['콘샐러드', '콘 샐러드', '옥수수샐러드'], 'gr_241'],
  [['간장국수', '간장 국수', '간장비빔국수'], 'gr_231'],
  [['비빔국수', '비빔 국수', '고추장국수'], 'gr_232'],
  [['참깨소스', '참깨 소스', '고마다래'], 'gr_394'],
  [['겨자소스', '겨자 소스', '연겨자소스'], 'gr_390'],
  [['마요소스', '마요 소스', '마요네즈소스'], 'gr_383'],
  [['쯔유소스', '쯔유 소스', '쯔유'], 'gr_393'],
  [['데리야끼소스', '데리야끼 소스', '데리야키소스'], 'gr_381'],
  [['땅콩버터소스', '땅콩버터 소스', '땅콩소스'], 'fe_304'],
  // 🦀 [2026-08-18] 「꽃게찜」을 창업자 어머니 레시피 **「꽃게간장조림」**으로 갈아끼웠다.
  //    ⛔⛔ 넣기 «전»에 재보니 함정이 «둘» 있었다 —
  //       「꽃게간장조림」 → `fe_34`(장조림) · 「꽃게조림」 → `fe_66`(목살조림)
  //       「탕수육←수육」·「누룽지삼계탕←누룽지」와 **한 뿌리**다. 구체어를 위로 올려 푼다.
  //    ✅ **전용 컷이 그날 바로 왔다** — 창업자가 *"아 다시뽑아야 겠네 이건 그냥 찜이라서"* 하고
  //       몇 시간 만에 뽑아 보냈다(라벨 = 「양파가 위에 올라간 꽃게간장조림」). → `fe_306`
  [['꽃게간장조림', '꽃게 간장조림', '꽃게조림', '꽃게 조림'], 'fe_306'],
  [['꽃게찜'], 'gr_320'],
  // 🍚 [2026-08-18] 「나물비빔밥」이 «비빔밥»에 걸려 **돌솥비빔밥과 같은 컷**(fh_k01)이었다.
  //    창업자가 전용 컷을 뽑아줬다(라벨 = 「일반나물비빔밥」). ⛔1108줄 `[['돌솥비빔밥','비빔밥']]` 보다 «위»라야 한다.
  [['나물비빔밥', '나물 비빔밥'], 'gr_338'],
  // 🍱 [2026-08-18] 창업자 시트2 여섯 컷 (fe_308~313)
  //    ⛔ 「구체어 먼저」 — 아래 넓은 낱말보다 «위»라야 한다:
  //       「항정살간장조림」→「장조림」(fe_34) · 「닭고기데리야끼조림」→「조림」 ·
  //       「오이샌드위치」·「오픈샌드위치」→「샌드위치」 · 「백순대볶음」→「순대」·「볶음」
  [['항정살간장조림', '항정살 간장조림', '항정살조림'], 'gr_053'],
  [['닭고기데리야끼조림', '데리야끼조림', '닭데리야끼', '닭고기 데리야끼'], 'gr_054'],
  [['뼈없는양념돼지갈비구이', '양념돼지갈비구이', '뼈없는돼지갈비', '돼지갈비구이'], 'gr_108'],
  // 🍖 8/26 시트①의 새 컷. ⛔ 반드시 «뼈없는양념돼지갈비구이» 줄 «아래» — 짧은 이름이 긴 이름을 먹는다.
  [['돼지갈비구이'], 'fe_514'],
  [['돼지갈비구이(뼈없는 칼집목살)'], 'gr_074'],
  [['오이샌드위치', '오이 샌드위치'], 'gr_072'],
  [['오픈샌드위치', '오픈 샌드위치'], 'gr_085'],
  [['백순대볶음', '백순대', '순대볶음'], 'gr_091'],
  // 🍲 2026-08-18 창업자 시트 3장 ＋ 단독 재판 (14컷)
  //    ⭐ **여기가 위쪽이라 아래 넓은 규칙보다 먼저 걸린다** — 「구체어 먼저」(v10.89 사고).
  //       안 그러면 「들기름 두부전골」이 1042줄 「전골」에, 「원팬 크림 파스타」가 1119줄 「크림 파스타」에,
  //       「얼큰 샤브 칼국수」가 1153줄 「칼국수」에, 「뚝배기 파스타」가 1166줄 「파스타」에 먼저 먹힌다.
  //    ⛔ 창업자가 «지목한 것»만 넣는다 — 「등촌샤브칼국수」·「산더미불고기」 같은 옛 이름은 안 넓힌다.
  [['대파듬뿍소불고기전골', '대파듬뿍 소불고기전골', '대파듬뿍불고기전골', '대파듬뿍 불고기전골'], 'fe_314'],
  [['버섯볶음밥', '뚝딱버섯볶음밥', '뚝딱 버섯 볶음밥', '버섯 볶음밥'], 'gr_342'],
  // 🍄 2026-08-27 창업자 시트27 — 「버섯볶음」 전용 컷이 처음 생겼다.
  //    ⛔ 반드시 «버섯볶음밥 아래»여야 한다 — 위로 올리면 짧은 이름이 긴 이름을 먹어
  //       「버섯볶음밥」이 볶음 그림으로 뜬다(2026-08-15 「탕수육←수육」과 같은 자리).
  //    ⭐ 그 전엔 아래 `stirfryveg`(도형)로 떨어졌다 — 창업자가 *"버섯볶음이 붙어야해"* 라고 짚은 그 자리.
  [['버섯볶음', '모둠버섯볶음', '버섯 볶음'], 'gr_457'],
  [['냉이듬뿍된장찌개', '냉이된장찌개', '냉이 된장찌개'], 'fe_316'],
  [['팽이버섯베이컨전', '팽이버섯 베이컨전', '팽이버섯베이컨', '베이컨전'], 'gr_107'],
  [['들기름두부전골', '들기름 두부전골'], 'fe_318'],
  // 🍱 [2026-08-19] 창업자 새 아이콘 60컷 — ⛔여기(위쪽)에 둬야 아래 넓은 규칙(「국」·「조림」·「볶음」)보다 먼저 걸린다

  // 🥩 갈비 둘 — ⛔순서가 중요하다. 「갈비조림」이 위에 있으면 「초간단 순살 갈비찜」이 안 걸린다
  [['뼈없는순살갈비조림', '초간단순살갈비찜', '초간단 순살 갈비찜', '순살갈비찜'], 'fe_319'],
  [['갈비살조림', '간편갈비조림', '갈비조림'], 'fe_328'],
  [['샤브칼국수', '얼큰샤브칼국수', '얼큰 샤브 칼국수', '샤브 칼국수'], 'gr_230'],
  [['원팬크림파스타', '원팬 크림 파스타'], 'gr_280'],
  [['양지수육', '양지 수육'], 'fe_322'],
  [['항정수육', '항정살수육', '항정 수육'], 'n3058'],   // 창업자 2026-10-28 새 컷(간장에 졸인 항정살 · 묵은지) — 옛 fe_323 은 하얀 수육이라 레시피와 달랐다
  [['항정삼합', '항정살삼합', '항정 삼합'], 'fe_324'],
  [['묵은지볶음', '묵은지 볶음'], 'fe_325'],
  [['고등어묵은지조림', '고등어 묵은지조림'], 'fe_326'],
  // ⛔ `fe_436` 규칙을 지웠다 (2026-08-26) — `fe_168`(483px)이 `fe_436`(423px)보다 커서 «원본이 큰 쪽» 기준으로 갈렸다(CLAUDE.md:936).
  //    ⛔ 파일은 «안 지운다» — 픽커에서만 내렸다(그 키로 저장한 레시피 보호).
  // ⛔ `fe_261`(옛 꽃게탕) 규칙을 지웠다 (2026-08-26) — 위 754줄 `fe_519` 가 먼저 잡아 «죽은 규칙»이다.
  //    📮 창업자 = *"매운꽃게탕도 떼줘 … 설명으로 붙인거라"* → 그 컷이 «꽃게탕»으로 뽑은 것이다.
  //    ⛔ 파일은 «안 지운다» — 그 키로 저장한 레시피가 깨진다(v11.14 방식). 픽커에서만 내렸다.
  [['전찌개', '전골찌개'], 'fe_262'],
  [['대하소금구이', '대하구이', '새우소금구이'], 'gr_419'],
  [['무화과그릭요거트', '무화과 그릭요거트', '무화과요거트'], 'gr_411'],
  [['얼큰라면', '매운라면'], 'fe_395'],
  [['잠봉뵈르샌드위치', '잠봉뵈르', '잠봉뷔르'], 'gr_281'],
  [['아보카도샌드위치', '아보카도 샌드위치'], 'gr_282'],
  [['몽골리안비프', '몽골리안 비프'], 'gr_092'],
  [['수박주스', '수박스무디', '수박에이드'], 'gr_087'],
  [['치킨레터스랩', '치킨 레터스랩', '레터스랩', '상추쌈치킨'], 'fe_270'],
  [['사과연근샐러드', '연근사과샐러드', '연근사과무침'], 'gr_391'],
  [['치킨샐러드', '닭가슴살샐러드'], 'gr_242'],
  [['아보카도샐러드', '아보카도 샐러드'], 'gr_243'],
  [['봄동겉절이', '봄동무침', '봄동'], 'fe_274'],
  [['무화과샌드위치', '무화과 샌드위치'], 'gr_274'],
  [['소바', '메밀소바', '자루소바'], 'fe_396'],
  [['분짜'], 'gr_033'],
  // ⛔ 「오이물김치」는 규칙을 «안» 준다 — 이미 fe_112 가 잘 붙어 있고 둘 다 오이물김치 그림이라
  //    내가 창업자 판정 없이 갈아치울 이유가 없다(규칙 11). 픽커엔 올라가니 골라 쓸 수 있다.
  [['찜닭', '안동찜닭'], 'fe_283'],
  // 🍱🍱 2026-08-12 창업자 새 시트 10장 → 57컷 (fe_204~fe_260). **구체 요리명이라 맨 위에 둔다.**
  //   ⭐ 여기 있는 것은 «겹치지 않는» 자리다. 전용 그림이 이미 있던 열넷
  //      (육개장 fe_28 · 카레라이스 fe_16 · 두부조림 fe_140 · 쌀국수 fe_54 · 깍두기 fe_130 ·
  //       오이무침 fe_36 · 계란말이 fh_k17 · 계란찜 fe_154 ＋ 소스·양념 모둠 여섯) 은
  //      **일부러 규칙을 안 줬다** — 내가 창업자 판정 없이 그림을 갈아치우면 안 된다(규칙 11).
  //      픽커에는 올라가 있으니 창업자가 골라 쓸 수 있고, 「이걸로 바꿔」 하면 그때 규칙을 준다.
  //   ⚠️ **긴 이름이 짧은 이름보다 «먼저»** — 「얼큰소고기무국」이 「소고기무국」 위에 있어야 한다.
  //      `guessFoodIcon` 은 «처음 걸리는 규칙»을 쓰므로 순서가 곧 우선순위다.
  [['골뱅이소면무침', '골뱅이소면', '골뱅이무침'], 'fe_397'],
  [['삼치조림'], 'gr_093'],
  [['삼치구이', '삼치'], 'gr_075'],
  // 🐟 2026-08-27 창업자 시트27 — 「갈치국」 전용 컷.
  //    ⛔ 아래 「갈치」(넓은 말)보다 «위»여야 한다 — 안 그러면 국인데 갈치«구이»가 붙는다.
  //    📮 창업자 = *"갈치국은 다시뽑아야겠다"* → 그 컷이다.
  [['갈치국', '갈치무국', '갈치호박국'], 'gr_458'],
  [['갈치조림'], 'fe_207'],
  [['갈치구이', '갈치'], 'fe_208'],
  [['가자미구이', '가자미'], 'gr_076'],
  [['계란국', '달걀국'], 'gr_321'],
  [['미소된장국'], 'gr_322'],
  [['냉이된장찌개'], 'gr_351'],
  [['냉이된장국', '냉이국'], 'fe_485'],
  // ⛔ 별칭에서 「오징어무국」을 뺐다 — gr_371 은 «얼큰» 오징어국이라 맑은 것까지 먹으면 안 된다.
  [['얼큰오징어국', '오징어국'], 'gr_371'],
  [['전복미역국'], 'gr_318'],
  // ⛔ '냉모밀우동' 은 «뺐다» — 모밀(메밀)과 우동은 다른 면이다. 그림은 우동이다.
  [['냉우동'], 'fe_398'],
  // ⛔ '볶음우동' 은 «뺐다» — `fe_155` 가 이미 「볶음우동」 전용 그림이라 빼앗는다(2026-08-12 검사가 잡았다).
  [['해물볶음우동', '해물우동'], 'fe_399'],
  [['얼큰소고기무국', '얼큰소고기국', '매운소고기무국'], 'fe_478'],
  [['소고기무국', '쇠고기무국', '소고기뭇국'], 'gr_359'],
  [['김치콩나물국', '콩나물김치국'], 'fe_477'],
  [['소고기관자야채볶음', '관자야채볶음'], 'n3051'],   // 창업자 2026-10-02 새 컷 (1번)
  [['육회비빔밥'], 'n3052'],   // 창업자 2026-10-18 새 컷
  [['매콤숙주두부찜'], 'n3053'],   // 창업자 2026-10-18 새 컷
  [['얼갈이 소고기국', '얼갈이소고기국'], 'n3054'],   // 창업자 2026-10-18 새 컷
  [['약밥'], 'n3055'],   // 창업자 2026-10-18 새 컷
  [['두부참치조림', '두부 참치 조림', '두부 참치조림', '두부참치 조림'], 'n3056'],   // 창업자 2026-10-18 새 컷 · 띄어쓴 꼴(2026-10-25 창업자 사진 가져오기 = 「두부 참치 조림」 → 맨 뒤 「조림」 = 오징어조림 사진이 붙었다)
  [['황태해장국'], 'n3057'],   // 창업자 2026-10-18 새 컷
  [['간장진미채'], 'n3050'],   // 창업자 2026-09-30 새 컷 · 간장색 (「기존꺼폐기」 = gr_244 빨간 진미채)
  [['고추장진미채', '진미채볶음', '진미채'], 'n3049'],   // 창업자 2026-09-30 새 컷 (옛 gr_244 폐기 · 파일은 이미 저장된 레시피 때문에 남긴다)
  [['메추리알장조림', '메추리알조림', '메추리알'], 'gr_094'],
  // 🥒 [창업자 2026-08-26] *"애호박새우파스타는 계속 애호박새우볶음으로 붙네 ;; ㅋ"*
  //    ⛔ 홑낱말 **「애호박」**이 있어서 «애호박이 들어간 모든 요리»를 이 볶음 사진이 삼켰다
  //       (애호박새우파스타 · 애호박전 · 애호박된장국 …). 「구체어 먼저」(v10.89)의 그 자리다.
  //    ✅ 요리 이름만 남긴다 — 재료 이름은 `ING_RULES`(냉장고 재료 표)가 따로 맡는다.
  [['애호박새우젓볶음', '애호박볶음', '애호박새우젓'], 'fe_224'],
  [['묵무침'], 'gr_245'],
  [['소세지야채볶음', '소시지야채볶음'], 'gr_388'],
  [['총각김치', '알타리김치'], 'gr_246'],
  [['유부초밥'], 'gr_347'],
  [['시금치무침', '시금치나물'], 'gr_042'],
  // ⛔ '열무물김치' 는 «뺐다» — `fe_111` 이 이미 그 전용 그림이다.
  [['열무김치'], 'gr_043'],
  [['파김치'], 'gr_044'],
  [['해물찜', '아구찜', '아귀찜'], 'gr_264'],
  [['감자볶음', '감자채볶음'], 'gr_265'],
  [['멸치조림', '멸치볶음'], 'gr_266'],
  [['오이지무침', '오이지'], 'gr_045'],
  [['콘치즈', '콘치즈구이'], 'gr_047'],
  [['브라우니'], 'gr_088'],
  [['수박화채', '화채'], 'gr_089'],
  [['무스비', '스팸무스비', '스팸마요무스비'], 'gr_324'],
  [['버터명란구이', '명란버터구이', '명란구이'], 'gr_077'],
  [['두부김치'], 'fe_248'],
  [['바삭황태채', '황태채튀김', '황태채'], 'gr_078'],
  [['알배추전', '배추전'], 'fe_393'],
  // 🍗 창업자 확정 2026-08-12 — 「지코바치킨」→「양념치킨」.
  //   ⛔ 지코바는 «실제 치킨 프랜차이즈 상표»다. 우리가 상표를 출원한 마당에 남의 브랜드명을
  //      아이콘 이름으로 쓰지 않는다. 별칭으로도 안 남긴다(그러면 바꾼 뜻이 없다).
  //   ⭐ '양념치킨' 은 `fh_k20` 이 갖고 있던 말인데 «그림을 보고» 제자리로 돌렸다 —
  //      fh_k20 은 «떡이 들어간 닭강정»이고 이 컷은 «떡 없는 닭»이다. fh_k20 은 '닭강정' 을 그대로 갖는다.
  [['양념치킨'], 'gr_396'],
  [['오이탕탕이', '오이탕탕', '탕탕이'], 'gr_038'],
  [['부추무침', '부추겉절이'], 'gr_039'],
  [['파절이', '파무침'], 'fe_258'],
  // 🍱🍱 2026-08-11 창업자 새 시트 8장 → 48컷. **구체 요리명이라 맨 위에 둔다.**
  //   ⭐ 여기 있는 것은 «겹치지 않는» 자리다. 이미 전용 그림이 있던 넷
  //      (갈비찜 `fe_171`·`fe_184` · 샐러드소스 `fe_175` · 양념게장 `fe_200` · 황태무침 `fe_201`) 은
  //      **일부러 규칙을 안 줬다** — 내가 창업자 판정 없이 그림을 갈아치우면 안 된다(규칙 11).
  //      픽커에는 올라가 있으니 창업자가 골라 쓸 수 있고, 「이걸로 바꿔」 하면 그때 규칙을 준다.
  [['버섯들깨무침', '버섯들깨'], 'fe_156'],
  [['감자전'], 'gr_099'],
  [['낙지볶음'], 'gr_267'],
  [['오징어조림'], 'gr_385'],
  [['깻잎찜'], 'fe_161'],
  // ⛔⛔ 띄어쓴 꼴을 «반드시 같이» 넣는다 — `guessFoodIcon` 은 `제목.includes(낱말)` 이라
  //    띄어쓰기를 «안 뗀다». 「브로콜리 구이」에 「브로콜리구이」는 **안 걸린다.**
  //    2026-08-11 에 새 컷을 넣고도 세 편(브로콜리 구이·오징어 새우전·굴 매생이 떡국)이
  //    그대로 옛 그림이었다 — 검사가 잡았다.
  //    📌 낱말 «안»에 띄어쓰기가 들어가는 제목이면 그 꼴도 같이 적을 것.
  //    ⛔ `guessFoodIcon` 에서 공백을 통째로 떼는 방식은 안 썼다 — 기존 76편엔 회귀가 0이지만
  //       「감자 전골」이 「감자전」에 걸리는 식으로 «유저가 친 제목»에서 넓게 먹을 수 있다.
  [['브로콜리구이', '브로콜리 구이', '브로콜리볶음', '브로콜리 볶음'], 'fe_162'],
  [['오징어새우전', '오징어 새우전', '오징어새우', '해물전'], 'gr_221'],
  [['소세지볶음', '소시지볶음'], 'gr_388'],
  [['피클'], 'fe_165'],
  [['콩나물국밥'], 'gr_311'],
  [['묵밥'], 'fe_487'],
  [['뚝배기파스타', '뚝배기 파스타'], 'gr_400'],
  [['미나리볶음밥'], 'fe_488'],
  [['참치야채덮밥', '참치덮밥'], 'fe_489'],
  [['삼겹살볶음', '대패삼겹볶음'], 'gr_373'],
  [['소고기구이', '소고기스테이크'], 'gr_100'],
  [['간장양념장'], 'gr_362'],
  [['찰밥', '약밥'], 'gr_325'],
  [['양배추볶음'], 'gr_377'],
  [['데리야키장어덮밥', '장어덮밥'], 'gr_340'],
  [['해파리냉채', '냉채'], 'fe_179'],
  [['목살스테이크'], 'gr_101'],
  [['가지볶음'], 'gr_361'],
  [['가지덮밥'], 'fe_182'],
  // 🍆 [2026-09-12 창업자 제공] 쫄깃한 가지무침 — 창업자가 시안 4장 중 ①번으로 확정.
  //    ⛔ 반드시 아래쪽 `[['가지'], 'eggplant']` «위»에 둔다 — 거기 먼저 걸리면 재료 가지 도형이 붙는다.
  [['가지무침'], 'fe_92'],
  // ⛔ 2026-08-27 — 별칭에서 「굴떡국」을 뺐다. gr_315 는 «매생이가 든» 초록 국이라
  //    맑은 굴떡국을 쳐도 매생이국이 떴다. 맑은 쪽은 gr_404(2026-08-27 새 컷)가 맡는다.
  [['굴매생이떡국', '굴 매생이 떡국', '굴 매생이떡국', '매생이떡국', '매생이 떡국'], 'gr_315'],
  [['매운양념장', '고추장양념장', '초고추장'], 'gr_375'],
  [['딸기라떼', '딸기우유'], 'gr_090'],
  [['매운콩나물국밥'], 'gr_312'],
  [['봉골레'], 'gr_426'],
  [['매콤콩나물덮밥', '매운콩나물덮밥', '콩나물덮밥'], 'fe_491'],
  // 🇹🇭 창업자 정정 2026-08-12 — *"느어 픽타이담이야. 이름 이상하게 되어있더라. 바꿔줘."*
  //   ⛔⛔ **「느어팟프릭타이담」은 내가 지어낸 말이었다.** 시트에 인쇄된 라벨은
  //      「태국식 소고기 후추 야채볶음」뿐이었는데, 거기에 내 «지식»으로 태국어 표기를 만들어 붙였다.
  //      📌 **창업자가 준 자료에 없는 말을 넣지 않는다** — 틀려도 아무 검사에 안 걸리고, 창업자만 알아본다.
  //   ⚠️ 띄어쓴 꼴을 «반드시 같이» 넣는다 — `guessFoodIcon` 은 `제목.includes(낱말)` 이라 공백을 안 뗀다.
  [['느어픽타이담', '느어 픽타이담', '후추소고기볶음', '태국식소고기'], 'gr_035'],
  [['콩나물불고기', '매운콩나물불고기'], 'gr_365'],
  [['마늘쫑볶음', '마늘종볶음'], 'gr_005'],
  [['마늘쫑장아찌', '마늘종장아찌'], 'gr_382'],
  [['깻잎장아찌'], 'gr_380'],
  [['마약계란장', '계란장', '달걀장'], 'fe_195'],
  [['구움찰떡', '인절미구이'], 'gr_007'],
  [['간장불고기'], 'gr_006'],
  [['삼겹살구이'], 'gr_102'],
  [['닭봉구이', '닭봉', '윙구이'], 'gr_073'],
  [['충무김밥'], 'gr_063'],
  [['묵은지볶음', '묵은지들기름볶음'], 'fe_325'],
  // 🍱🍱 2026-08-05 창업자 시트 6장 → 16컷. **구체 요리명이라 맨 위에 둔다.**
  //   ⚠️⚠️ 여기 있는 것 중 다섯은 «이미 다른 그림이 먹고 있던» 자리다 — 그 규칙에서 낱말을 빼 왔다:
  //      「계란찜」→`fh_k17`(**계란말이 그림**이었다 🐛) · 「두부간장조림」→`fe_35`(**고추장 매운 두부조림**이었다)
  //      「꼬막·바지락」→`clam`(재료 도형) · 「샤브」→`pot`(냄비 도형) · 「우동」→`fi_j02`(국물 우동)
  //   📌 낱말을 «가져오지» 않고 위에만 얹으면, 아래 규칙이 살아 있어도 여기서 먼저 걸린다.
  //      ⛔ 단 「계란찜」·「두부간장조림」은 아래 규칙에서 **빼야** 한다 — 그건 그림이 «틀린» 것이라 남겨두면 또 걸린다.
  [['간장두부조림', '두부간장조림', '두부조림'], 'gr_055'],
  // ⛔ `fe_141`(옛 닭곰탕) 규칙을 지웠다 (2026-08-26) — 위 749줄 `fe_517` 이 먼저 잡아 «죽은 규칙»이다.
  //    📮 창업자 = *"맑은 닭곰탕은 지피티가 맵게 그릴까봐 그렇게 해놓은거야"* → 그 컷이 «닭곰탕»으로 뽑은 것이다.
  //    ⛔ 파일은 «안 지운다» — 그 키로 저장한 레시피가 깨진다(v11.14 방식). 픽커에서만 내렸다.
  [['양념장', '양념류', '만능간장', '만능양념', '양념만들기'], 'gr_374'],
  [['들깨나물무침', '들깨나물', '들깨무침'], 'fe_143'],
  [['해산물볶음', '해물간장볶음'], 'gr_056'],
  [['매운콩나물무침', '콩나물잡채'], 'gr_414'],
  [['꼬막무침', '꼬막양념무침'], 'fe_146'],
  [['황태채무침', '황태무침', '북어채무침', '북어무침'], 'gr_417'],
  // ⛔ [2026-08-26] `fe_148` 규칙을 뺐다 — **다섯 낱말이 전부 위쪽 규칙에 먼저 걸려 «죽은 줄»이었다**
  //    (황태국·북어국·황태해장국·북어해장국 → `fe_518` · 황태미역국 → `fe_526`. 빼기 전에 다섯 다 돌려서 확인).
  //    ⭐ 그런데 이 죽은 줄이 «이름표»는 살아 있어서(`FOOD_NAMES` 는 규칙의 첫 낱말을 쓴다)
  //       픽커에 **「황태국」이 두 컷** 뜨고 있었다. 규칙을 빼야 `EXTRA_NAMES` 의 「황태국(옛)」이 산다.
  //    ⛔ 파일·픽커 자리는 그대로 — 그 키로 저장한 레시피가 깨진다.
  [['샐러드드레싱', '드레싱'], 'gr_331'],
  [['김치찜'], 'gr_350'],                                    // ⛔「김치찌개」(fh_k02)와 안 겹치게 이 말만
  [['바지락국', '바지락탕', '조개탕', '조개국', '바지락칼국수육수'], 'gr_313'],
  [['샤브샤브', '샤부샤부', '밀푀유나베'], 'gr_314'],
  [['매콤새우장', '매운새우장', '양념새우장'], 'gr_384'],       // 간장새우장은 fe_77 그대로
  [['계란찜', '달걀찜'], 'gr_406'],                            // 🐛 여태 계란말이(fh_k17)가 먹고 있었다
  [['볶음우동', '야끼우동', '우동볶음'], 'fe_400'],             // 국물 우동은 fi_j02 그대로
  // 🍱🍱 2026-08-01 창업자 새 시트 37컷 — **전부 구체 요리명이라 맨 위에 둔다.**
  //   ⚠️ 아래에 있으면 범용 규칙에 먼저 먹힌다. 실제로 그러고 있었다:
  //      「탕수육」→`fried`(튀김 도형) · 「무생채」→`radish`(무 도형) · 「스튜」→`stew` · 「소스」→`jar`
  //      「깍두기」→배추김치 · 「김치전」→파전 · 「두루치기」→제육
  //      = **진짜 그림이 있는데 도형이나 딴 요리가 붙고 있었다.**
  [['콩나물밥', '콩나물비빔밥'], 'gr_437'],
  [['오야꼬동', '오야코동', '닭계란덮밥'], 'fe_493'],
  [['꼬막비빔밥', '꼬막밥', '꼬막무침밥'], 'gr_407'],
  [['돼지갈비', '돼지 갈비', '생갈비'], 'gr_108'],
  [['마늘갈비살', '갈비살', '마늘등갈비'], 'gr_220'],
  // ⛔ `fe_102` 규칙을 통째로 지웠다 (2026-08-26).
  //    「달래양념장·달래장」은 원본이 큰 `fe_500` 으로 갔고(CLAUDE.md:936 기준),
  //    ⭐ 남은 「양념장·만능간장」은 **위 1027줄 `fe_142` 가 이미 다 잡고 있었다** — 즉 죽은 규칙이었다.
  //    (`fe_142` 400px ↔ `fe_102` 319px → 같은 기준으로도 `fe_142`)
  //    ⛔ 파일 `fe_102.png` 는 «안 지운다» — 픽커에서만 내렸다(그 키로 저장한 레시피 보호).
  [['야키니쿠', '야끼니꾸'], 'gr_413'],
  [['우엉조림', '우엉볶음', '우엉'], 'fe_104'],
  [['연근조림', '연근볶음'], 'fe_105'],
  [['부타노가쿠니', '부타카쿠니', '돼지고기조림', '목살조림'], 'gr_031'],
  [['육전'], 'fe_107'],
  [['무생채', '무채', '무김치', '열무김치'], 'fe_108'],
  [['회덮밥', '회비빔밥'], 'gr_438'],
  [['레터스랩', '쌈채소', '상추쌈', '쌈밥상'], 'fe_270'],
  [['열무물김치', '열무국물김치'], 'fe_111'],
  [['오이물김치', '오이지'], 'gr_095'],
  [['나박물김치', '나박김치'], 'gr_096'],
  // ⛔⛔ **「구체어 먼저」** — 창업자 제보 2026-08-18 *"누룽지 삼계탕에 이모지같은게 들어있어"* 를 파다 나왔다.
  //    「누룽지삼계탕」이 아래 «누룽지»(`fe_114` 오징어누룽지)에 먼저 먹혀 **엉뚱한 그림**이 붙고 있었다.
  //    📌 2026-08-15 「탕수육이 수육에 먹힌 것」과 **같은 자리**다 — 짧은 낱말이 긴 이름을 삼킨다.
  //    ⭐ 삼계탕 규칙(`fh_k06`)은 한참 아래(1100줄대)라 여기서 먼저 잡아야 한다.
  //    🔒 `check-foodtab` ⑦ 이 이 순서가 뒤집히면 배포를 막는다.
  [['누룽지삼계탕', '누룽지 삼계탕', '누룽지백숙', '누룽지 백숙'], 'fh_k06'],
  [['누룽지탕', '누룽지', '눌은밥'], 'fe_114'],
  [['나시고랭', '나시고랑', '인도네시아볶음밥'], 'fe_115'],
  [['연근샐러드', '연근무침'], 'fe_116'],
  [['매운오징어볶음', '오징어짬뽕볶음'], 'fe_415'],
  [['간장오징어볶음', '간장오징어'], 'gr_253'],
  [['해물전', '해물파전', '해산물전'], 'gr_403'],
  [['오이소박이', '오이김치'], 'gr_079'],
  [['스키야키', '스끼야끼'], 'fe_121'],
  [['굴당면', '굴잡채'], 'gr_224'],
  [['굴떡국', '굴국'], 'gr_404'],
  [['궁채나물', '궁채', '줄기상추'], 'gr_080'],
  // 🐛🐛 [2026-08-15] 「탕수육」이 «바로 아래» 「수육」에 먹히고 있었다 — 창업자 *"탕수육 1줄은 고치자"*
  //   「탕수**육**」 안에 「수육」이 들어 있어서, 위에서부터 훑는 규칙이 여기서 멈추고
  //   **수육(보쌈 고기) 그림 `fe_125`** 를 돌려줬다. 진짜 탕수육 그림 `fe_91` 은 10줄 아래라 영영 못 갔다.
  //   ⛔⛔ **같은 자리를 두 번 밟았다** — 그 아래 주석에 *"탕수육은 아래 `fried` 규칙에 먼저 먹히고 있었다"*
  //      고 적혀 있다. 그때 «아래»만 보고 고쳤고 **바로 위의 「수육」은 못 봤다.**
  //   📌 원칙은 이미 있었다 — *"최상단 = 더 구체적이라 반드시 먼저 잡아야 하는 것"*(구체어 먼저).
  //      🔒 그래서 이번엔 규칙이 아니라 **게이트로 막는다** → `check-foodtab.mjs` ⑦
  //   ⚠️ 「찹쌀탕수육」은 «꿔바로우»(fe_47)가 맞다 — 「탕수육」보다 더 구체적이라 반드시 «위»에 둔다.
  //      (옛 판에서는 이것도 「수육」에 먹혀 보쌈 고기가 떴다)
  [['꿔바로우', '꿔바로', '궈바로우', '찹쌀탕수육'], 'gr_425'],
  [['탕수육'], 'fe_91'],
  [['돼지고기수육', '수육', '보쌈수육', '편육'], 'gr_441'],
  [['스튜', '비프스튜', '크림스튜'], 'fe_429'],
  [['소스', '디핑소스'], 'gr_333'],
  [['두루치기'], 'gr_387'],
  [['김치전', '김치부침개'], 'gr_097'],
  // 🥣 2026-08-27 — gr_002 → gr_249. 📮창업자 = *"전복죽은 손잡이 컷 이상해서 빼야해."*
  //    ⛔ gr_002 를 픽커에서만 내렸더니 «자동매칭은 그대로 남아» 제목을 치면 여전히 그 컷이 떴다.
  //    ⭐ gr_249 도 전복죽이고 이미 픽커에 있다(EXTRA_NAMES) — 새로 뽑을 게 없다.
  [['전복죽', '전복영양죽'], 'gr_249'],
  [['된장찌개', '된장국', '강된장'], 'fe_133'],
  // 🐛 「탕수육」은 진짜 그림(`fe_91`)이 있는데 아래 `fried`(튀김 도형) 규칙에 먼저 먹히고 있었다.
  //    ⛔ 2026-08-15: 이 자리로는 **못 온다** — 위 「수육」이 먼저 잡는다. 규칙을 그 «위»로 옮겼다.
  // ⚠️ 최상단 = "더 구체적이라 반드시 먼저 잡아야 하는 것"만. (2026-07-28)
  //    전복솥밥은 아래 '솥밥'(fe_04)에, 비빔국수는 '비빔면'(fe_18)에 먼저 걸려버려서 여기로 올림.
  [['전복솥밥', '전복밥', '전복영양밥'], 'gr_001'],
  // ── 🍳 2026-08-02 창업자 시트 6컷 — 8월 주간 레시피용. 전부 «범용 규칙보다 먼저» 잡아야 한다
  //    (안 그러면 훈제오리 깻잎볶음이 아래 '볶음'(fe_64)에, 오징어숙회가 '회'(fe_72)에 먼저 걸린다).
  [['훈제오리깻잎볶음', '훈제오리 깻잎볶음', '훈제오리볶음', '훈제오리'], 'fe_134'],
  [['토마토달걀볶음', '토마토계란볶음', '토마토달걀', '토마토계란'], 'fe_135'],
  [['오징어숙회', '숙회'], 'fe_136'],
  [['깻잎고기전', '깻잎전'], 'gr_402'],
  [['야채볶음', '채소볶음', '모듬채소볶음', '모듬야채볶음'], 'gr_051'],
  [['브로콜리볶음'], 'gr_052'],
  // ── 🍱 예시 보충 세트(2026-07-24·창업자 생성) — 특정 요리 전용. 맨 위(생선·아보카도 등 광범위 규칙보다 먼저). ──
  [['참치마요덮밥', '참치마요'], 'fe_01'],
  [['명란아보카도덮밥', '명란아보카도', '명란 아보카도'], 'fe_02'],
  [['간장버터달걀밥', '간장버터 달걀밥', '버터달걀밥', '달걀밥', '계란밥'], 'fe_03'],
  [['버섯솥밥', '버섯 솥밥', '영양솥밥', '솥밥'], 'gr_343'],
  [['비프페퍼라이스', '페퍼라이스', '페퍼런치'], 'gr_427'],
  [['야채포케', '야채 포케', '채소포케', '베지포케'], 'fe_07'],
  [['포케볼', '포케 볼', '포케'], 'gr_349'],
  [['감바스'], 'gr_439'],
  [['팟타이', '팟타이면', '패드타이'], 'gr_036'],
  // 🌏 태국·베트남 9종 (2026-07-26 창업자 제공, item④) — 구체 요리명이라 국수·샐러드 등 범용 규칙보다 먼저.
  [['뿌팟퐁커리', '뿌팟퐁', '푸팟퐁커리', '게살커리', '크랩커리', '게커리'], 'gr_025'],
  [['월남쌈', '월남 쌈', '라이스페이퍼', '고이꾸온', '생춘권', '라이스페이퍼롤'], 'gr_026'],
  [['분보싸오', '분보사오', '분보싸우', '분보'], 'gr_027'],
  [['스프링롤', '스프링 롤', '짜조', '베트남춘권', '월남튀김만두', '프라이드스프링롤'], 'gr_028'],
  [['쏨땀', '쏨탐', '파파야샐러드', '그린파파야샐러드', '쏨땀무'], 'gr_410'],
  [['반미', '바인미', '반미샌드위치', '베트남샌드위치'], 'gr_061'],
  [['반쎄오', '바인쎄오', '반세오', '베트남부침개', '반쌔오'], 'gr_062'],
  [['불고기'], 'gr_365'],
  [['상추겉절이', '상추 겉절이'], 'fe_11'],
  [['공심채'], 'gr_379'],
  [['버섯전골', '두부전골', '들깨버섯', '버섯 전골', '전골'], 'gr_368'],
  [['묵채', '묵무침', '도토리묵'], 'fe_14'],
  [['스무디'], 'gr_014'],
  // ── 🍱 예시 보충 2차(2026-07-24·창업자 생성) — 앱에 없던 요리 6종. 범용/한식 규칙보다 먼저. ──
  [['크루키', '크로키', '크룩키'], 'fe_17'],
  [['불닭냉면', '불닭비빔면', '비빔냉면', '비빔국수', '비빔면'], 'fe_18'],
  [['요거트아이스크림', '요거트 아이스크림', '프로즌요거트', '요거트파르페', '요거트 파르페', '그릭요거트', '요거트볼'], 'fe_19'],
  [['김치볶음밥', '김볶'], 'gr_337'],
  [['참치김치감태주먹밥', '감태주먹밥', '참치김치주먹밥', '주먹밥'], 'gr_319'],
  // 예시 보충 3차 — 생고기(대구뭉티기·육회). '소고기/고기' 범용보다 먼저.
  [['대구뭉티기', '뭉티기', '뭉티기회'], 'fe_22'],
  [['육회', '육깻무', '육회깻잎', '육사시미', '육사'], 'gr_082'],
  // 예시 보충 4차 — 파스타·볶음·샌드위치. '파스타=스파게티' 같은 뜻으로 함께 묶음. 범용 파스타(fy_y03)보다 먼저.
  [['새우크림파스타', '새우크림스파게티', '새우 크림 파스타', '새우로제', '갈릭새우파스타'], 'gr_276'],
  [['로제파스타', '로제스파게티', '로제 파스타', '로제크림파스타'], 'gr_277'],
  [['양배추돼지고기볶음', '양배추돼지고기', '양배추제육', '양배추 돼지'], 'gr_376'],
  [['치즈샌드위치', '치즈 샌드위치', '햄치즈샌드위치'], 'gr_294'],
  // ── 🍱 예시 보충 5차(2026-07-24·빈칸 리스트 24종) — 범용/한식 규칙보다 먼저. ──
  [['뼈해장국', '뼈다귀해장국', '감자탕전골'], 'gr_370'],
  [['순댓국', '순대국', '순대국밥'], 'gr_228'], // '순대'(단독)는 fh_k31 유지
  // ⬇️ [2026-08-26] 픽커에서 내렸고 이름도 새 컷(gr_229)이 가져갔다 — 규칙 줄째 뺐다. 파일은 보존 · fe_31
  [['오징어덮밥', '낙지덮밥', '주꾸미덮밥', '쭈꾸미덮밥'], 'gr_346'],
  [['오징어볶음', '오징어채볶음', '낙지볶음', '주꾸미볶음', '쭈꾸미볶음'], 'fe_75'],
  [['장조림', '메추리알장조림', '계란장조림', '깻잎장조림'], 'gr_386'],
  // ⛔ 「두부조림·두부간장조림」을 뺐다 — 이 그림은 «고추장 매운» 두부조림이다. 간장 조림은 fe_140(2026-08-05)
  // ⛔ 「매운두부조림·두부고추장조림」을 통째로 `fe_502` 로 옮겼다 (2026-08-26 · 위 규칙 참조).
  //    ＝ 같은 요리인데 원본이 `fe_35` 280px ↔ `fe_502` 427px 이라 큰 쪽으로 간다(CLAUDE.md:936 기준).
  //    파일 `fe_35.png` 는 «안 지운다» — 픽커에서만 내렸다.
  [['오이무침', '오이초무침', '오이생채'], 'gr_037'], // '오이'(단독)는 cucumber 유지
  [['잔치국수'], 'gr_226'],
  [['콩국수'], 'fe_38'],
  [['호떡'], 'gr_012'],
  [['와플', '크로플', '와플러'], 'gr_412'],
  [['리조또', '리조토', '리소토'], 'gr_401'],
  [['알리오올리오', '알리오 올리오', '알리오', '오일파스타', '오일 파스타'], 'gr_295'],
  [['브런치', '브런치플레이트', '브런치 플레이트', '아침플레이트'], 'gr_299'],
  [['가라아게', '치킨가라아게', '닭가라아게', '가라아게동'], 'gr_032'],
  [['규동', '소고기덮밥', '규니쿠동'], 'gr_431'],
  [['꿔바로우', '꿔바로', '궈바로우', '찹쌀탕수육'], 'gr_425'],
  // 📮 창업자 2026-09-09 = "이제 그 두개 다 내려 삭제해 영구삭제" — fe_85 는 «만화체»(선화 조각케이크)라 영구삭제했다.
  //   ⛔ 되살리지 말 것. 이 규칙이 살아 있는 한 「케이크」로 지은 레시피가 전부 만화체 표지를 받았다 — fe_188 과 «똑같은 덫»이다.
  [['딸기케이크', '조각케이크', '생일케이크', '케이크'], 'gr_016'],  // gr_016 = 실사 딸기 생크림케이크 (883줄 '생크림케이크'와 같은 컷)
  [['티라미수'], 'gr_010'],
  [['팥빙수', '빙수', '눈꽃빙수', '인절미빙수'], 'gr_011'],
  // ── 🍱 예시 보충 7차(2026-07-28·32종) — 창업자 제보 "가지덮밥·목살조림·치킨·전복·묵은지볶음 인식 안 됨" 대응.
  //    ⚠️ 여기엔 '구체 요리'만. 범용 조리법(덮밥·조림·볶음·무침·국)은 맨 아래 조리법 구역에 둔다
  //    (범용이 위에 있으면 "오징어덮밥" 같은 구체 규칙이 영영 안 걸린다).
  [['전복', '전복찜', '전복버터구이', '전복구이', '전복죽'], 'gr_238'], // ※'전복솥밥'은 더 위(최상단)에서 fe_74로 먼저 잡는다
  [['고추장장아찌', '매운장아찌', '고추장아찌'], 'gr_236'],
  [['간장장아찌', '장아찌', '마늘종장아찌', '양파장아찌', '깻잎장아찌'], 'gr_235'],
  [['오징어볶음', '오징어채볶음'], 'fe_75'], // fe_33(기존)보다 얼굴 있는 새 버전 우선
  // ⭐ 「양념게장」은 «먼저» 매운 컷으로 — 한 줄에 묶어 두니 둘 다 간장게장 그림이 붙었다(2026-08-14 전수조사)
  [['양념게장'], 'fe_200'],
  [['간장게장', '게장'], 'fe_76'],
  [['새우장', '간장새우'], 'fe_77'],
  [['연어장', '연어덮밥'], 'gr_237'],
  [['LA갈비', 'la갈비', '엘에이갈비', '소갈비구이', '갈비구이'], 'gr_098'],
  [['닭갈비', '치즈닭갈비'], 'gr_366'],
  [['솥밥', '영양솥밥', '버섯솥밥', '가마솥밥'], 'gr_343'],
  [['치킨', '후라이드', '프라이드치킨', '순살치킨', '통닭', '깐풍치킨'], 'fe_65'],
  [['회', '사시미', '모둠회', '광어회', '연어회'], 'gr_279'],
  [['파니니', '파니뇨', '그릴샌드위치'], 'gr_298'],
  [['맑은국', '두부국', '뭇국', '북엇국', '콩나물국'], 'gr_352'],
  [['얼큰한국', '칼칼한국', '얼큰이', '해장국'], 'gr_370'],
  [['쿠키', '비스킷', '초코칩쿠키'], 'gr_008'],
  [['브런치', '브런치플레이트', '브런치 플레이트', '아침플레이트'], 'gr_299'], // fe_44 대체(플레이팅 더 풍성)
  [['피자', '화덕피자', '페퍼로니피자'], 'fe_456'],
  [['빠에야', '파에야', '해물빠에야'], 'gr_289'],
  [['자장면', '짜장면', '간짜장'], 'gr_409'],
  [['군만두', '야끼교자', '교자'], 'gr_084'],   // ⚠️구체어 먼저 — 아래 '만두'에 먹히면 안 된다
  [['만두', '물만두', '찐만두', '왕만두'], 'gr_066'],
  [['쉐이크', '셰이크', '스무디', '밀크쉐이크'], 'gr_014'],
  [['과일주스', '오렌지주스', '생과일주스', '주스', '에이드'], 'gr_015'],
  // 예시 보충 6차 — 묵은지/김치 파스타, 베이컨 크림파스타(얼굴 있는 새 버전). 범용 파스타(fy_y03)보다 먼저.
  [['묵은지파스타', '묵은지 파스타', '묵은지들기름파스타', '묵은지 들기름 파스타', '김치파스타', '김치 파스타', '김치스파게티'], 'gr_296'],
  [['베이컨크림파스타', '베이컨 크림 파스타', '베이컨크림스파게티', '까르보나라', '카르보나라', '카보나라', '크림파스타', '크림 파스타'], 'gr_297'],
  // ── 🍚 한식 완성요리 PNG(진짜 음식같은 아이콘) — 제목에 뜨면 자동. SVG보다 먼저, 구체어 우선. ──
  [['돌솥비빔밥', '비빔밥'], 'gr_048'],
  [['김치찌개'], 'fh_k02'],
  [['된장찌개', '된장국', '강된장'], 'gr_351'],
  [['순두부'], 'gr_369'],
  [['미역국'], 'gr_367'],
  [['누룽지삼계탕', '삼계탕', '백숙'], 'fh_k06'],
  [['부대찌개'], 'fh_k07'],
  [['떡국'], 'fh_k08'],
  [['만둣국'], 'gr_316'],
  [['갈비탕', '설렁탕', '곰탕', '도가니탕'], 'fh_k10'],
  // 🌶 [2026-09-14] 「매운」이 붙으면 빨간 컷이다 — ⛔이 줄이 «위»에 있어야 아래 홑낱말 규칙에 안 먹힌다
  [['매운소갈비찜', '매운 소갈비찜', '매운갈비찜', '매운 갈비찜'], 'n3023'],
  [['갈비찜'], 'fh_k11'],
  // ⛔ 「찜닭」을 뗐다 (2026-08-26) — 창업자가 88칸 판에서 `fe_283` 쪽을 직접 골랐다.
  //    파일 `fe_419.png` 는 «안 지운다»(그 키로 저장한 레시피가 깨진다) · 닭볶음탕·닭도리탕은 다른 요리라 그대로 둔다.
  [['닭볶음탕', '닭도리탕'], 'fe_419'],
  [['제육볶음', '제육', '두루치기'], 'gr_387'],
  [['삼겹살', '오겹살', '목살구이'], 'fh_k14'],
  [['잡채'], 'gr_104'],
  // ⛔ 「계란찜」을 뺐다 — 이 그림은 «계란말이»다. 여태 계란찜 제목에 계란말이가 붙고 있었다(2026-08-05)
  [['고등어조림', '갈치조림', '생선조림', '고등어무조림', '코다리조림'], 'fh_k19'],
  // ⛔⛔ **요리 이름과 «재료 이름»을 한 규칙에 섞지 않는다** (2026-08-14 창업자 *"두부참치찌개에 왜 고등어구이가 들어가있는지 의문"*)
  //    전엔 여기에 「참치·명태·대구…」가 같이 있어서 **「두부참치찌개」가 이 줄에 먼저 걸려 생선구이 그림**이 붙었다.
  //    ⭐ 재료 낱말은 아래 `fish`(재료 도형) 줄이 이미 받고 있다 — 거기 있는 걸 여기 또 두면 «구이»로 끌려온다.
  //    ✅ 그래서 이 줄엔 **「구이」로 읽히는 생선 이름만** 남긴다.
  [['생선구이', '고등어구이', '갈치구이', '삼치구이', '조기구이', '임연수구이', '꽁치구이', '가자미구이', '생선'], 'fh_k18'],
  // ⛔ '양념치킨' 을 «뗐다» — 이 그림엔 떡이 들어 있어 닭강정이다. 양념치킨은 `fe_251`(떡 없는 닭).
  [['닭강정'], 'gr_222'],
  [['동그랑땡', '완자전', '고기전'], 'gr_223'],
  [['김밥'], 'fh_k22'],
  [['라볶이'], 'gr_065'],
  [['물냉면'], 'gr_225'],
  [['물냉면', '냉면', '비빔냉면', '막국수', '메밀국수'], 'gr_225'],
  [['칼국수'], 'fh_k26'],
  [['짜장면', '짜장', '간짜장'], 'gr_409'],
  [['파전', '부침개', '지짐', '호박전', '김치전'], 'fh_k29'],
  [['순대'], 'gr_064'],
  [['배추김치', '포기김치', '겉절이', '깍두기'], 'gr_081'],
  [['시금치'], 'gr_042'],
  [['어묵볶음'], 'fh_k34'],
  [['콩나물'], 'gr_389'],
  // 🥣 2026-08-27 창업자 시트27 — 옛 카와이 `fh_k36` «하나»가 죽 갈래를 통째로 맡고 있었다.
  //    갈래마다 제 컷을 준다. ⛔「전복죽」은 위(gr_249)에서 이미 잡히므로 여기서 뺐다(죽은 줄이었다).
  //    ⛔ `fh_k36` 은 규칙에서 아예 내렸다 — 「누룽지」로 남기려 했더니 위 `fe_114`(오징어누룽지)가
  //       먼저 잡아 «도달 못 하는 줄»이 되고, 이름표만 「누룽지」로 붙어 그림(죽)과 어긋났다.
  //       이름표는 `EXTRA_NAMES` 로 옮겼다(2026-08-27 「이름표 정리」와 같은 결).
  [['호박죽', '단호박죽'], 'gr_454'],
  [['팥죽', '동지팥죽'], 'gr_455'],
  [['야채죽', '채소죽'], 'gr_459'],
  [['흰죽', '쌀죽'], 'gr_456'],
  // ── 🍝 양식 완성요리 PNG(2026-07-23) — SVG보다 먼저, 구체어 우선. ──
  [['피자', '마르게리타', '고르곤졸라'], 'fe_456'],
  [['스파게티', '미트소스', '볼로네제', '토마토파스타'], 'gr_430'],
  [['크림파스타', '까르보나라', '카르보나라', '로제파스타', '파스타'], 'fe_446'],
  [['크림수프', '콘스프', '감자수프', '양송이수프', '포타주', '수프', '스프'], 'gr_291'],
  [['샐러드'], 'gr_429'],
  [['햄버거', '버거'], 'gr_292'],
  [['스테이크', '함박스테이크', '함박'], 'gr_293'],
  [['그라탕', '그라탱', '라자냐'], 'gr_399'],
  [['샌드위치'], 'gr_428'],
  [['오므라이스', '오믈렛'], 'gr_283'],
  [['키쉬'], 'gr_284'],
  [['연어스테이크', '훈제연어'], 'gr_285'],
  [['팬케이크', '핫케이크'], 'gr_009'],
  [['클램차우더', '차우더'], 'gr_286'],
  // ── 🥢 중식 완성요리 PNG(2026-07-23) ──
  [['짬뽕'], 'gr_440'],
  [['딤섬', '샤오롱바오', '소룡포'], 'gr_408'],
  [['볶음밥', '계란볶음밥', '새우볶음밥'], 'gr_306'],
  // ⛔⛔ 이름표가 「깐풍새우」였는데 **그림에 새우가 한 마리도 없다**(2026-08-10 전수 판독 · 3배로 확인).
  //    두부·파프리카·튀긴 고기뿐이라 창업자 판정 = **「깐풍기」**.
  //    ⭐ 첫 낱말이 이름표가 된다(`FOOD_NAMES` 가 `keys[0]` 을 쓴다) → 「깐풍기」를 맨 앞에.
  //    ⛔ 새우 요리(깐풍새우·탕수새우)는 **새우가 그려진 `fj_c11` 로 보낸다** — 아래 줄.
  //       이름표만 고치면 「깐풍새우」를 친 사람은 여전히 새우 없는 그림을 받는다(반쪽 수정).
  [['깐풍기', '깐풍닭'], 'gr_307'],
  [['마파두부'], 'gr_308'],
  [['고추잡채', '고추잡채밥'], 'gr_309'],
  [['중화계란탕', '계란탕'], 'fe_466'],
  [['슈마이', '하가우'], 'gr_310'],
  [['볶음면', '울면', '기스면'], 'gr_300'],
  [['마라탕', '마라'], 'gr_083'],
  // ⭐ 「깐풍새우」·「탕수새우」가 여기로 왔다 — 새우 요리엔 «새우가 그려진» 컷이라야 한다(2026-08-10).
  [['깐쇼새우', '칠리새우', '깐풍새우', '탕수새우'], 'gr_302'],
  [['우육면', '중화국수', '우육탕면'], 'gr_303'],
  [['팔보채'], 'gr_304'],
  [['동파육', '동파'], 'gr_305'],
  // ── 🥟 분식·간식 완성요리 PNG(2026-07-23) — 일식 '튀김'보다 먼저(구체어 우선). ──
  [['어묵꼬치', '오뎅꼬치', '꼬치어묵'], 'gr_067'],
  [['오뎅탕', '어묵탕', '어묵국'], 'fb_b02'],
  [['모둠튀김', '분식튀김'], 'gr_398'],
  [['쫄면'], 'gr_068'],
  [['핫도그', '콘도그', '핫바'], 'gr_021'],
  [['토스트', '길거리토스트', '계란토스트'], 'gr_070'],
  [['감자튀김', '프렌치프라이', '감자스틱'], 'fe_503'],
  [['슬러시', '슬러쉬'], 'fb_b09'],
  // ── 🍣 일식 완성요리 PNG(2026-07-23) ──
  // ⛔ 8/24 새 초밥 컷(gr_330)으로 갈아끼웠다가 되돌렸다 — `store.jsx` 의 옛 키 마이그레이션 표가
  //    `fi_j01 → fe_494` 로 못 박혀 있어서, 규칙만 바꾸면 «이미 저장된 초밥 레시피»가 갈 곳을 잃는다.
  //    ⭐ gr_330 은 픽커에 있어 직접 고를 수 있다. 표까지 같이 옮길 때 규칙도 함께 옮긴다.
  [['초밥', '스시', '니기리', '생선초밥'], 'fe_494'],
  [['우동'], 'gr_421'],
  [['모듬튀김', '튀김', '텐푸라', '새우튀김'], 'fe_503'],
  [['라멘'], 'gr_433'],
  [['모둠초밥', '모듬초밥', '초밥세트'], 'gr_434'],
  [['타코야키', '문어빵'], 'gr_423'],
  [['연어롤', '데마키'], 'gr_436'],
  [['사시미', '모둠회', '모듬회', '생선회'], 'gr_279'],
  [['오니기리', '주먹밥', '삼각김밥'], 'gr_420'],
  [['카이센동', '해산물덮밥', '지라시'], 'gr_422'],
  [['미소국', '미소된장국', '미소시루'], 'gr_435'],
  [['김초밥', '마키'], 'gr_432'],
  // ── 완성 요리(카테고리) — 요리명이면 대표 아이콘 ──
  [['파스타', '스파게티', '까르보나라', '카르보나라', '알리오', '뇨끼', '라자냐', '라비올리', '펜네', '봉골레'], 'pasta'],
  [['비빔밥', '비빔국수', '비빔면', '비빔'], 'bibimbap'],
  [['김밥'], 'gimbap'],
  [['초밥', '스시', '유부초밥'], 'sushi'],
  [['샐러드'], 'salad'],
  [['전골', '샤브', '나베', '밀푀유'], 'pot'],
  [['찌개', '스튜'], 'stew'],
  [['마라탕', '마라', '육개장', '매운탕', '동태탕'], 'gr_323'],
  [['크림수프', '수프', '스프', '포타주', '차우더'], 'soup'],
  [['탕수육', '돈까스', '돈가스', '까스', '텐동', '가라아게', '고로케', '너겟', '튀김', '프라이', '후라이드'], 'fried'],
  // ── 🍳 범용 조리법(2026-07-28) — 구체 요리에 하나도 안 걸렸을 때 잡아주는 안전망.
  //    창업자 제보 "가지덮밥·목살조림·묵은지볶음이 아이콘 없음". 아래 SVG(stirfry·donburi…)보다 위에 둬서
  //    밋밋한 도형 대신 얼굴 있는 예쁜 컷이 붙게 한다. ⚠️ 더 위로는 올리지 말 것 — 위의 구체 규칙들이 가려진다.
  [['덮밥'], 'gr_339'],                 // 가지덮밥·제육덮밥… (장어덮밥·오징어덮밥 등 전용컷은 위에서 이미 잡힘)
  [['조림'], 'gr_385'],                 // 목살조림·돼지고기조림… (두부조림·생선조림은 위에서 잡힘)
  [['무침', '겉절이', '생채'], 'gr_392'], // 나물무침·골뱅이무침… (오이무침은 위에서 잡힘)
  [['제육', '두루치기', '주꾸미', '쭈꾸미', '낙지볶음', '오징어볶음', '매운볶음', '고추장볶음', '불고기볶음'], 'stirfryspicy'],
  [['야채볶음', '채소볶음', '가지볶음', '버섯볶음', '애호박볶음', '나물볶음', '감자볶음', '어묵볶음', '멸치볶음', '두부조림'], 'stirfryveg'],
  [['마파', '잡채'], 'stirfry'],
  // 🍳 남은 '볶음' 전부(위 구체 규칙에 안 걸린 것)
  // ⛔ 2026-08-29 창업자 제보 = *"레시피 기본인식했는데 남편폰. 또 카와이 아이콘이 자동인식됐어."*
  //    「차돌박이 볶음」에 **얼굴 달린 카와이 `fe_64`** 가 붙었다(창업자 폰 캡처).
  // ⭐ 뿌리 = 8/27 에 새 사진 119컷으로 갈아끼울 때 **이름이 1:1로 짝지어진 컷만** 바꿨다.
  //    여기처럼 「볶음」이라는 «넓은 낱말»이 부르는 «일반 컷»은 짝이 없어서 옛 카와이가 그대로 남았다.
  // ⚠️ 그래서 이 자리는 «가장 많은 요리가 지나가는 문»이다 — 한 줄이 수십 편의 표지를 정한다.
  [['볶음', '볶이'], 'gr_387'],

  // ── 면·밥·떡·빵 ──
  [['국수', '잔치', '소면'], 'guksu'],
  [['라면', '우동', '냉면', '쫄면', '당면', '짜장', '짬뽕', '소바', '면'], 'fe_395'],
  [['덮밥', '규동'], 'donburi'],
  // 🍚 공기밥(맨밥) 아이콘은 뺐다(창업자 2026-07-29) — 레시피 표지에 흰밥 한 공기가
  //    붙으면 '요리'로 안 보인다. 여기로 떨어지던 말들은 예쁜 컷으로 돌린다.
  [['볶음밥', '필라프'], 'gr_306'],                       // 볶음밥 계열
  [['죽'], 'gr_456'],                           // 위에서 안 걸린 죽(전복죽·호박죽 등은 이미 잡힘) — 2026-08-27 옛 카와이 fh_k36 → 새 실사
  [['버섯솥밥', '현미', '쌀', '밥'], 'gr_343'],               // 남은 '밥'은 솥밥으로(맨밥 대신)
  // 🍖 [2026-08-15] 「떡갈비」가 «떡» 에 먹히고 있었다 — 갈비가 아니라 **떡 도형**이 붙었다.
  //   ⛔ 오늘 밤 고친 「탕수육 ← 수육」과 **같은 자리**다(구체어 먼저). 그래서 「떡」보다 위에 둔다.
  //   ⚠️ `fh_k21`(동그랑땡)은 **임시 그림**이다 — 떡갈비 전용 컷이 아직 없다.
  //      납작한 patty 여러 개라 «형태»가 제일 가깝지만 색이 옅다. 창업자 컷이 오면 갈아끼운다.
  [['떡갈비'], 'fe_305'],
  [['떡볶이', '가래떡', '떡'], 'tteok'],
  [['식빵', '토스트', '크루아상', '베이글', '바게트', '샌드위치', '빵'], 'bread'],
  // ── 채소 ──
  [['배추'], 'cabbage'],
  [['김치', '겉절이', '깍두기'], 'kimchi'],
  [['콩나물', '숙주'], 'sprout'],
  [['상추', '깻잎', '쌈', '시금치', '나물', '청경채', '채소', '야채'], 'lettuce'],
  [['양파'], 'onion'],
  [['마늘'], 'garlic'],
  [['파프리카', '피망', '파프'], 'pepper'],
  [['대파', '쪽파', '실파', '파'], 'greenOnion'],
  [['감자', '고구마'], 'potato'],
  [['당근'], 'carrot'],
  [['고추장'], 'gochujang'],
  [['된장', '쌈장', '청국장'], 'doenjang'],
  [['고추', '고춧', '청양'], 'chili'],
  [['토마토'], 'tomato'],
  [['오이'], 'cucumber'],
  [['가지'], 'eggplant'],
  [['옥수수', '콘'], 'corn'],
  [['버섯', '표고', '느타리', '팽이', '양송이'], 'mushroom'],
  [['브로콜리'], 'broccoli'],
  [['완두', '병아리콩', '렌틸', '대두', '콩'], 'beans'],
  // ── 고기·해산물 ──
  [['삼겹', '베이컨', '돼지', '목살', '항정'], 'pork'],
  [['닭', '치킨'], 'chicken'],
  [['소고기', '쇠고기', '스테이크', '불고기', '갈비', '차돌', '우삼겹', '한우', '정육', '고기'], 'beef'],
  [['새우'], 'shrimp'],
  [['오징어', '한치', '문어', '낙지', '주꾸미'], 'squid'],
  [['조개', '홍합', '바지락', '전복', '꼬막', '굴'], 'clam'],
  [['연어', '고등어', '참치', '명태', '동태', '멸치', '갈치', '삼치', '생선', '어묵'], 'fish'],
  [['계란', '달걀', '오믈렛', '스크램블', '메추리'], 'egg'],
  // ── 유제품·두부 ──
  [['치즈'], 'cheese'],
  [['버터'], 'butter'],
  [['우유', '요거트', '요구르트', '생크림', '크림'], 'milk'],
  [['순두부', '유부', '두부'], 'tofu'],
  // ── 양념·장·기름 ──
  [['간장'], 'soy'],
  [['액젓', '피시소스', '까나리', '멸치액'], 'fishSauce'],
  [['참기름', '들기름'], 'sesameOil'],
  [['식용유', '올리브유', '카놀라', '기름', '오일'], 'oil'],
  [['식초', '발사믹'], 'vinegar'],
  [['소금'], 'salt'],
  [['설탕', '올리고당', '물엿', '시럽', '꿀'], 'honey'],
  [['잼', '스프레드', '피클', '소스', '맛술', '마요', '케찹', '케첩'], 'jar'],
  // ── 과일 ──
  [['사과'], 'apple'],
  [['바나나'], 'banana'],
  [['딸기'], 'strawberry'],
  [['레몬', '라임'], 'lemon'],
  [['포도', '청포도'], 'grape'],
  [['오렌지', '자몽', '귤'], 'orange'],
  [['아보카도'], 'avocado'],
  // ── 음료 ──
  [['커피', '원두', '라떼', '아메리카노'], 'coffee'],
  [['생수', '탄산수', '물'], 'water'],
  // ── 기타 재료 ──
  [['미역', '다시마', '파래', '김'], 'seaweed'],
  [['아몬드', '호두', '땅콩', '캐슈', '잣', '견과'], 'nuts'],
  // ⚠️ 맨끝 '무'(홑글자)는 빼야 함 — "육깻무"·"나물무침"·"콩나물무침" 등 '무' 들어간 제목이 전부 무(radish)로 오매칭됨. 구체어만.
  [['무말랭이', '단무지', '무순', '무생채', '무나물', '무조림', '뭇국', '무국', '동치미'], 'radish'],
  // ── 조리법 (낮은 우선순위 캐치) ──
  [['구이', '바베큐', '바비큐'], 'grill'],
  [['국', '탕', '해장'], 'soup'],
  // ── 쇼핑 ──
  [['택배', '배송', '상자', '박스'], 'box'],
  [['장바구니', '카트'], 'cart'],
  [['마트', '상점', '편의점', '쇼핑'], 'store'],
]

// 🧩🧩 [2026-09-12 창업자 확정 「C」] **낱말이 «둘 다» 있으면** 그 그림 — 통짜 이름이 아니라 «조합»으로 본다.
//   📮 창업자 폰 제보 = *"이거도이상하고"* — 「무화과 부라타 **잠봉** 샐러드」에 그냥 야채샐러드가 붙었다.
//      우리한테 `n2803`(무화과부라타샐러드) 컷이 **있는데도** 규칙 키가 통짜라 가운데 낀 「잠봉」에 막혔다.
//   ⛔⛔ 먼저 ⓐ「맞출 때 양쪽 공백을 지운다」를 넣어 봤다가 **되돌렸다** — `_repro-공백무시아이콘-0912.mjs` 가 잘랐다:
//      ⑴ 목표를 못 이룬다(공백을 빼도 「잠봉」이 낀 건 그대로다) ⑵ **87편 중 7편이 «딴 그림»이 됐다**
//         (아보카도 바나나 스무디 gr_014 → fe_508 · 연어 포케볼 gr_349 → fe_511 · 공심채 볶음 gr_379 → fe_499).
//      📌 공백을 빼면 규칙이 걸리는 «차례»가 달라진다. 얻는 것 없이 멀쩡한 편만 틀어졌다.
//   ✅ 그래서 «순서를 건드리지 않는» 길로 갔다 — 조합은 **따로** 두고 `ICON_RULES` 보다 «먼저» 본다.
//      ⭐ 둘 다 있어야 걸리니 한 글자 함정과 무관하다 → OCR 용 깐깐한 판에도 그대로 쓴다.
//      ⛔ 여기를 헐겁게 늘리지 말 것 — 넓은 잣대는 「엉뚱한 그림」을 만들고, 그건 유저가 그 요리인 줄 안다(절대원칙 37).
const 조합규칙 = [
  [['무화과', '부라타'], 'n2803'],
]
const 조합으로 = (s) => {
  for (const [낱말들, key] of 조합규칙) if (낱말들.every((w) => s.includes(w))) return key
  return null
}

export function guessFoodIcon(name = '') {
  const s = String(name)
  const 조합 = 조합으로(s)
  if (조합) return 조합
  for (const [keys, key] of ICON_RULES) {
    if (keys.some((k) => s.includes(k))) return key
  }
  return 'default'
}

// 🔤🔤 [2026-08-28 · 창업자] **OCR 이 읽은 제목**에 쓰는 «깐깐한» 판 — 한 글자 낱말엔 안 걸린다.
//   📮 창업자 = *"제목이 잘 안들어가면 아이콘도 이상한거 붙자나"* — 실물로 재보니 정확했다:
//      「게시물」 → 「물」에 걸려 **물 그림** · 「2:49 9 나였으면 다」 → 「면」에 걸려 **국수 그림**
//   🔢 한 글자 규칙 21개(회·면·죽·쌀·밥·떡·빵·쌈·파·콘·콩·닭·굴·꿀·잼·귤·물·김·잣·국·탕)는
//      사람이 «직접 친» 제목엔 필요하다(「떡」·「빵」). 그래서 **위 `guessFoodIcon` 은 안 건드린다** —
//      편집 화면에서 손으로 고친 제목은 그대로 한 글자도 쓴다. 사람이 쓴 말은 믿는다.
//   ⭐ 순서는 위와 «똑같다» — 같은 `ICON_RULES` 를 같은 차례로 훑는다. 규칙을 새로 만들지 않았다.
export function guessFoodIconStrict(name = '') {
  const s = String(name)
  if (!s.trim()) return 'default'
  const 조합 = 조합으로(s)
  if (조합) return 조합
  for (const [keys, key] of ICON_RULES) {
    if (keys.some((k) => k.length >= 2 && s.includes(k))) return key
  }
  return 'default'
}

// 🥕🥕 [2026-08-12] «재료» 이름에 붙일 아이콘 — 창업자 제보
//   *"9번 내가 잘못썼는데 냉장고 재료얘기였어. 재료 하나만 담아도 큰 이미지가 생겨서 재료가 안보였어."*
//   ⛔⛔ `guessFoodIcon` 은 «요리 제목»용이다. 냉장고에 「애호박」을 담으면
//      「애호박새우젓볶음」 규칙에 걸려 **완성 접시 사진(fe_224)** 이 붙었다.
//      대파·두부는 재료 SVG 가 있어 멀쩡했고, **그림이 없는 재료만** 요리 사진을 뒤집어썼다.
//   ✅ 사진 키(fe_·fh_·fy_·fj_·fi_·fb_)가 나오면 «쓰지 않고» 장바구니 그림으로 물러난다.
//      선 그림 재료 SVG 는 그대로 쓴다 — 그건 진짜 재료 그림이다.
//   ⏳ 창업자가 재료 아이콘을 뽑아주면 그때 진짜 그림이 붙는다(2026-08-12 *"냉장고 재료 아이콘 필요하면 다 뽑아줄게"*).
//   ✅✅ [2026-08-12] **창업자 재료 아이콘 171컷이 왔다** — 이제 진짜 그림이 붙는다.
//      창업자 시트 11장 → `src/data/ingIcons.js`. ⛔큐레이션엔 안 쓴다(그림체가 다르다).
//      ⭐ 그 표를 «먼저» 본다 — 요리 규칙에 얹지 않는 이유가 바로 위 애호박 사고다.
const 사진키 = /^(fe|fh|fy|fj|fi|fb)_/
export function guessIngredientIcon(name = '') {
  const ing = ingIconOf(name)
  if (ing) return ing
  const key = guessFoodIcon(name)
  return 사진키.test(key) ? 'basket' : key
}

// 🏷 아이콘 식별용 이름 — 픽커에서 아이콘 아래 라벨로(창업자 2026-07-26 "음식 아래 이름 달아 식별되게"). ICON_RULES 첫 키워드=대표 이름(구체 규칙이 위라 정확). 규칙 없는 건 아래 EXTRA로 보충.
// ⚠️ 이름 없는 아이콘 = 픽커에서 라벨이 빈칸으로 보인다(창업자 2026-07-28 제보 "음식에 이름 없는 거 있어").
//    → 새 아이콘을 픽커에 넣을 땐 ICON_RULES에 규칙이 없으면 반드시 여기에 이름을 적을 것.
const EXTRA_NAMES = {
  // 🏷 [2026-09-14] 강제표(store.jsx)가 «제목으로» 박아 쓰는데 이름표가 없던 둘 —
  //   그래서 그림 짝 게이트(check-iconmatch)가 «못 재고» 넘어갔다. 눈으로 열어 보고 달았다.
  //   ⛔ 「못 쟀다」는 «통과»가 아니다 — 이름표가 없으면 어떤 그림이 붙어도 아무도 못 잡는다.
  fe_436: '해장파스타', fe_444: '토마토샐러드', fe_471: '샤브샤브',
  // ⛔ fe_451 은 «알리오 올리오»다(마늘·페퍼론치노 오일 파스타 · 새우도 조개도 없다 · 눈으로 봤다).
  //    창업자 = «해물오일파스타는 새우들어간오일파스타» 인데 지금 이 컷이 거기 붙어 있다.
  //    ⏳ 새우 오일 파스타 컷을 창업자가 고르기 전까지는 «사실대로» 적어 둔다 — 그래야 게이트가 잡는다.
  fe_451: '알리오올리오',
// 🍱🍱 [2026-09-11] **창업자가 뽑아준 새 컷 8개** — 「창업자 저장 레시피 A 15편」에 붙는 그림이다.
//    📮 창업자가 시트로 주고 판정까지 마쳤다(우삼겹·궁채는 2쌍 중 «아래 판» 확정 — *"ㄱ ㄱ"*).
//    ⛔ `ICON_RULES`(자동매칭)는 **안 준다** — 그 이름의 요리에 이미 붙어 있는 컷을
//       창업자 판정 없이 갈아치우게 된다(규칙 11 · 아래 n0103 들과 같은 결).
//       ⭐ 우리 15편은 `basics.js` 에서 **키를 직접 박아** 쓴다. 픽커엔 올라가니 이름표는 여기서.
  n3001: '가지소고기덮밥', n3002: '닭가슴살오이샐러드', n3003: '대파소스목살덮밥', n3004: '닭목살불고기',
  n3005: '달래대패삼겹덮밥', n3006: '육회깻잎무침', n3007: '우삼겹두부조림', n3008: '들깨궁채나물',
  // 🍱 [2026-09-13] 명절 네 편 — 창업자가 뽑아 준 컷. basics.js 에서 키를 직접 박아 쓴다.
  n3009: '꼬치없는꼬치전', n3010: '새우관자전', n3011: 'LA갈비', n3012: '알배추전',
  // 🍱 [2026-09-13] 캡처 13편 아이콘 — 창업자가 뽑아 준 컷. basics.js 에서 키를 직접 박아 쓴다.
  n3013: '임성근멸치볶음', n3014: '대패삼겹살김치솥밥', n3015: '오징어감자조림', n3016: '가지강정',
  n3017: '새우콩나물찜', n3018: '문어미역샐러드', n3019: '양배추치즈전', n3020: '가지오믈렛',
  n3162: '매생이굴국', n3163: '매생이전', n3164: '매생이죽', n3165: '매생이무침', n3166: '김 굴전', n3167: '애호박 새우 파스타', n3168: '애호박 파스타', n3169: '몬테크리스토 샌드위치', n3170: '노오븐 블루베리 식빵', n3171: '상하이 버터떡', n3172: '한국식 마파두부', n3173: '딸기 초코 무스케이크', n3174: '브라우니 쿠키', n3175: '노오븐 바나나푸딩', n3176: '대파 베이컨 크림치즈 베이글', n3177: '라이스페이퍼 반쎄오', n3178: '지중해식 샐러드', n3179: '레몬간장오이', n3180: '짜파게티 간짜장', n3181: '파인애플 볶음밥', n3182: '다이어트 치즈케이크', n3183: '차돌된장술밥', n3184: '미즈컨테이너 스타일 샐러드파스타', n3185: '매콤 치킨윙', n3186: '중국식 오이탕탕이', n3187: '강레오 항정살 김치찜', n3188: '두부 묵은지 밥', n3189: '오징어볶음', n3190: '김치 두루치기', n3191: '목살솥밥', n3192: '컵누들 얼큰 샤브샤브', n3193: '그릭오이 샌드위치', n3194: '아이용 미나리 볶음밥', n3195: '치킨마요 덮밥 밀프랩', n3196: '두부 멸치 볶음', n3197: '정착한 순두부찌개', n3198: '스팸 계란 원팬 토스트', n3199: '회오리 계란말이', n3200: '전복솥밥과 맛간장', n3201: '오징어초무침', n3202: '나박김치', n3203: '홍콩식 가지 볶음', n3204: '굴떡국', n3205: '코코넛 그래놀라', n3206: '권성준 까르보나라', n3207: '닭한마리', n3208: '바게트 샌드위치', n3209: '새우 볶음우동', n3210: '태국식 삼겹살 튀김', n3211: '초간단 소고기 육전', n3212: '배추 삼계죽', n3213: '정착한 두부찌개', n3214: '뽀얀 황태국', n3215: '햄치즈 계란 원팬 토스트', n3216: '단맛 당근라페', n3217: '대박집 톳나물무침', n3218: '전기밥솥 톳밥', n3219: '우삼겹 메밀면 포케', n3220: '참치마요 포케', n3221: '다이어트 나시고렝', n3222: '쌈장찌개', n3223: '순두부 계란찜', n3224: '이민정 시금치 치즈그라탕', n3225: '새송이버섯 치킨', n3226: '차돌박이 순두부 전골 칼국수', n3227: '무생채비빔밥', n3228: '키토김밥 (계란지단 김밥)', n3229: '에이든표 육회', n3230: '완벽한 비프샌드위치', n3231: '부드러운 가지덮밥', n3232: '이연복 두부계란볶음', n3233: '한정식집 새송이 들깨무침', n3234: '칼집 오이무침', n3235: '구워서 무치는 더덕무침', n3236: '대박집 더덕무침', n3237: '볶아서 무치는 더덕무침', n3238: '더덕무침 & 더덕구이', n3239: '식빵 원팬 버거', n3240: '엄마표 소고기 육포 (우둔살)', n3241: '치킨 유린기', n3242: '굴 오일 파스타', n3243: '에어프라이어 순대 깻잎쌈', n3244: '충무김밥', n3245: '빵가루 부추전과 양파간장', n3246: '마늘양파 갈비살', n3247: '마파두부(두반장 없이)', n3248: '돼지다짐육 육포 (홍콩 스타일)', n3249: '콜드 시어링 스테이크(버터 레스팅)', n3250: '레몬 들기름 오이국수', n3251: '베이컨 원팬 크림파스타', n3252: '초간단 무수분수육', n3253: '냉동육회 양념', n3254: '커피믹스 닭볶음탕', n3255: '물미역무침', n3256: '해장 파스타', n3257: '우엉조림', n3258: '계란새우덮밥', n3259: '닭다리살 크림덮밥', n3260: '오이참치김밥', n3261: '닭가슴살 샐러드 깻잎쌈밥', n3262: '닭가슴살 소보로덮밥 밀프렙', n3263: '닭가슴살 치즈 치밥', n3264: '치킨 부리또', n3265: '묵은지 소고기 삼각김밥', n3266: '참치마요 밥전', n3267: '극락 캔참치 덮밥', n3268: '아이 달걀덮밥', n3269: '양배추 계란 피자', n3270: '시금치 돼지고기 덮밥', n3271: '시금치 볶음과 닭다리살 구이', n3272: '국물깍두기', n3273: '류수영 땡초간장 잡채밥', n3274: '마늘폭탄 소갈비', n3275: '파닭전', n3276: '전기밥솥 약밥', n3277: '사과즙 LA갈비', n3278: '오므라이스', n3279: '떡꼬치', n3280: '콘치즈식빵', n3281: '미나리 비빔밥', n3282: '소고기 미나리 솥밥', n3283: '미나리 새우전', n3284: '순살 닭곰탕', n3285: '전자레인지 두부그라탕', n3286: '순두부김국', n3287: '오두비 (오이 두부 비빔밥)', n3288: '초간단 쌀국수', n3289: '딸기 생크림 샌드위치', n3290: '트러플 스테이크 솥밥', n3291: '통삼겹 미나리 말이구이', n3292: '양배추 참치덮밥', n3293: '바지락술찜', n3294: '볶음밥과 계란국', n3295: '봄동비빔밥', n3296: '산더미 제육볶음', n3297: '냉제육', n3298: '돼지고기 뒷다리살 스테이크', n3299: '김나영 냉이김밥', n3300: '짜장면', n3301: '새우 완탕면', n3302: '홈메이드 분짜', n3303: '몽골리안 비프', n3304: '홍콩식 굴전', n3305: '냉동 밀프렙 마제소바', n3306: '보틀 포케 밀프렙과 레몬폰즈소스', n3307: 'BLT 스낵랩', n3308: '봄동비빔면', n3309: '무수분 대파수육과 새우젓무침', n3310: '일본식 항정살 조림 덮밥', n3311: '오징어짜글이', n3312: '데리야끼 삼겹 솥밥과 미역두부장국', n3313: '우삼겹 솥밥', n3314: '명란솥밥', n3315: '우삼겹 묵은지 쌈장솥밥', n3316: '딸기 까망베르 필로 타르트', n3317: '나물 3가지', n3318: '바지락해장국', n3319: '버터 바지락 숙주볶음',
  n3021: '양배추나물', n3022: '들깨수제비', n3044: '감자애호박수제비', n3045: '소고기양념구이', n3046: '굴당면', n3047: '팟카카오무쌉', n3048: '통단호박크림스프', n3049: '고추장진미채', n3050: '간장진미채', n3051: '소고기관자야채볶음', n3052: '육회비빔밥', n3053: '매콤숙주두부찜', n3054: '얼갈이소고기국', n3055: '약밥', n3056: '두부참치조림', n3057: '황태해장국', n3058: '항정수육', n3066: '지도리우동', n3067: '황태해장국', n3068: '깻잎무침', n3069: '차돌 불고기', n3070: '진미채쪽파무침', n3071: '파절이', n3072: '볶음우동', n3073: '감자양배추치즈전', n3074: '굴배춧국', n3075: '굴전', n3076: '굴솥밥', n3077: '굴무침', n3078: '꼬막무침', n3079: '홍합탕', n3080: '홍합미역국', n3081: '부추홍합전', n3082: '무생채', n3083: '무나물', n3084: '알배추겉절이', n3085: '차돌얼갈이된장국', n3094: '닭구이덮밥', n3095: '간장조림닭', n3096: '스팸땡초김밥', n3097: '키토아침김밥', n3098: '크래미오이김밥', n3099: '묵은지불고기김밥', n3100: '백종원시장떡볶이', n3101: '어남선생평생떡볶이', n3102: '바질크림떡볶이', n3103: '백종원짜장떡볶이', n3104: '로제떡볶이', n3105: '백종원크림떡볶이', n3106: '궁중떡볶이', n3107: '귀열이네고추장기름떡볶이', n3108: '양송이감자스프', n3109: '아웃백스타일양송이스프', n3110: '토마토수프', n3111: '간편마녀스프', n3112: '브로콜리감자수프', n3113: '계란죽', n3114: '김대석소고기야채죽', n3115: '영양닭죽', n3116: '새우누룽지죽', n3117: '이종임굴버섯죽', n3118: '속풀이김치죽', n3119: '애플브리샌드위치', n3120: '감자토마토계란오믈렛', n3121: '빵없는양배추샌드위치', n3122: '5분프렌치토스트', n3123: '김새우전', n3124: '감자닭가슴살오믈렛', n3125: '땅콩요거트닭가슴살오이샐러드', n3126: '피자맛저칼로리그라탕', n3127: '다이어트얼큰김국수', n3128: '새우양배추볶음', n3129: '동태찌개', n3130: '리본초코페스츄리', n3131: '필로잠봉치즈계란구이', n3132: '필로소세지빵', n3133: '페이스트리햄치즈파이', n3134: '애플필로커스터드파이', n3135: '필로미트파이', n3136: '고구마크링클', n3137: '초코마시멜로롤', n3138: '해물짬뽕', n3139: '푸딩달걀찜', n3140: '두부샐러드', n3141: '반찬가게감자조림', n3142: '시오콘부양배추파스타', n3143: '양배추치즈시오콘부', n3144: '오이두부무침', n3145: '시오콘부오이김밥', n3146: '시오콘부솥밥', n3147: '시오콘부계란볶음밥', n3148: '시오콘부계란말이', n3149: '시오콘부', n3150: '파개장', n3151: '차오미엔', n3152: '케이준치킨텐더샐러드', n3153: '반찬가게오이무침', n3154: '만두전골', n3155: '월남쌈', n3156: '삼겹계란덮밥', n3157: '콩나물잡채', n3158: '홍합술찜', n3159: '백종원꼬막비빔밥', n3160: '꼬막찜', n3161: '꼬막미나리전', n3086: '또띠아토스트', n3087: '계란샐러드', n3088: '감자오믈렛', n3089: '참치양배추오믈렛', n3090: '치즈유부주먹밥', n3091: '유부사각주먹밥', n3092: '유부주먹비빔밥', n3093: '참치마요주먹밥', n3023: '매운소갈비찜',
  // 🎨 [2026-09-14] 창업자가 뽑아 준 여섯 — 앞 컷이 «다른 음식»이라 바꿨다(검수판 1·2·3·4·12·13)
  n3024: '계란후라이조림', n3025: '표고버섯전', n3026: '새우튀김', n3027: '고등어구이',
  n3028: '해물오일파스타', n3029: '마늘간장닭날개조림',
  // 🖼 [2026-09-14 창업자 전수 검수] 「바꿔」 한 넷 중 후보에 맞는 컷이 없어 새로 뽑은 넷
  //   ⛔ 갈비탕과 우삼겹 갈비탕은 그 전까지 «같은 컷»(fh_k10)이라 하나만 바꾸면 딴 게 딸려 왔다 → 따로 뽑았다
  n3030: '갈비탕', n3031: '우삼겹갈비탕', n3032: '충무김밥오징어무침', n3033: '삼겹살꽈리고추',
  // 🌯 [2026-09-15] 창업자가 뽑아 준 브리또 두 컷 — basics.js 에서 키를 직접 박아 쓴다
  n3034: '비프페퍼브리또', n3035: '무스비맛브리또',
  // 📱 [2026-09-25] 창업자가 뽑아 준 SNS 레시피 컷 넷 — basics.js 에서 키를 직접 박아 쓴다
  n3036: '시오콘부순살치킨', n3037: '소고기무솥밥', n3038: '니쿠자가', n3039: '오이탕탕이', n3040: '부추김치', n3041: '고사리나물볶음', n3042: '랍스터볶음', n3043: '미역줄기볶음',
// 🍱 [2026-09-01] 창업자 음식 6컷 중 «규칙을 안 준» 셋 — 이미 사진이 있는 요리라서다.
//    ⛔ 규칙을 주면 지금 붙어 있는 컷(무생채 fe_108 · 제육볶음 gr_387 · 마라탕 gr_083)을
//       창업자 판정 없이 갈아치운다(규칙 11 · 위 gr_301 「마라탕」과 같은 결).
//    ⭐ 픽커엔 여섯 다 올라가니 어느 쪽이 예쁜지는 창업자가 골라 쓴다 → 이름표는 여기서.
  n0103: '무생채', n0104: '제육볶음', n0106: '마라탕',
// 🥣 [2026-08-27] `fh_k36`(옛 카와이 죽) — 시트27 새 컷 넷이 죽 갈래를 다 가져가 규칙에서 내렸다.
//    ⛔ 파일은 그대로 둔다(그 키로 저장한 레시피가 깨진다) → 이름표만 여기 남긴다.
// 🛒➡️🍱 [2026-08-26] v11.38 에서 «쇼핑» 갈래에 잘못 들어가 «라벨이 빈칸»이던 25컷.
//    이름은 창업자 원본 시트 라벨 그대로다(`docs/stickers/음식-창업자-2026-08-24/이름표.json`).
//    ⛔ 규칙(`ICON_RULES`)은 «안» 준다 — 같은 이름을 쓰는 컷이 이미 있어 규칙을 주면 그 컷을 덮는다(규칙 11).
  gr_301: '마라탕', gr_247: '돌솥비빔밥', gr_248: '전복솥밥', gr_249: '전복죽', gr_256: '마늘쫑볶음', gr_257: '간장불고기', gr_254: '고추장 제육볶음', gr_258: '두부조림(간장)', gr_259: '매운해물볶음', gr_260: '야채볶음', gr_261: '브로콜리볶음', gr_263: '두부조림(간장)', gr_268: '항정살간장조림', gr_269: '닭고기데리야끼조림', gr_270: '백순대볶음', gr_271: '몽골리안비프', gr_272: '삼치조림', gr_239: '계란찜', gr_240: '콘치즈', gr_252: '코울슬로', gr_273: '메추리알장조림', gr_251: '빨간떡볶이', gr_327: '군만두', gr_328: '부타노가쿠니', gr_329: '가라아게', gr_330: '초밥',
// 🍱 2026-08-14 — `fe_282` 는 **일부러 `ICON_RULES` 를 안 줬다**(「국물 떡볶이」가 `fh_k27` 로 이미 잘 붙어 있어
//    「떡볶이」 홑낱말 규칙을 주면 그 편을 창업자 판정 없이 갈아치운다 · 규칙 11). 픽커엔 올라가니 이름표는 여기서.
//    ⭐ 게이트(`check-foodtab`)가 이걸 «빈 라벨»로 잡아줬다 — 규칙만 믿었으면 픽커에 이름 없는 칸이 나갔다.
// 🍲 2026-08-27 — 창업자가 «같은 요리를 두 판» 뽑아 준 9컷. **픽커엔 둘 다 올리고 자동매칭은 하나만** 준다.
//    📮 창업자 = *"소스는 3개 4개 다 넣어 골고루 원하는대로 쓰게"* · *"아까 104컷도 다 갈아끼우는거 맞지?"*
//    ⛔ 둘 다 `ICON_RULES` 에 올리면 위에 적힌 쪽이 늘 이기고 아래 것은 «영영 안 뜨는 유령»이 된다(v11.13 사고).
//    ⭐ 자동매칭은 «원본이 큰 쪽»이 맡는다(v11.14 에 창업자가 고른 넷과 같은 기준).
  gr_353: '맑은소고기무국', gr_354: '오징어무국', gr_355: '아채포케볼', gr_357: '냉이된장찌개', gr_358: '맑은국',
  gr_363: '매운양념장', gr_424: '모둠튀김', gr_446: '해장파스타', gr_447: '버섯솥밥',
  gr_364: '볶음',  // ⛔ 규칙을 안 준다 — 홑낱말 「볶음」이 모든 볶음 요리를 먹는다(위 주석 참조)
// 🍝 2026-08-24 — 「크림파스타」가 실사 컷(fe_437)으로 갈리면서 «범용 파스타» fy_y03 이 규칙을 잃었다.
//    픽커엔 그대로 실려 있어 라벨이 빈칸이 된다(게이트가 잡았다). 이름만 여기서 준다.
// 🍱 2026-08-15 창업자 시트 20컷 — ⛔이름표가 없으면 픽커에서 라벨이 빈칸이 된다
  fe_285: '고구마누룽지', fe_286: '고구마맛탕',
  fe_291: '분짜소스',
// 🦀🍚 2026-08-18 창업자 2컷 — 라벨 원문 = 「양파가 위에 올라간 꽃게간장조림」 · 「일반나물비빔밥」
  fe_306: '꽃게간장조림',
// 🍲 2026-08-18 창업자 시트 3장 ＋ 단독 재판
  fe_314: '대파듬뿍 소불고기전골', fe_316: '냉이듬뿍된장찌개',
  fe_318: '들기름 두부전골', fe_319: '뼈없는 순살갈비조림',
  fe_322: '양지수육',
  fe_323: '항정수육', fe_324: '항정삼합', fe_325: '묵은지 볶음',
  fe_326: '고등어 묵은지조림', fe_328: '갈비살조림',
  fe_305: '떡갈비', fe_304: '땅콩버터소스',
// 🍱 2026-08-11 새 시트 48컷 — 규칙 없는 컷은 이게 «유일한» 이름이다(없으면 픽커 라벨이 빈칸)
  fe_156: '버섯들깨무침',
  fe_161: '깻잎찜',
  fe_162: '브로콜리구이',
  fe_165: '피클',
  fe_179: '해파리냉채',
  fe_182: '가지덮밥',
// 🇹🇭 fe_190 = 창업자 정정 2026-08-12. 픽커 이름표가 «열두 글자»라 두 줄로 접혔다 — 이 이름이 짧고 맞다.
  fe_195: '계란장',
  fe_200: '양념게장(매운)',
// 🍱 2026-08-12 새 57컷 — ICON_RULES 첫 낱말이 대표 이름이 되지만, «규칙을 안 준 것»과
//    첫 낱말이 라벨로 어색한 것만 여기서 덮는다. ⛔이름표가 비면 픽커에 빈칸이 뜬다.
// 🍱 2026-08-05 새 시트 16컷 — ICON_RULES 첫 낱말이 대표 이름이 되지만, 그 말이 라벨로 어색한 것만 여기서 덮는다
// 🍱 2026-08-01 새 시트 37컷 — 이름표가 없으면 픽커 라벨이 빈칸이 된다
  fe_104: '우엉조림',
  fe_105: '연근조림', fe_107: '육전', fe_108: '무생채',
  fe_111: '열무물김치',
  fe_114: '누룽지탕', fe_115: '나시고랭', fe_116: '연근샐러드',
  fe_121: '스키야키',
  fe_134: '훈제오리 깻잎볶음', fe_135: '토마토달걀볶음', fe_136: '오징어숙회',
  fe_133: '된장찌개',
// 한식(hnc·htj·hnb 시리즈) — 2026-07-28 그림 직접 확인해 이름 부여
// 분식(bun 시리즈)
// 양식(yng 시리즈)
// 중식(jsk 시리즈)
// 일식(isk 시리즈)
// 신규 추가분 중 규칙 키워드와 라벨이 다른 것
  fe_91: '탕수육',   // ⛔ fe_85(케이크) 는 만화체라 2026-09-09 영구삭제 — 창업자 판정
  fe_92: '가지무침',
// 기타
  soyLong: '진간장',
}
export const FOOD_NAMES = (() => {
  const m = {}
  for (const [keys, key] of ICON_RULES) if (!m[key]) m[key] = keys[0]
  // 🥕🥕 [2026-08-16] 재료 171컷의 «제 이름»을 합친다 — ⛔이게 없으면 픽커 라벨이 빈칸이다.
  //   ⭐ 재료는 일부러 `ICON_RULES`(요리 규칙)에 안 얹었다(「애호박」이 「애호박새우젓볶음」에 걸리던 사고).
  //      그래서 이름도 거기서 안 나온다 → **재료 표에서 따로 가져온다.**
  //   ⭐ 덤 = `searchFoodIcons` 색인이 `FOOD_NAMES` 를 훑으므로 **재료 이름·초성 검색도 같이 열린다.**
  //   ⛔ ING_RULES 는 [이름, 키] 순서다 (ICON_RULES 와 반대) — 뒤집어 읽지 말 것.
  const ing = {}
  for (const [nm, key] of ING_RULES) if (!ing[key]) ing[key] = nm
  return { seafood: '해산물', dessert: '디저트', icecream: '아이스크림', bag: '장바구니', basket: '바구니', box: '박스', ...EXTRA_NAMES, ...m, ...ing }
})()

// 🔎 아이콘 찾기 — 299개나 되어 스크롤로는 못 찾는다(창업자 2026-07-29).
// 이름표(FOOD_NAMES) + 매칭 규칙의 별칭 낱말(ICON_RULES, 834개)을 같이 색인해서
// "제육"으로도 "두루치기"로도 찾히게 한다. 초성(ㄱㅊㅉㄱ→김치찌개)도 받는다.
const CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']
// 한글 낱자 → 첫소리(초성)만 뽑기. 한글이 아니면 그대로 둔다.
export function chosungOf(str = '') {
  let out = ''
  for (const ch of String(str)) {
    const c = ch.charCodeAt(0)
    if (c >= 0xac00 && c <= 0xd7a3) out += CHO[Math.floor((c - 0xac00) / 588)]
    else out += ch
  }
  return out
}
const isChosungQuery = (q) => q.length > 0 && [...q].every((c) => CHO.includes(c))

// 아이콘별 검색어 뭉치 { key: '이름 별칭1 별칭2 …' }
const SEARCH_INDEX = (() => {
  const m = {}
  const add = (k, w) => { if (!k || !w) return; m[k] = m[k] ? m[k] + ' ' + w : w }
  for (const [keys, key] of ICON_RULES) for (const w of keys) add(key, w)
  for (const [key, nm] of Object.entries(FOOD_NAMES)) add(key, nm)
  // 🥕🥕 **재료 이름표도 색인에 넣는다** — ⛔이게 빠져서 「영계」가 픽커에서 안 걸렸다.
  //   🔢 실측(2026-09-11 · `scripts/_검사-재료픽커구멍-0911.mjs`) = 앱이 아는 재료 이름 173개 중
  //      「영계」 하나가 검색으로 못 찾아졌다. 컷은 있다(`ig_s6_11`) — 그 컷 이름이 「닭고기」라서다.
  //   ⚠️ 이건 «요리를 뺀 탓이 아니다» — 고치기 전 판에도 픽커 사전에 「영계」라는 말 자체가 없었다.
  //      다만 요리를 빼고 나니 재료 자리에서 도드라져 잡혔다.
  //   ⭐⭐ 이상한 건 `ingIconOf` 가 「영계」를 **이미 알고 있었다**는 것이다(이름을 적으면 아이콘이
  //      저절로 붙었다). **아는데 못 찾는** 상태였다 — 한쪽만 아는 표가 둘이면 반드시 어긋난다.
  //      그래서 «같은 표»를 쓰게 했다. 앞으로 재료 이름이 늘어도 검색이 저절로 따라온다.
  for (const [이름, 키] of ING_RULES) add(키, 이름)
  return m
})()

// 그룹 안에서 이름 가나다순으로 정렬해 둔 목록 — 넣은 순서라 규칙이 없던 걸 예측 가능하게.
// (창업자 2026-07-29 "양이 많아져서 ㄱㄴㄷ순으로 정렬하자")
// 🥄 «맨 뒤에 붙일 것» — 가나다순에 섞이면 안 되는 컷.
//   ⛔⛔ 2026-08-05: 창업자 *"볶음 마지막에 소스넣자"* 대로 소스를 볶음 그룹 «배열 끝»에 넣었는데,
//      화면엔 「샐러드드레싱 › 소스 › … › 양념장」으로 **가나다순에 섞여 나왔다.**
//      여기서 그룹 안을 다시 정렬하기 때문이다(v8.81 · 아이콘 300개라 찾기 편하라고).
//   📌 **배열에 넣은 순서 ≠ 화면 순서.** 코드로 넣었다고 그렇게 보이는 게 아니다 — 실물이 잡았다(규칙 18).
//   ✅ 그래서 이 목록에 있는 키는 정렬에서 빼고 **맨 뒤에 그대로** 붙인다.
//      소스는 요리가 아니라 «볶고 조릴 때 쓰는 것»이라 끝에 모여 있어야 눈에 걸린다.
const TAIL_KEYS = ['gr_336', 'fe_500', 'gr_331', 'gr_334'] // 양념장·달래양념장·샐러드드레싱·소스
// ⛔ 2026-08-29 — 옛 셋(fe_142·fe_149·fe_128)은 **카와이라 내렸다**(창업자 전수 판정 36장).
//    ⭐ 여기까지 안 고치면 「꼬리로 보낼 키」가 없는 키를 가리켜 정렬이 조용히 어긋난다.

export const FOOD_ICON_GROUPS_SORTED = FOOD_ICON_GROUPS.map((g) => {
  const tail = g.items.filter((k) => TAIL_KEYS.includes(k))
  const head = g.items.filter((k) => !TAIL_KEYS.includes(k))
  return {
    ...g,
    items: [
      ...head.sort((a, b) => (FOOD_NAMES[a] || a).localeCompare(FOOD_NAMES[b] || b, 'ko')),
      ...tail, // ⛔ 정렬하지 않는다 — 배열에 적은 차례 그대로 맨 뒤
    ],
  }
})

// 🥕🥕 재료«만» — 냉장고 「재료 담기」처럼 «넣어둘 것»을 고르는 자리에서 쓴다.
//   📮 창업자 폰 제보 2026-09-11 *"냉장고재료아이콘에 음식이 있을필요없어 다빼고 재료만남기자"*
//   ⛔ 전엔 `ING_FIRST` 였다 — 재료를 위로 올리기만 하고 **요리 갈래 400여 컷이 밑에 그대로 이어졌다.**
//      그래서 「최근에 쓴 것」에 가지볶음·치킨부리또·봉골레 같은 «완성된 요리»가 떴다(창업자 캡처).
//      냉장고에 담는 건 재료지 요리가 아니다. 있을 이유가 없다.
//   📌 `kind` 를 보고 가르므로 라벨을 다듬어도 안 깨진다.
export const FOOD_ICON_GROUPS_ING_ONLY = FOOD_ICON_GROUPS_SORTED.filter((g) => g.kind === 'ing')

// 🥕 재료 아이콘 키 — 「최근에 쓴 것」과 검색 결과를 거를 때 쓴다(갈래만 걸러선 둘이 안 막힌다).
export const ING_ICON_KEYS = new Set(FOOD_ICON_GROUPS_ING_ONLY.flatMap((g) => g.items))

// 📊📊 [2026-08-12] 「이번 달 뭘 해먹었나」 — 아이콘 키로 «갈래»를 되찾는다.
//   📮 창업자 폰 제보 *"통계는 저게다야? 우리얘기했던거있었는데"*
//   ⭐⭐ 갈래표를 «새로 만들지 않는다» — 픽커 탭(`FOOD_ICON_GROUPS`)이 이미 창업자가 정한 갈래다
//      (2026-08-05 순서 확정). 따로 표를 두면 **컷을 넣을 때마다 두 곳을 고쳐야 하고 반드시 어긋난다.**
//      `docs/요리기록-다이어리-방향-2026-08-05.md` §2 가 정해둔 방식 그대로다.
//   ⛔ 「요리 아이콘」(재료·도구 SVG)은 «요리 갈래»가 아니라 뺀다 — 그건 그림이 없을 때 쓰는 도형이다.
const DISH_CAT_SKIP = '요리 아이콘'
const DISH_CAT_BY_KEY = (() => {
  const m = {}
  for (const g of FOOD_ICON_GROUPS) {
    if (g.label === DISH_CAT_SKIP) continue
    for (const k of g.items) if (!m[k]) m[k] = g.label // 먼저 나온 갈래가 이긴다(픽커와 같은 규칙)
  }
  return m
})()
export function dishCatOf(iconKey) {
  return DISH_CAT_BY_KEY[iconKey] || null
}

// 검색어에 맞는 아이콘 키 목록. 빈 검색어면 null(=검색 안 함).
export function searchFoodIcons(query = '') {
  const q = String(query).trim().toLowerCase().replace(/\s+/g, '')
  if (!q) return null
  const byChosung = isChosungQuery(q)
  const seen = new Set()
  // 🥇🥇 **찾은 것을 「얼마나 딱 맞나」로 줄 세운다** (2026-08-07 전수검사에서 잡음)
  //   ⛔ 전엔 걸린 순서(= 탭 순서) 그대로였다. 그래서 「김밥」을 치면 **오니기리가 먼저** 나왔다 —
  //      오니기리 별명에 「삼각김밥」이 있어 걸리는데, v9.79 창업자 확정 순서상 «일식»이 «분식»보다 앞이라서다.
  //      찾는 사람은 자기가 친 그 이름을 맨 앞에서 보길 기대한다.
  //   ⭐ 0=이름이 그대로 · 1=그 말로 시작 · 2=중간에 들어 있음. 같은 점수면 «원래 탭 순서»를 지킨다
  //      (안정 정렬이라 창업자가 정한 「끼니 앞·군것질 뒤」가 안 흐트러진다).
  const hit = []
  for (const g of FOOD_ICON_GROUPS_SORTED) {
    for (const k of g.items) {
      if (seen.has(k)) continue
      const hay = (SEARCH_INDEX[k] || k).toLowerCase()
      const flat = byChosung ? chosungOf(hay) : hay.replace(/\s+/g, '')
      if (!flat.includes(q)) continue
      // 🔎 별명들은 **공백으로 이어 붙어** 있다(`SEARCH_INDEX` 의 `add`) — 낱개로 갈라야
      //    「그 이름 그대로인지」를 물을 수 있다. ⛔ 공백을 먼저 지우면 낱말 경계가 사라진다.
      const words = hay.split(/[\s·,]+/).filter(Boolean).map((w) => (byChosung ? chosungOf(w) : w))
      // 🥇 0 = **제 이름이 그대로** · 1 = 별명이 그대로 · 2 = 그 말로 시작 · 3 = 중간에 들어 있음
      //   ⭐ 0 과 1 을 가르는 이유 = 「비빔밥」을 치면 **돌솥비빔밥**이 먼저 나왔다.
      //      돌솥비빔밥이 별명으로 「비빔밥」을 갖고 있어 동점이었기 때문이다(실측).
      //      친 말이 «그 음식의 이름 자체»인 쪽이 언제나 먼저다.
      const 제이름 = (FOOD_NAMES[k] || '').toLowerCase().replace(/\s+/g, '')
      const 제이름맞음 = (byChosung ? chosungOf(제이름) : 제이름) === q
      const rank = 제이름맞음 ? 0 : words.includes(q) ? 1 : words.some((w) => w.startsWith(q)) ? 2 : 3
      seen.add(k); hit.push({ k, rank })
    }
  }
  return hit.sort((a, b) => a.rank - b.rank).map((x) => x.k)
}

export default function FoodIcon({ name = 'default', size = 40 }) {
  // 🍱 뉴 음식 이모지(PNG) — 완성요리 사진을 아이콘으로. 없으면 SVG 브랜드 아이콘.
  // 🥕 재료 그림(창업자 시트 171컷) — 음식 사진보다 «먼저» 본다.
  //    ⛔ 키가 `ig_` 로 시작하는 것뿐이라 음식 아이콘과 섞일 일이 없다.
  const ing = ING_SRC[name]
  if (ing) {
    return <img src={ing} alt="" draggable={false} width={size} height={size} style={{ display: 'block', objectFit: 'contain' }} />
  }
  const pf = PHOTO_FAMILY[name]
  if (pf && pf.src) {
    return <img src={pf.src} alt="" draggable={false} width={size} height={size} style={{ display: 'block', objectFit: 'contain' }} />
  }
  const content = I[name] || I.default
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ display: 'block' }} aria-hidden="true">
      {content}
    </svg>
  )
}
