# WOG 작업자 인계본 · 2026년 12월 30일

1번 기본 스킨에 중앙 콘텐츠만 교체하는 SPA 전환을 적용한 로컬 작업본입니다. 2번 무릉도원과 3번 플래티넘 실버는 기존 문서 이동 방식을 유지합니다. 경기, 배당, 베팅슬립, 회원 서비스와 입출금은 모두 시연용입니다. 실제 계좌나 비밀번호를 입력하지 마세요.

## 로컬 실행

1. ZIP을 받았다면 먼저 압축을 모두 풉니다. 이 안내문과 같은 위치에 `site`, `preview.py`, `start-wog.cmd`가 있어야 합니다.
2. Python 3이 설치된 Windows에서는 [start-wog.cmd](start-wog.cmd)를 더블클릭합니다. macOS와 Linux에서는 이 폴더에서 `python3 preview.py --open`을 실행합니다. 별도 패키지 설치나 빌드 과정은 없습니다.
3. [1번 홈](http://127.0.0.1:5490/index.html?skin=1)에서 시작합니다. 입력창 밖에서 숫자 키 `1`, `2`, `3`으로 테마를 바꿀 수 있습니다. 선택한 스킨은 브라우저에 저장됩니다.

기본 포트가 사용 중이면 Windows에서 `start-wog.cmd --port 5501`을 실행하거나 `python preview.py --port 5501 --open`을 사용합니다. 서버를 종료하려면 터미널에서 `Ctrl+C`를 누릅니다. 브라우저로 HTML 파일을 직접 열면 화면 전환 모듈과 데이터 요청이 작동하지 않을 수 있습니다.

## 화면 전환 검수

- [국내형 스포츠](http://127.0.0.1:5490/sports-domestic.html?skin=1)에서 경기를 선택하고 슬립에 금액을 입력합니다. 양쪽 레일을 스크롤한 뒤 상단에서 해외형 스포츠를 엽니다.
- 헤더와 레일이 유지되고 중앙에 로딩 애니메이션이 표시되는지 확인합니다. 해외형에서 경기와 상세 배당을 선택한 뒤 카지노와 슬롯을 거쳐 뒤로 가기를 누릅니다. 이전 경기와 스크롤 위치가 복원되고 슬립에는 마지막 선택이 남아야 합니다.
- 태블릿과 모바일에서는 메뉴나 슬립을 닫았다가 다시 열어 위치를 확인합니다. 숨겨진 메뉴의 영상은 멈추고 메뉴를 다시 열면 이어서 재생됩니다.
- 새 탭과 새로고침은 각 주소의 원래 시연 데이터로 시작합니다. 같은 탭에서 페이지를 이동할 때는 최초 진입한 화면의 회원 패널을 유지합니다.

## 주요 파일

| 경로 | 역할 |
| --- | --- |
| [site/graphite-spa.js](site/graphite-spa.js) | 1번 스킨의 내부 링크 처리, 중앙 화면 교체, 브라우저 방문 기록과 스크롤 복원 |
| [site/app.js](site/app.js) · [site/graphite.js](site/graphite.js) · [site/graphite.css](site/graphite.css) | 공통 헤더와 레일, 슬립, 페이지 초기화와 로딩 |
| [site/skins.js](site/skins.js) | 스킨 선택 및 해상도별 스타일과 제어 스크립트 로딩 |
| [site/graphite-domestic.js](site/graphite-domestic.js) · [site/skins/clear/board.js](site/skins/clear/board.js) | 국내형·해외형 경기 화면과 상세 배당 |
| [site/graphite-inplay.js](site/graphite-inplay.js) · [site/graphite-esports.js](site/graphite-esports.js) | 인플레이 모의 경기와 E스포츠 데이터 |
| [site/graphite-service.js](site/graphite-service.js) · [site/graphite-bonuses.json](site/graphite-bonuses.json) | 회원 서비스와 충전 보너스 예시 |
| [site/dowon.css](site/dowon.css) · [site/platinum.css](site/platinum.css) | 2번과 3번 전용 스타일 |

정적 서버에서는 [site/](site/)를 웹 루트로 지정하고 각 HTML과 리소스의 상대 경로를 유지합니다. 1번은 처음 방문하는 화면의 HTML에서 중앙 영역을 읽어 재사용하므로 모든 경로를 일괄적으로 홈 HTML에 연결하면 안 됩니다. [source-files.json](source-files.json)은 인계 시점의 사이트 파일 1,103개와 각 파일의 SHA-256 값입니다.

## Git으로 이 폴더만 받기

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/Kexxrix/Site-Skin-edit.git wog-spa
cd wog-spa
git sparse-checkout set backup/site-snapshots/20261230-wog-spa
cd backup/site-snapshots/20261230-wog-spa
```
