# WOG 작업자 인계본 · 2026년 12월 31일

[공개 1번 스킨](https://wog-skins.kexxadrix.chatgpt.site/?skin=1)의 출석부와 스포츠 전용 로딩 화면을 반영한 로컬 개발용 소스입니다. 중앙 콘텐츠만 교체하는 SPA 구조를 유지합니다. 2번 무릉도원과 3번 플래티넘 실버는 기존 문서 이동 방식을 유지합니다. 경기, 배당, 베팅슬립, 회원 서비스와 입출금은 모두 시연용입니다. 실제 계좌나 비밀번호를 입력하지 마세요.

## 로컬 실행

1. ZIP을 받았다면 먼저 압축을 모두 풉니다. 이 안내문과 같은 위치에 `site`, `preview.py`, `start-wog.cmd`가 있어야 합니다.
2. Python 3이 설치된 Windows에서는 [start-wog.cmd](start-wog.cmd)를 더블클릭합니다. macOS와 Linux에서는 이 폴더에서 `python3 preview.py --open`을 실행합니다. 별도 패키지 설치나 빌드 과정은 없습니다.
3. [1번 홈](http://127.0.0.1:5490/index.html?skin=1)에서 시작합니다. 입력창 밖에서 숫자 키 `1`, `2`, `3`으로 테마를 바꿀 수 있습니다. 선택한 스킨은 브라우저에 저장됩니다.

기본 포트가 사용 중이면 Windows에서 `start-wog.cmd --port 5501`을 실행하거나 `python preview.py --port 5501 --open`을 사용합니다. 서버를 종료하려면 터미널에서 `Ctrl+C`를 누릅니다. 브라우저로 HTML 파일을 직접 열면 화면 전환 모듈과 데이터 요청이 작동하지 않을 수 있습니다.

## 1번 출석부와 로딩 화면 확인

1. [로컬 출석부](http://127.0.0.1:5490/community.html?section=attendance&skin=1) 또는 [공개 출석부](https://wog-skins.kexxadrix.chatgpt.site/community?section=attendance&skin=1)를 엽니다. 모의 로그인은 아이디와 비밀번호에 각각 123을 입력하고 화면에 표시된 보안코드를 입력합니다.
2. 오늘 날짜나 출석 버튼을 누르면 출석 도장이 찍히고 이번 달 출석과 연속 출석 일수가 갱신됩니다. 한국 시간으로 하루 한 번만 가능합니다. 기록은 현재 브라우저의 해당 사이트에 보관됩니다.
3. 국내형 스포츠, 해외형 스포츠, E스포츠와 인플레이를 열 때 중앙 콘텐츠에 전용 로딩 화면이 나옵니다. 홈, 카지노, 슬롯, 게시판, 경기결과와 회원 메뉴는 별도의 연출 대기 없이 표시됩니다. 사이트 내 뒤로가기와 앞으로가기에도 로딩 연출이 없습니다.

## 1번 해외형 스포츠 확인

1. [로컬 해외형 스포츠](http://127.0.0.1:5490/sports-overseas.html?skin=1)에서 경기를 선택합니다. [공개 화면](https://wog-skins.kexxadrix.chatgpt.site/sports-overseas?skin=1)과 같은 구성입니다.
2. 카드형과 목록형에서 배당 패널 맨 위에 경기 정보가 나옵니다. 기존 상세 배당 제목과 검색창은 이 화면에서만 제거했습니다. 경기 카드의 우측 상단 화살표로 팀 로고와 경기 상태를 펼치거나 접을 수 있습니다.
3. 각 탭의 괄호 안 숫자는 해당 경기의 배당 항목 수입니다. 경기와 종목을 바꿔 탭별 목록과 숫자가 함께 바뀌는지 확인합니다.
4. 배당 하나를 선택한 뒤 카드형과 목록형을 전환합니다. 선택한 경기와 배당, 베팅슬립이 유지됩니다. 모바일에서는 경기 상세에서 뒤로 이동해 목록을 전환할 수 있습니다.

## 모바일 화면과 모의 입금 확인

- 스마트폰 세로 화면에서 로그인·회원가입·무기명 회원가입 버튼의 폭이 같은지 확인합니다. 게임존에서 정사각형 카드 두 장과 세 번째 카드의 일부가 보입니다. 좌우로 밀어 다른 게임을 확인하고, 상단의 이벤트·카지노·슬롯 등을 눌러 해당 구역으로 이동합니다.
- 하단 메뉴에서 스포츠를 열고 경기 배당을 하나 선택합니다. 오른쪽 아래에 나타난 베팅슬립 버튼을 누르면 약 0.3초 동안 패널이 펼쳐집니다. 모든 선택을 지우면 버튼이 사라집니다.
- 로그아웃 상태에서 내 정보의 충전·환전·페이백·쪽지·베팅내역을 선택하면 로그인 창이 열립니다. 아래의 모의 계정으로 로그인하면 선택한 메뉴로 이동합니다.
- [충전](http://127.0.0.1:5490/community.html?section=deposit&skin=1)에서 가상화폐입금 → 입금 지갑주소 보기를 선택합니다. QR 코드와 주소 복사 버튼은 같은 모의 문자열을 사용합니다. 복사 권한이 없으면 선택된 주소를 직접 복사할 수 있습니다. **실제 입금이나 송금에 사용할 수 없습니다.**

## 1번 스킨 회원 기능 확인

- 로그인 창에서 아이디와 비밀번호에 각각 123을 입력하고 화면에 표시된 네 자리 보안코드를 입력합니다. 잘못된 값을 넣어도 창 크기와 입력칸 위치가 유지됩니다.
- 로그인 후 같은 탭에서 페이지를 이동하거나 새로고침해 회원 상태를 확인합니다. 로그아웃하면 헤더와 회원 패널이 비회원 표시로 돌아갑니다.
- 일반 또는 무기명 회원가입에서 빈 입력칸을 선택한 뒤 Tab 키를 누르면 예시가 채워집니다. ‘예시 전체 입력’으로 한 번에 채운 뒤 가입 신청을 눌러 각 완료 화면도 확인할 수 있습니다.
- 가입과 이메일 인증은 브라우저 시연입니다. 실제 계정이 생성되거나 이메일이 발송되지 않습니다. 신청한 예시 아이디로는 로그인할 수 없습니다.

## 화면 전환 검수

- [국내형 스포츠](http://127.0.0.1:5490/sports-domestic.html?skin=1)에서 경기를 선택하고 슬립에 금액을 입력합니다. 양쪽 레일을 스크롤한 뒤 상단에서 해외형 스포츠를 엽니다.
- 헤더와 레일이 유지되고 중앙에 로딩 애니메이션이 표시되는지 확인합니다. 해외형에서 경기와 상세 배당을 선택한 뒤 카지노와 슬롯을 거쳐 뒤로 가기를 누릅니다. 이전 경기와 스크롤 위치가 복원되고 슬립에는 마지막 선택이 남아야 합니다.
- 태블릿과 모바일에서는 메뉴나 슬립을 닫았다가 다시 열어 위치를 확인합니다. 숨겨진 메뉴의 영상은 멈추고 메뉴를 다시 열면 이어서 재생됩니다.
- 베팅슬립에 경기를 담은 뒤 모의 로그인과 충전 팝업을 거쳐 뒤로 돌아와 선택한 경기와 배당이 유지되는지 확인합니다.

## 주요 파일

| 경로 | 역할 |
| --- | --- |
| [site/graphite-mobile.js](site/graphite-mobile.js) · [site/graphite-mobile.css](site/graphite-mobile.css) · [site/graphite-tablet.js](site/graphite-tablet.js) | 모바일 홈과 섹션 이동, 하단 메뉴와 베팅슬립 |
| [site/graphite-service.css](site/graphite-service.css) · [모의 QR 코드](site/assets/graphite-deposit-demo.svg) | 회원 서비스 화면과 입금 지갑주소 팝업 |
| [site/graphite-auth.js](site/graphite-auth.js) · [site/graphite-auth.css](site/graphite-auth.css) | 로그인과 가입 창, 예시 입력, 유효성 검사 및 오류 메시지 |
| [site/graphite-spa.js](site/graphite-spa.js) | 1번 스킨의 내부 링크 처리, 중앙 화면 교체, 브라우저 방문 기록과 스크롤 복원 |
| [site/app.js](site/app.js) · [site/graphite.js](site/graphite.js) · [site/graphite.css](site/graphite.css) | 공통 헤더와 레일, 슬립, 페이지 초기화와 로딩 |
| [site/skins.js](site/skins.js) | 스킨 선택 및 해상도별 스타일과 제어 스크립트 로딩 |
| [site/graphite-domestic.js](site/graphite-domestic.js) · [site/skins/clear/board.js](site/skins/clear/board.js) | 국내형·해외형 경기 화면과 상세 배당 |
| [site/skins/clear/sports.css](site/skins/clear/sports.css) · [site/graphite-tablet.css](site/graphite-tablet.css) · [site/graphite-mobile.css](site/graphite-mobile.css) | 경기 정보와 배당 탭의 화면 너비별 배치 |
| [site/graphite-inplay.js](site/graphite-inplay.js) · [site/graphite-esports.js](site/graphite-esports.js) | 인플레이 모의 경기와 E스포츠 데이터 |
| [site/graphite-service.js](site/graphite-service.js) · [site/graphite-bonuses.json](site/graphite-bonuses.json) | 회원 서비스와 충전 보너스 예시 |
| [site/dowon.css](site/dowon.css) · [site/platinum.css](site/platinum.css) | 2번과 3번 전용 스타일 |

정적 서버에서는 [site/](site/)를 웹 루트로 지정하고 각 HTML과 리소스의 상대 경로를 유지합니다. 1번은 처음 방문하는 화면의 HTML에서 중앙 영역을 읽어 재사용하므로 모든 경로를 일괄적으로 홈 HTML에 연결하면 안 됩니다. [source-files.json](source-files.json)은 인계 시점의 사이트 파일 1,110개와 각 파일의 SHA-256 값입니다.

## Git으로 이 폴더만 받기

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/Kexxrix/Site-Skin-edit.git wog-attendance
cd wog-attendance
git sparse-checkout set backup/site-snapshots/20261231-wog-attendance
cd backup/site-snapshots/20261231-wog-attendance
```
