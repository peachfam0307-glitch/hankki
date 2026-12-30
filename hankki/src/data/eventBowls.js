// 🎄 이벤트 그릇 — 레시피 표지를 «시즌 그릇에 담긴 그림»으로 바꿔 보는 것 (창업자 2026-11-26)
//   📮 「그릇바꾸기 좋은 것 같아. 고를수있는 레시피에만」 · 「크리스마스 끝나도 계속 둬」
//   📮 「앞으로도 계속 이런 이벤트 그릇할텐데 용량 고려해봐야해 유지가능한지」 → 「2번으로 ㄱㄱ」(인터넷에서 받기)
//
// ⭐⭐ 그림은 «앱 안에 넣지 않는다» — public/ev/<이벤트>/<레시피id>.webp 로 웹에만 올리고 보일 때 받는다.
//   · 이벤트 한 번 ≈ 44장 · 2.7MB(실측) · 1년 5번이면 13MB — 앱 그림 폴더에 넣으면 아이폰 앱이 해마다 그만큼 커진다
//   · 아이폰 빌드는 ev/ 를 빼고 굽는다(.github/workflows 의 cap sync 앞) → 아이폰은 아래 «절대 주소»로 받는다
//   · 못 받으면(인터넷 끊김) 흰 그릇 아이콘으로 저절로 돌아간다(Thumb.jsx) — 표지가 깨지지 않는다
//   · 웹·안드로이드는 처음 켤 때 미리 받지 않는다(precache 잣대 밖) → 보는 한 장만 받는다
//
// 🔑 열쇠 = ?크리스마스그릇=1 — 아이폰과 같은 날 연다(절대원칙 2026-09-18 · 유저에게 보이는 시점 맞추기)
import { 열쇠있나 } from '../components/Stickers'
import { todayKST } from '../today'

const 웹주소 = 'https://peachfam0307-glitch.github.io/hankki/'
const 앱안인가 = () => { try { return !!window.Capacitor?.isNativePlatform?.() } catch { return false } }

