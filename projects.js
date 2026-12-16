/*
  방 안에서 누를 수 있는 사물 명단.
  팀 프로젝트를 더할 때는 이 목록에 한 줄(한 덩어리)만 더하면
  방의 사물 · 상단 이름 · ‘작업 수첩’ 목록이 함께 생깁니다.

  name   : 가리켰을 때 상단에 뜨는 이름
  href   : 누르면 갈 곳 (없으면 이동하지 않는 사물, 예: 선물 상자)
  newTab : true면 새 탭으로 엶 (외부 사이트)
  group  : ‘작업 수첩’에서 묶을 이름 (없으면 수첩에 넣지 않음)
  image  : images 폴더의 그림 (원본 파일)
  art    : index.html 안에 넣은 같은 그림(template id). 넓은 방 · 세로 방 그림이 하나씩 들어 있음
           (방과 같은 투시로 tools/make_items.py가 그림 → wide · tall 위치도 그 그림 범위에서 나온 값)
  alt    : 그림 설명
  wide   : 넓은 화면(가로 1600 × 세로 1000 장면)에서의 위치 · 크기, 장면 대비 %
  tall   : 휴대폰 세로(가로 900 × 세로 1900 장면)에서의 위치 · 크기, 장면 대비 %

  팀 프로젝트 자리: 오른쪽 위 선반의 왼쪽 빈칸과 그 둘레 벽입니다.
*/
const ROOM_ITEMS = [
  {
    id: 'sm',
    name: 'SMTOWN &STORE BX',
    href: 'sm.html',
    group: '프로젝트',
    image: 'images/lightstick.svg',
    art: 'art-lightstick',
    alt: 'LP 플레이어 옆 굿즈 코너의 응원봉',
    wide: { x: 28.45, y: 27.312, w: 4.875, h: 17.055 },
    tall: { x: 34.689, y: 37.796, w: 7.21, h: 7.319 },
  },
  {
    id: 'tearwalk',
    name: '티어워크 Tearwalk',
    href: 'tearwalk.html',
    group: '프로젝트',
    image: 'images/cleanser.svg',
    art: 'art-cleanser',
    alt: '케어 바구니 앞에 겹쳐 놓인 눈물 세정제 병',
    wide: { x: 17.967, y: 80.064, w: 4.577, h: 17.415 },
    tall: { x: 18.886, y: 84.624, w: 8.441, h: 9.843 },
  },
  {
    id: 'blog',
    name: 'DORA WORKS 블로그',
    href: 'https://doracandy.tistory.com/',
    newTab: true,
    group: '블로그',
    image: 'images/laptop.svg',
    art: 'art-laptop',
    alt: '책상 위 노트북',
    wide: { x: 66.441, y: 37.186, w: 13.933, h: 15.364 },
    tall: { x: 59.833, y: 41.606, w: 17.083, h: 6.868 },
  },
  {
    id: 'gift',
    name: '곧 새 프로젝트가 도착해요',
    image: 'images/gift.svg',
    art: 'art-gift',
    alt: '리본 달린 선물 상자',
    wide: { x: 74.746, y: 20.869, w: 8.244, h: 10.576 },
    tall: { x: 76.095, y: 30.029, w: 11.083, h: 4.665 },
  },
];
