# WOG 프런트엔드 작업본

Graphite 기본 테마와 10개 추가 스킨을 같은 페이지에서 전환할 수 있습니다. HTML, CSS, JavaScript와 실행에 쓰이는 이미지, 웹폰트, 영상, 3D 데이터가 모두 [site/](site/)에 들어 있습니다. 별도 빌드나 패키지 설치 과정은 없습니다.

## 작업본 가져오기

이미 `Site-Skin-edit`를 사용 중이면 이 저장소의 최신 `main`에서 [demo-sites/wog-graphite-20261208](./) 폴더를 열면 됩니다. 기존 작업 폴더에서 일부 경로만 받는 설정을 사용 중이라면 저장소 루트에서 `git sparse-checkout add demo-sites/wog-graphite-20261208`로 WOG를 추가할 수 있습니다.

**새 작업 폴더에 WOG만 받으려면** 빈 상위 디렉터리에서 아래 명령을 실행하세요. 다른 데모의 대용량 파일은 내려받지 않습니다.

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/Kexxrix/Site-Skin-edit.git Site-Skin-edit-WOG
cd Site-Skin-edit-WOG
git sparse-checkout set demo-sites/wog-graphite-20261208
cd demo-sites/wog-graphite-20261208
```

## 실행하기

**Windows**에서는 Python 3을 설치한 뒤 이 폴더의 [start-wog.cmd](start-wog.cmd)를 더블클릭하세요. 서버가 시작되면 기본 브라우저가 열립니다. 콘솔에서 직접 실행할 때는 아래 명령을 사용하세요. 작업 중에는 콘솔을 열어 두고 종료할 때 `Ctrl+C`를 누릅니다.

| 환경 | 프로젝트 폴더에서 실행할 명령 |
| --- | --- |
| Windows | `py -3 preview.py` 또는 `python preview.py` |
| macOS 및 Linux | `python3 preview.py` |
| 기본 포트가 사용 중일 때 | `python preview.py --port 5501 --open` |

브라우저에서 [기본 미리보기](http://127.0.0.1:5490/)를 엽니다. 다른 포트를 골랐다면 콘솔에 표시되는 주소를 사용하세요. `preview.py`는 이 컴퓨터의 `127.0.0.1`에만 연결하고 `site/`를 웹 루트로 사용합니다. HTML을 파일로 직접 열면 일부 애니메이션 모듈과 3D 데이터 로딩이 제한될 수 있습니다.

## 스킨 전환

검색창 등 입력 영역 밖을 클릭한 뒤 다음 키를 누르세요. 현재 페이지와 검색 조건은 유지됩니다. 예를 들어 [클리어 홈](http://127.0.0.1:5490/skins/clear/index.html)에서 `6`을 누르면 이클립스 홈으로 바뀝니다.

| 키 | 스킨 | 홈 소스 |
| --- | --- | --- |
| `1` | Graphite · 기본 | [site/index.html](site/index.html) |
| `2` | 은하철도 999 | [galaxy](site/skins/galaxy/index.html) |
| `3` | Clear | [clear](site/skins/clear/index.html) |
| `4` | 토토로 | [totoro](site/skins/totoro/index.html) |
| `5` | 야마토 | [yamato](site/skins/yamato/index.html) |
| `6` | 이클립스 | [eclipse](site/skins/eclipse/index.html) |
| `7` | 메카니카 | [mechanica](site/skins/mechanica/index.html) |
| `8` | 무릉도원 | [murim](site/skins/murim/index.html) |
| `9` | 오션 파라다이스 | [ocean](site/skins/ocean/index.html) |
| `0` | 홍콩 느와르 | [noir](site/skins/noir/index.html) |
| `-` | 골드러시 | [goldrush](site/skins/goldrush/index.html) |

브라우저에 마지막 스킨이 저장됩니다. 원하는 테마가 바로 뜨지 않으면 해당 단축키를 누르세요. `site/skins/light/`는 기존 주소를 위한 호환 폴더이며 [skins.js](site/skins.js)가 은하철도 999로 연결합니다.

## 어느 파일을 고치나요?

기본 테마는 `site/` 아래에, 나머지는 `site/skins/<스킨 폴더>/` 아래에 화면별 HTML이 있습니다. 각 스킨에 아래 7개 파일이 있습니다.

| 화면 | 파일 | 먼저 확인할 동작 코드 |
| --- | --- | --- |
| 홈 | `index.html` | `home.js` 및 개별 스킨의 홈 스크립트 |
| 국내형 스포츠 | `sports-domestic.html` | `sports.js` 및 `fixtures.css` |
| 해외형 스포츠 | `sports-overseas.html` | `sports.js` 및 `fixtures.css` |
| 카지노 | `casino.html` | `provider-motion.js` 및 개별 스킨의 카드 코드 |
| 슬롯 | `slots.html` | `provider-motion.js` 및 개별 스킨의 카드 코드 |
| 경기결과 | `results.html` | `lists.js` |
| 자유게시판 | `community.html` | `lists.js` |

- **공통 UI와 동작**은 [app.css](site/app.css), [app.js](site/app.js), [skins.js](site/skins.js)를 확인하세요. 화면마다 실제로 읽는 파일은 해당 HTML의 `link`와 `script`에서 확인할 수 있습니다.
- **경기 카드**는 [fixtures.css](site/fixtures.css)에서 정렬과 로고 크기를 조정합니다. 홈·국내형·해외형의 경기명과 배당은 각 HTML에 들어 있습니다. 이클립스·메카니카의 홈은 별도 카드 구조를 사용합니다. 로고는 [assets/sports/](site/assets/sports/)에 있습니다.
- **스킨 리소스**는 각 스킨 폴더와 [assets/](site/assets/)를 함께 확인하세요. 하위 HTML은 `<base href="../../">`를 사용합니다. 정적 경로는 대소문자를 지키고, 스크립트나 스타일을 수정한 뒤에는 관련 페이지의 `?v=` 캐시 값과 새로고침 결과를 확인하세요.
- **애니메이션**은 은하철도의 `express.js`·`maetel.js`, 골드러시의 `red-mesa.js`, 오션의 `reef3d.js`·`visitors3d.js`, 메카니카의 영상과 `engine.js`에서 시작하면 됩니다. `.bin`은 런타임 데이터입니다. Blender·After Effects 편집 원본과 제작용 임시 파일은 이 작업본에 포함되지 않습니다.
- **폰트**와 동봉된 라이선스 문서는 [fonts/](site/fonts/)에 있습니다. 이미지와 영상의 외부 배포 권한은 별도로 확인하세요.

## 변경 후 빠른 확인

1. 데스크톱 1920 × 1080에서 홈의 배너, 메뉴와 실시간 스포츠 카드를 확인하세요. 현재 페이지는 고정 폭 레이아웃으로 좁은 화면에서 가로 스크롤이 생길 수 있습니다.
2. [국내형 축구](http://127.0.0.1:5490/skins/clear/sports-domestic.html?sport=%EC%B6%95%EA%B5%AC)에서 리그와 로고가 카드 중앙에 있는지 보고, 종목 필터와 배당 선택·해제를 확인하세요.
3. 홈과 해외형 스포츠의 우측 숫자 버튼을 눌러 해당 경기의 상세 정보가 열리는지 확인하세요. 다른 스킨으로 전환해 같은 화면을 비교하세요.
4. 카지노·슬롯의 카드 호버와 경기결과·자유게시판의 목록을 확인하세요. 개발자 도구에서 누락된 파일과 실행 오류를 점검하세요.

## 작업 범위

이 프로젝트는 로컬 시연용 프런트엔드입니다. 경기, 배당 및 계정 표시는 예시 데이터이고 일부 선택 상태는 브라우저에 저장됩니다. 운영 서버, 실시간 경기 피드, 로그인·결제·실제 거래 연동은 포함되지 않습니다. 다른 작업자에게 파일로 전달할 때는 이 폴더 전체를 유지하세요.