export const 이벤트그릇 = {
  xmas: {
    이름: '크리스마스 그릇',
    열쇠: '크리스마스그릇',
    from: '2026-12-01',   // 📅 이날부터 «모두»에게 저절로 열린다 — 크리스마스 홈과 같은 날 · 창업자 2026-11-26 20:00 「응 12/1 날짜로 하자」(아이폰 99판에 3일 전까지 실어야 한다)
    레시피: {
      'basic-gamja-cheese-omelet': 1, // 감자 치즈 오믈렛
      'basic-goguma-sun-bokkeum': 1, // 고구마순볶음
      'basic-manneung-yangnyeom-ganjang': 1, // 만능양념간장
      'basic-oi-crami-naengchae': 1, // 오이크래미냉채
      'basic-onepan-tortilla-toast': 1, // 원팬 또띠아 토스트
      'basic-chamchi-yangbaechu-omelet': 1, // 참치 양배추 오믈렛
      'basic-gyeran-salad-10min': 1, // 출근 전 10분 계란샐러드
      'basic-kodari-jorim': 1, // 코다리조림
      'basic-yubu-jumeok-bibimbap': 1, // 유부주먹 비빔밥
      'basic-chamchimayo-gimgaru-jumeokbap': 1, // 참치마요 김가루 주먹밥
      'basic-yubu-sagak-jumeokbap': 1, // 층층이 유부 사각주먹밥
      'basic-cheese-yubu-jumeokbap': 1, // 치즈 유부주먹밥
      'basic-ttukbaegi-pasta': 1, // 뚝배기 파스타
      'basic-onepan-cream-pasta': 1, // 원팬 크림 파스타
      'basic-haemul-oil-pasta': 1, // 해물오일파스타
      'basic-bibim-gim-guksu': 1, // 비빔김국수
      'basic-samchi-ganjang-jorim': 1, // 삼치 간장조림
      'basic-gaji-gangjeong': 1, // 가지강정 — 12/21 한끼 레시피 · 분홍 오벌 (창업자 12/03 「그럼 이대로 가」)
      'basic-sogogi-mechurial-jorim': 1, // 소고기메추리알조림
      'basic-chadol-yukgaejang': 1, // 초간단 육개장
      'basic-gul-baechu-guk': 1, // 굴 배춧국
      'basic-gul-sotbap': 1, // 굴솥밥
      'basic-gul-muchim-jhy': 1, // 정호영 셰프 굴무침
      'basic-hanguksik-mapa-dubu': 2, // 한국식 마파두부 · 2판(12/03 새로 뽑음 · 같은 이름 덮어씀 → ?v=2)
      'basic-honghap-miyeokguk': 1, // 10분 홍합 미역국
      'basic-kkomak-muchim': 1, // 꼬막무침
      'basic-honghap-jeon': 1, // 부추 홍합전
      'basic-honghap-suljjim': 1, // 홍합술찜(2026-12-02 · 핑크 오벌)
      'basic-kkomak-bibimbap-paik': 1, // 백종원 꼬막비빔밥(2026-12-02 · 진저쿠키)
      'basic-kkomak-jjim-buchu': 1, // 꼬막찜 부추양념장(2026-12-02 · 핑크 오벌)
      'basic-kkomak-minari-jeon': 1,
      'basic-aehobak-saeu-pasta-mgk': 1, // 애호박 새우 파스타(2026-12-02 · 진저쿠키 · 짧은 푸실리 2판)
      'basic-jsnh-aehobak-pasta': 1, // 애호박 파스타(2026-12-02 · 진저쿠키 · 다이어트 12/11)
      'basic-gim-gul-jeon': 1, // 김 굴전(2026-12-02 · 진저쿠키 · 굴전 대신) // 꼬막미나리전(2026-12-02 · 호랑가시)
      'basic-honghap-tang': 1, // 포장마차 홍합탕
      'basic-albaechu-geotjeori': 1, // 알배추 겉절이
      'basic-mu-namul': 1, // 양파 무나물
      'basic-musaengchae-jhy': 1, // 정호영 셰프 무생채
      'basic-chadol-eolgali-doenjangguk': 1, // 차돌 얼갈이 된장국
      'basic-dwaeji-kimchi-duruchigi': 2, // 돼지고기김치두루치기 · 2판(12/01 고기 매끈하게 새로 · 숫자 = 그림 판 → 주소 ?v=2)
      'basic-godeungeo-mugeunji-jorim': 1, // 고등어 묵은지조림
      'basic-spam-ttaengcho-gimbap': 1, // 스팸 땡초 김밥
      'basic-paik-sijang-tteokbokki': 1, // 백종원 시장 떡볶이
      'basic-yangsongi-gamja-soup': 1, // 양송이감자스프
      'basic-dak-juk': 1, // 영양 닭죽
      'basic-bibim-galbijjim': 1, // 간편갈비조림
      'basic-yeongeun-salad': 1, // 연근사과샐러드
      'basic-daepae-kimchi-sotbap': 1, // 대패삼겹살 김치 솥밥
      'basic-dakgomtang': 1, // 닭곰탕
      'basic-eomuk-tang': 1, // 어묵탕
      'basic-sukiyaki': 1, // 스키야키
      // ➕ 2026-11-29 12월 새 편 28장(12/7~12/18 · 창업자 판정 · 집에서 만드는 시오콘부 뺌)
      'basic-phyllo-choco-ribbon': 1, // 1분 리본 초코 페스츄리
      'basic-phyllo-jambon-cheese': 1, // 필로 잠봉 치즈 계란구이
      'basic-phyllo-sausage-roll': 1, // 필로 소세지빵
      'basic-phyllo-ham-cheese-pie': 1, // 페이스트리 햄 치즈 파이
      'basic-phyllo-apple-custard-pie': 1, // 애플 필로 커스터드 파이
      'basic-phyllo-meat-pie': 1, // 필로 페이스트리 미트파이
      'basic-phyllo-sweetpotato-crinkle': 1, // 고구마 크링클
      'basic-phyllo-choco-marshmallow-roll': 1, // 필로 초코 마시멜로롤
      'basic-eomma-haemul-jjamppong': 1, // 해물짬뽕
      'basic-pulssi-pudding-dalgyaljjim': 1, // 푸딩 달걀찜
      'basic-ildeung-dubu-salad': 1, // 두부 샐러드 오리엔탈 드레싱
      'basic-homecook-banchan-gamja-jorim': 1, // 반찬가게 감자조림
      'basic-soobong-cabbage-shiokonbu-pasta': 1, // 양배추 파스타
      'basic-boppt-cabbage-cheese-shiokonbu': 1, // 양배추 치즈 시오콘부
      'basic-eatmorre-cucumber-tofu-shiokonbu': 1, // 오이 두부 무침
      'basic-sook-shiokonbu-cucumber-gimbap': 1, // 시오콘부 오이김밥
      'basic-meogeobogam-shiokonbu-sotbap': 1, // 시오콘부 솥밥
      'basic-lilycook-shiokonbu-egg-fried-rice': 1, // 시오콘부 계란볶음밥
      'basic-ppaemi-shiokonbu-gyeranmari': 1, // 시오콘부 계란말이
      'basic-arong-pagaejang': 1, // 파개장
      'basic-eolmat-chow-mein': 1, // 차오미엔
      'basic-ildeunggam-cajun-chicken-tender-salad': 1, // 케이준 치킨텐더 샐러드
      'basic-cafedongi-oi-muchim': 1, // 반찬가게 오이무침
      'basic-aiden-mandu-jeongol': 1, // 만두전골
      'basic-ildeunggam-wolnamssam-peanut': 1, // 월남쌈 땅콩소스
      'basic-jachwi-samgyeop-gyeran-deopbap': 1, // 삼겹 계란덮밥
      'basic-mukbly-kongnamul-japchae': 1, // 콩나물잡채
      // ➕ 2026-12-03 12/23·12/25·12/30 새 편(창업자 판정 · 크리스마스 그릇 한 장만 · 흰 짝판 없음)
      'basic-ildeung-montecristo': 1, // 몬테크리스토 샌드위치(2026-12-03 · n3169)
      'basic-ildeung-blueberry-sikppang': 1, // 노오븐 블루베리 식빵(2026-12-03 · n3170)
      'basic-yoririn-shanghai-butter-tteok': 1, // 상하이 버터떡(2026-12-03 · n3171)
      'basic-salim-ttalgi-choco-mousse': 1, // 딸기 초코 무스케이크(2026-12-03 · n3173)
      'basic-bomhome-brownie-cookie': 1, // 브라우니 쿠키(2026-12-03 · n3174)
      'basic-ongal-banana-pudding': 1, // 노오븐 바나나푸딩(2026-12-03 · n3175)
      'basic-ildeung-daepa-bacon-bagel': 1, // 대파 베이컨 크림치즈 베이글(2026-12-03 · n3176)
      'basic-dandy-banh-xeo': 1, // 라이스페이퍼 반쎄오(2026-12-03 · n3177)
      'basic-ildeung-jijunghae-salad': 1, // 지중해식 샐러드(2026-12-03 · n3178)
      'basic-yunmom-lemon-ganjang-oi': 1, // 레몬간장오이(2026-12-03 · n3179)
    },
  },
  // 🐑 2027 정미년(양띠) 1월 그릇 — 창업자 2026-12-03 「양띠 괜찮은데」·「1번으로하자」(하늘색 사발·분홍 오벌·흰 붓그림 사발·크림 접시)
  //    그림 = public/ev/newyear/<id>.webp · 1월 편은 이 그릇 한 장만(흰 짝판 없음)
  newyear: {
    이름: '새해 양 그릇',
    열쇠: '새해그릇',
    from: '2027-01-01',
    레시피: {
      'basic-danbaek-gan-jjajang': 1, // 짜파게티 간짜장(양붓 · n3180)
      'basic-leekumkee-pineapple-bokkeumbap': 1, // 파인애플 볶음밥(양오벌 · n3181)
      'basic-bbangi-diet-cheesecake': 2, // 다이어트 치즈케이크(양접시 · n3182) · 2판 = 12/03 「양 크기 작게·귀엽게」 새 접시
      'basic-maesaengi-gulguk-kds': 1, // 매생이굴국(양사발 · 1/4)
      'basic-maesaengi-jeon-0cal': 1, // 매생이전(새 양접시 3판 · 1/4)
      'basic-maesaengi-muchim-yir': 1, // 매생이무침(양오벌 4판 · 고명 뺌 · 1/4)
      'basic-maesaengi-juk-kds': 1, // 매생이죽(양붓 · 1/4)
      'basic-cafedongi-dongtae-jjigae': 1, // 동태찌개(양붓 · 1/11 · 창업자 12/03 「1월이니까 양그릇으로」 · 크리스마스 그릇에서 옮김)
      'basic-jhy-chadol-doenjang-sulbap': 1, // 차돌된장술밥(양사발 · n3183)
      'basic-gul-maesaengi-tteokguk': 1, // 굴 매생이 떡국(양사발 · job d78f5766 · 새해 샘플 꾸미기 · 창업자 12/04 「양 그릇에 담긴 음식으로」·「좋아. 이대로 하자」)
      'basic-mulmiyeok-muchim-kds': 1, // 물미역무침(양붓 · n3255 · 1/11 미역 칸 · 2026-12-19)
      // ➕ 2026-12-16 1월 새 편 71장(창업자 12/15 확정 · 양 그릇 4종 · 배경 지움 cut.py)
      'basic-ig-dcizozmivpa': 1, // 미즈컨테이너 스타일 샐러드파스타(양오벌 · n3184)
      'basic-ig-ddi0duv3b': 1, // 매콤 치킨윙(양접시 · n3185)
      'basic-ig-devdsvsh2w': 1, // 중국식 오이탕탕이(양오벌 · n3186)
      'basic-ig-dg6owpzp': 1, // 강레오 항정살 김치찜(양사발 · n3187)
      'basic-ig-dfphfcmt2bf': 1, // 두부 묵은지 밥(양붓 · n3188)
      'basic-ig-dskmi0daqqt': 1, // 오징어볶음(양오벌 · n3189)
      'basic-ig-dr3rf6rexig': 1, // 김치 두루치기(양오벌 · n3190)
      'basic-ig-dty7lfqkj7b': 1, // 목살솥밥(양붓 · n3191)
      'basic-ig-dnvfffzthh': 1, // 컵누들 얼큰 샤브샤브(양사발 · n3192)
      'basic-ig-dkj6swz7ai': 1, // 그릭오이 샌드위치(양접시 · n3193)
      'basic-ig-dwu6znqpiyw': 1, // 아이용 미나리 볶음밥(양오벌 · n3194)
      'basic-ig-dnctizbpgzc': 1, // 치킨마요 덮밥 밀프랩(양붓 · n3195)
      'basic-yt-dubu-myeolchi-bokkeum': 1, // 두부 멸치 볶음(양접시 · n3196)
      'basic-yt-sundubu-jjigae-ddubi': 1, // 정착한 순두부찌개(양사발 · n3197)
      'basic-yt-onepan-spam-toast': 1, // 스팸 계란 원팬 토스트(양접시 · n3198)
      'basic-yt-hoeori-gyeranmari': 1, // 회오리 계란말이(양접시 · n3199)
      'basic-ig-dbxeh20snpn': 1, // 전복솥밥과 맛간장(양붓 · n3200)
      'basic-ig-c3tptszp7t2': 1, // 오징어초무침(양붓 · n3201)
      'basic-ig-c3ezumaphnk': 1, // 나박김치(양사발 · n3202)
      'basic-ig-dha5sexjaes': 1, // 홍콩식 가지 볶음(양오벌 · n3203)
      'basic-ig-dgpl7lrnuiw': 1, // 굴떡국(양사발 · n3204)
      'basic-ig-doymfbde8zi': 1, // 코코넛 그래놀라(양붓 · n3205)
      'basic-ig-dghkci1xntq': 1, // 권성준 까르보나라(양접시 · n3206)
      'basic-ig-dbpsz0smvo': 1, // 닭한마리(양사발 · n3207)
      'basic-ig-dd6uvnqzsrd': 1, // 바게트 샌드위치(양접시 · n3208)
      'basic-ig-dd5qjbxzvq9': 1, // 새우 볶음우동(양오벌 · n3209)
      'basic-ig-dfhxxdnpvwi': 1, // 태국식 삼겹살 튀김(양접시 · n3210)
      'basic-ig-dpbm8sgkmn8': 1, // 초간단 소고기 육전(양접시 · n3211)
      'basic-ig-de3aswftanr': 1, // 배추 삼계죽(양사발 · n3212)
      'basic-yt-dubu-jjigae-ddubi': 1, // 정착한 두부찌개(양사발 · n3213)
      'basic-yt-hwangtae-guk-first': 1, // 뽀얀 황태국(양사발 · n3214)
      'basic-yt-onepan-hamcheese-toast': 1, // 햄치즈 계란 원팬 토스트(양접시 · n3215)
      'basic-yt-danggeun-rape-yam': 1, // 단맛 당근라페(양붓 · n3216)
      'basic-tot-namul-muchim-biryong': 1, // 대박집 톳나물무침(양붓 · n3217)
      'basic-tot-bap-0cal': 1, // 전기밥솥 톳밥(양붓 · n3218)
      'basic-ig-c9pejdsposg': 1, // 우삼겹 메밀면 포케(양사발 · n3219)
      'basic-ig-diqmgnkra87': 1, // 참치마요 포케(양사발 · n3220)
      'basic-ig-dgqhhyp53o': 1, // 다이어트 나시고렝(양접시 · n3221)
      'basic-ig-c9mm6zwjstr': 1, // 쌈장찌개(양사발 · n3222)
      'basic-ig-c0i4nefstfe': 1, // 순두부 계란찜(양사발 · n3223)
      'basic-ig-dgqkspsv2t': 1, // 이민정 시금치 치즈그라탕(양사발 · n3224)
      'basic-ig-dfz2p0up0qm': 1, // 새송이버섯 치킨(양접시 · n3225)
      'basic-ig-dlmuxbpo4xn': 1, // 차돌박이 순두부 전골 칼국수(양사발 · n3226)
      'basic-ig-dadtsksspsa': 1, // 무생채비빔밥(양붓 · n3227)
      'basic-ig-c7vuagxpfla': 1, // 키토김밥 (계란지단 김밥)(양접시 · n3228)
      'basic-ig-deggntstirn': 1, // 에이든표 육회(양접시 · n3229)
      'basic-ig-davqie5pupl': 1, // 완벽한 비프샌드위치(양접시 · n3230)
      'basic-yt-gaji-deopbap-ssumi': 1, // 부드러운 가지덮밥(양붓 · n3231)
      'basic-yt-dubu-gyeran-bokkeum-lyb': 1, // 이연복 두부계란볶음(양오벌 · n3232)
      'basic-yt-saesongi-deulkkae-manop': 1, // 한정식집 새송이 들깨무침(양붓 · n3233)
      'basic-yt-oi-muchim-nangman': 1, // 칼집 오이무침(양오벌 · n3234)
      'basic-deodeok-muchim-tooktak': 1, // 구워서 무치는 더덕무침(양접시 · n3235)
      'basic-deodeok-muchim-biryong': 1, // 대박집 더덕무침(양오벌 · n3236)
      'basic-deodeok-muchim-kimsunyoung': 1, // 볶아서 무치는 더덕무침(양접시 · n3237)
      'basic-deodeok-muchim-gui-aato': 1, // 더덕무침 & 더덕구이(양붓 · n3238)
      'basic-ig-c5r3tudvsvd': 1, // 식빵 원팬 버거(양접시 · n3239)
      'basic-ig-c8mjbalpzah': 1, // 엄마표 소고기 육포 (우둔살)(양오벌 · n3240)
      'basic-ig-c2rq9o3xih8': 1, // 치킨 유린기(양오벌 · n3241)
      'basic-ig-dg42svlbhdj': 1, // 굴 오일 파스타(양접시 · n3242)
      'basic-ig-df6snrztvy': 1, // 에어프라이어 순대 깻잎쌈(양접시 · n3243)
      'basic-ig-deaebsktpz6': 1, // 충무김밥(양오벌 · n3244)
      'basic-ig-djrmkntpbgc': 1, // 빵가루 부추전과 양파간장(양접시 · n3245)
      'basic-ig-dzudhq6sngr': 1, // 마늘양파 갈비살(양오벌 · n3246)
      'basic-ig-c5ciqqsplw': 1, // 마파두부(두반장 없이)(양붓 · n3247)
      'basic-ig-damzaigmkau': 1, // 돼지다짐육 육포 (홍콩 스타일)(양접시 · n3248)
      'basic-ig-daemfjgj5rz': 1, // 콜드 시어링 스테이크(버터 레스팅)(양접시 · n3249)
      'basic-ig-djzdgkbhga': 1, // 레몬 들기름 오이국수(양붓 · n3250)
      'basic-yt-onepan-cream-pasta-yosaekki': 1, // 베이컨 원팬 크림파스타(양오벌 · n3251)
      'basic-yt-musubun-suyuk-ddal': 1, // 초간단 무수분수육(양접시 · n3252)
      'basic-yt-frozen-yukhoe-mukeobogam': 1, // 냉동육회 양념(양붓 · n3253)
      'basic-yt-coffee-dakbokkeumtang-biryong': 1, // 커피믹스 닭볶음탕(양사발 · n3254)
    },
  },
  // 🍓 2월 딸기 그릇 — 창업자 2026-12-30 「2월도 테마그릇으로 하자」·「딸기로 가는거 어때?」·「2번 크림색」(분홍 사발·크림 긴접시·흰 꽃그릇·크림 둥근접시)
  //    그림 = public/ev/strawberry/<id>.webp · 2월 편은 이 그릇 한 장만(흰 짝판 없음)
  strawberry: {
    이름: '딸기 그릇',
    열쇠: '딸기그릇',
    from: '2027-02-01',
    레시피: {
      'basic-yt-izow9bpwbyw': 1, // 계란새우덮밥(딸기꽃그릇 · n3258 · 2/5)
      'basic-yt-6ppdtgbooim': 1, // 닭다리살 크림덮밥(딸기꽃그릇 · n3259 · 2/5)
      'basic-yt-07p7w4savk': 1, // 오이참치김밥(딸기긴접시 · n3260 · 2/12)
      'basic-yt-7dlapvrkdv4': 1, // 닭가슴살 샐러드 깻잎쌈밥(딸기긴접시 · n3261 · 2/12)
      'basic-yt-sxknag87gge': 1, // 닭가슴살 소보로덮밥 밀프렙(딸기사발 · n3262 · 2/19)
      'basic-yt-ecv94ukikjg': 1, // 닭가슴살 치즈 치밥(딸기사발 · n3263 · 2/19)
      'basic-yt-4wb8yy8ikce': 1, // 치킨 부리또(크림 둥근접시 · n3264 · 2/19)
      'basic-yt-iqqe6ogzczc': 1, // 묵은지 소고기 삼각김밥(크림 둥근접시 · n3265 · 2/26)
      'basic-yt-fvwvjsooez0': 1, // 참치마요 밥전(딸기긴접시 · n3266 · 2/26)
      'basic-yt-mwjumz6syok': 1, // 극락 캔참치 덮밥(딸기꽃그릇 · n3267 · 2/26)
      'basic-yt-shtitarhkgo': 1, // 아이 달걀덮밥(딸기사발 · n3268 · 2/5)
      'basic-yt-qimeuqldfs4': 1, // 양배추 계란 피자(크림 둥근접시 · n3269 · 2/12)
      'basic-ig-dd1xloyqp8': 1, // 시금치 돼지고기 덮밥(딸기사발 · n3270 · 2/1)
      'basic-ig-dexkqr6zlgj': 1, // 시금치 볶음과 닭다리살 구이(딸기긴접시 · n3271 · 2/1)
      'basic-ig-c5njnuv5t': 1, // 국물깍두기(딸기꽃그릇 · n3272 · 2/3)
      'basic-ig-daflhstatvi': 1, // 류수영 땡초간장 잡채밥(딸기사발 · n3273 · 2/3)
      'basic-ig-cmjn0bce4y': 1, // 마늘폭탄 소갈비(딸기꽃그릇 · n3274 · 2/3)
      'basic-ig-c4mdvcxsme': 1, // 파닭전(딸기접시 · n3275 · 2/3)
      'basic-ig-c3clgs4rysa': 2, // 전기밥솥 약밥(딸기접시 · n3276 · 2/3)
      'basic-ig-dwaac7aeqp0': 1, // 사과즙 LA갈비(딸기긴접시 · n3277 · 2/3)
      'basic-ig-c6yz3ocvwku': 1, // 오므라이스(딸기긴접시 · n3278 · 2/5)
      'basic-ig-cmdoj4cadcd': 1, // 떡꼬치(딸기꽃그릇 · n3279 · 2/5)
      'basic-ig-c8gdtepyks': 1, // 콘치즈식빵(딸기접시 · n3280 · 2/5)
      'basic-ig-dvvl7wkygv': 1, // 미나리 비빔밥(딸기사발 · n3281 · 2/8)
      'basic-ig-c2mdajvoz8w': 2, // 소고기 미나리 솥밥(딸기꽃그릇 · n3282 · 2/8)
      'basic-ig-dgauuvpgwcr': 1, // 미나리 새우전(딸기접시 · n3283 · 2/8)
      'basic-ig-c96kla4ik65': 1, // 순살 닭곰탕(딸기사발 · n3284 · 2/10)
      'basic-ig-c3z8fv8pgvy': 1, // 전자레인지 두부그라탕(딸기꽃그릇 · n3285 · 2/10)
      'basic-ig-c4u8rocrtwn': 1, // 순두부김국(딸기꽃그릇 · n3286 · 2/10)
      'basic-ig-c6u9pcdxqnk': 1, // 오두비 (오이 두부 비빔밥)(딸기접시 · n3287 · 2/10)
      'basic-ig-cvzryngjtj': 1, // 초간단 쌀국수(딸기사발 · n3288 · 2/10)
      'basic-ig-c2qrodwvfuk': 1, // 딸기 생크림 샌드위치(딸기긴접시 · n3289 · 2/12)
      'basic-ig-c0jknpnp2t': 1, // 트러플 스테이크 솥밥(딸기꽃그릇 · n3290 · 2/12)
      'basic-yt-lnxqgolhkuw': 1, // 통삼겹 미나리 말이구이(딸기긴접시 · n3291 · 2/8)
      'basic-yt-fdfkrvdhvc8': 1, // 양배추 참치덮밥(딸기사발 · n3292 · 2/10)
      'basic-yt-xxsmuchezhk': 1, // 바지락술찜(딸기꽃그릇 · n3293 · 2/15)
      'basic-yt-qfupxtvjjo': 1, // 볶음밥과 계란국(딸기긴접시 · n3294 · 2/17)
      'basic-yt-g23vyjuofju': 1, // 봄동비빔밥(딸기사발 · n3295 · 2/22)
      'basic-yt-6lopovxzr1a': 2, // 산더미 제육볶음(딸기꽃그릇 · n3296 · 2/24)
      'basic-yt-f3d9odpcgek': 1, // 냉제육(딸기긴접시 · n3297 · 2/24)
      'basic-yt-jxwbjxunwy': 1, // 돼지고기 뒷다리살 스테이크(딸기접시 · n3298 · 2/24)
      'basic-ig-delbonistw5': 1, // 김나영 냉이김밥(딸기긴접시 · n3299 · 2/15)
      'basic-ig-c2geqdoopfr': 1, // 짜장면(딸기꽃그릇 · n3300 · 2/17)
      'basic-ig-dehag32zhpt': 1, // 새우 완탕면(딸기사발 · n3301 · 2/17)
      'basic-ig-c8vzumvvjim': 1, // 홈메이드 분짜(딸기접시 · n3302 · 2/17)
      'basic-ig-cuttk9hxvnd': 1, // 몽골리안 비프(딸기긴접시 · n3303 · 2/17)
      'basic-ig-c1hqkl1yh7': 1, // 홍콩식 굴전(딸기접시 · n3304 · 2/17)
      'basic-ig-dlgwc3pjjsz': 1, // 냉동 밀프렙 마제소바(딸기사발 · n3305 · 2/19)
      'basic-ig-c9k7bansmhv': 1, // 보틀 포케 밀프렙과 레몬폰즈소스(딸기꽃그릇 · n3306 · 2/19)
      'basic-ig-czx5yncyxcn': 1, // BLT 스낵랩(딸기긴접시 · n3307 · 2/19)
      'basic-ig-c3ejlkysck': 1, // 봄동비빔면(딸기사발 · n3308 · 2/22)
      'basic-ig-c90ttj6yfhq': 1, // 무수분 대파수육과 새우젓무침(딸기긴접시 · n3309 · 2/22)
      'basic-ig-dcm3c4rtdbl': 1, // 일본식 항정살 조림 덮밥(딸기사발 · n3310 · 2/24)
      'basic-ig-dayjfviozwx': 1, // 오징어짜글이(딸기꽃그릇 · n3311 · 2/24)
      'basic-ig-dlzkujttuhe': 1, // 데리야끼 삼겹 솥밥과 미역두부장국(딸기접시 · n3312 · 2/24)
      'basic-ig-cxat4cylvez': 1, // 우삼겹 솥밥(딸기사발 · n3313 · 2/26)
      'basic-ig-c3ypgbgyslh': 1, // 명란솥밥(딸기꽃그릇 · n3314 · 2/26)
      'basic-ig-dr17himcwii': 1, // 우삼겹 묵은지 쌈장솥밥(딸기긴접시 · n3315 · 2/26)
      'basic-ig-dgpo0vxvpzd': 1, // 딸기 까망베르 필로 타르트(딸기접시 · n3316 · 2/12)
      'basic-namul-3gaji': 1, // 나물 3가지(딸기긴접시 · n3317 · 2/1)
      'basic-yt-zzmop5yn2kk': 1, // 바지락해장국(딸기사발 · n3318 · 2/15)
      'basic-ig-ch9n7bykkh': 1, // 버터 바지락 숙주볶음(딸기긴접시 · n3319 · 2/15)
      // 🍓 끝
    },
  },
}

