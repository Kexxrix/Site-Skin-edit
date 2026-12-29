# WOG v20 작업자 인계본

2026년 12월 29일 검수한 [WOG 공개 사이트](https://wog-skins.kexxadrix.chatgpt.site/)의 실행 파일과 편집 가능한 HTML·CSS·JavaScript입니다. 1~4번 스킨을 포함합니다. 3·4번의 해외형 스포츠에서는 카드형과 목록형을 바꿔도 경기 목록과 상세 배당 제목, 보기 전환 버튼, 검색창이 같은 위치에 유지됩니다.

## 바로 실행하기

1. ZIP으로 받았다면 압축을 모두 풀고 이 안내문과 `site` 폴더가 함께 있는 위치를 엽니다.
2. Python 3이 설치된 Windows에서는 [start-wog.cmd](start-wog.cmd)를 더블클릭합니다. macOS와 Linux에서는 `python3 preview.py --open`을 실행합니다. 별도 패키지 설치나 빌드는 필요 없습니다.
3. [로컬 홈](http://127.0.0.1:5490/)에서 입력창 밖을 클릭하고 숫자 키 `1`~`4`로 전환합니다. `0`은 아레나에 예약된 비활성 키입니다.

기본 포트가 사용 중이면 `python preview.py --port 5501 --open`으로 실행합니다. 서버를 종료할 때는 터미널에서 `Ctrl+C`를 누릅니다. HTML 파일을 직접 여는 대신 위 서버를 사용해야 확장자가 없는 경로가 작동합니다.

## 확인할 화면

| 스킨 | 국내형 스포츠 | 해외형 스포츠 |
| --- | --- | --- |
| 1 기본 | [국내형](https://wog-skins.kexxadrix.chatgpt.site/sports-domestic) | [카드형](https://wog-skins.kexxadrix.chatgpt.site/sports-overseas) |
| 2 목록형 | [국내형](https://wog-skins.kexxadrix.chatgpt.site/skins/clear/sports-domestic) | [목록형](https://wog-skins.kexxadrix.chatgpt.site/skins/clear/sports-overseas) |
| 3 전환형 | [카드·목록 전환](https://wog-skins.kexxadrix.chatgpt.site/sports-domestic?skin=3) | [카드·목록 전환](https://wog-skins.kexxadrix.chatgpt.site/skins/clear/sports-overseas?skin=3) |
| 4 무릉도원 | [카드·목록 전환](https://wog-skins.kexxadrix.chatgpt.site/sports-domestic?skin=4) | [카드·목록 전환](https://wog-skins.kexxadrix.chatgpt.site/skins/clear/sports-overseas?skin=4) |

위 표는 공개 사이트로 연결됩니다. 로컬에서는 같은 경로를 사용하거나 상단 메뉴로 이동하세요. 브라우저에 이전 선택이 남아 있으면 원하는 스킨의 숫자 키를 누르세요. 검수 기준은 가로 1920px입니다.

## 수정할 파일

- [site/skins.js](site/skins.js)에서 단축키와 화면별 스킨 전환 경로를 관리합니다.
- [site/skins/clear/board.js](site/skins/clear/board.js)와 [site/skins/clear/sports.css](site/skins/clear/sports.css)에 3·4번 해외형 보기 전환과 상단 배치가 있습니다.
- [site/graphite-domestic.js](site/graphite-domestic.js)와 [site/hybrid-domestic.css](site/hybrid-domestic.css)에서 국내형 화면을 확인할 수 있습니다.
- [site/dowon.css](site/dowon.css)와 [site/dowon.js](site/dowon.js)는 4번 무릉도원 전용입니다.

정적 호스팅에서는 [site/](site/)를 웹 루트로 지정하고 `/sports-domestic` 같은 경로를 해당 HTML에 연결합니다. [site/_redirects](site/_redirects)에 이전 주소의 이동 규칙이 있습니다. [source-files.json](source-files.json)은 인계 시점의 사이트 파일 1,076개에 대한 상대 경로와 SHA-256 값입니다. 경기·배당과 베팅슬립은 시연용입니다. 운영 서버와 개인별 브라우저 데이터는 포함하지 않습니다.

## Git으로 이 폴더만 받기

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/Kexxrix/Site-Skin-edit.git wog-v20
cd wog-v20
git sparse-checkout set backup/site-snapshots/20261229-wog-v20
cd backup/site-snapshots/20261229-wog-v20
```
