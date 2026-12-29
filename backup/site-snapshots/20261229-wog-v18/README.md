# WOG 공개본 v18

2026년 12월 29일에 배포한 [WOG](https://wog-skins.kexxadrix.chatgpt.site/)의 정적 웹사이트 백업입니다. 3번 스킨의 국내형·해외형 스포츠에서 카드형과 목록형을 선택할 수 있습니다. 화면별 보기 설정은 브라우저에 따로 저장됩니다.

## 이 백업만 받기

Git이 설치된 환경에서 아래 명령을 실행하면 저장소의 다른 프로젝트를 모두 받지 않고 이 폴더를 내려받을 수 있습니다.

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/Kexxrix/Site-Skin-edit.git wog-v18
cd wog-v18
git sparse-checkout set backup/site-snapshots/20261229-wog-v18
cd backup/site-snapshots/20261229-wog-v18
```

## 미리보기

Python 3이 설치된 Windows에서는 [start-wog.cmd](start-wog.cmd)를 더블클릭하세요. 다른 환경에서는 `python3 preview.py --open`으로 실행할 수 있습니다. 기본 포트가 사용 중이면 `python preview.py --port 5501 --open`처럼 포트를 바꾸세요. 종료하려면 서버 창에서 `Ctrl+C`를 누르세요.

- [홈](http://127.0.0.1:5490/)에서 입력창 밖을 클릭하고 숫자 키 `1`, `2`, `3`으로 스킨을 바꿉니다. 아레나에 예약된 `0`은 비활성 상태입니다.
- [3번 국내형 스포츠](http://127.0.0.1:5490/sports-domestic?skin=3)와 [3번 해외형 스포츠](http://127.0.0.1:5490/skins/clear/sports-overseas?skin=3)에서 경기 목록 오른쪽의 보기 버튼을 사용하세요.
- 기준 화면 너비는 1920px입니다. 경기와 배당은 시연용 데이터입니다.

## 복원 범위

[site/](site/)에 공개 배포 파일 1,057개가 있습니다. [source-files.json](source-files.json)은 이 폴더 기준 상대 경로와 파일별 SHA-256 값입니다. [preview.py](preview.py)는 확장자가 없는 공개 경로를 로컬에서 열 수 있게 합니다. 정적 호스팅을 복원할 때는 `site/`를 웹 루트로 지정하고 `/sports-domestic` 같은 요청을 같은 이름의 HTML 파일로 연결하세요. 이전 스킨 주소의 이동 규칙은 [site/_redirects](site/_redirects)에 있습니다.

백업은 배포 시점의 HTML·CSS·JavaScript와 실행 자산을 포함합니다. 개인별 브라우저 데이터, 호스팅 계정 설정, 편집용 원본과 과거 스킨 작업본은 별도입니다. [이전 작업본](../../../demo-sites/wog-graphite-20261208/)은 기존 경로에 있습니다.