// 이 레시피에 고를 수 있는 이벤트 그릇(열쇠가 열린 것만) — 없으면 []
export const 고를그릇 = (id) => Object.entries(이벤트그릇)
  .filter(([, e]) => e.레시피[id] && (todayKST() >= e.from || 열쇠있나(e.열쇠)))
  .map(([키, e]) => ({ 키, 이름: e.이름 }))

// 그림 주소 — 표에 없으면 null(그러면 원래 아이콘)
export const 이벤트그릇주소 = (키, id) => {
  const e = 이벤트그릇[키]
  if (!e || !e.레시피[id]) return null
  // 🔧 [2026-12-02] 숫자 = 그림 «판». 같은 이름으로 그림을 바꾸면 폰 캐시(hankki-art · CacheFirst)가 옛 그림을 계속 낸다
  //    (창업자 「이거아직그대로인데?」 — 두루치기 12/01 새 그림이 폰에 안 바뀜) → 2판부터 ?v=판 을 붙여 새 주소로 받게 한다
  const 판 = e.레시피[id]
  return (앱안인가() ? 웹주소 : './') + `ev/${키}/${id}.webp` + (판 > 1 ? `?v=${판}` : '')
}

// 🎄 지금 보일 그릇 — 유저가 고른 적 없으면(bowl 없음) «이벤트 그릇이 기본» · '' = 흰 그릇을 고른 것
//   📮 창업자 2026-11-26 19:38 「우선 크리스마스그릇으로 보였음좋겠고」
export const 지금그릇 = (r) => {
  if (!r) return ''
  // 🚫 2026-12-03 「흰그릇으로 돌아가지않고 이벤트 그릇은 그릇채로 쓰도록」 — 예전에 고른 흰 그릇('')은 무시한다(바꾸기 단추도 뺐다)
  if (typeof r.bowl === 'string' && r.bowl) return r.bowl
  return 고를그릇(r.id)[0]?.키 || ''
}
