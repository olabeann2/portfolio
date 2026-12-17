# 임다빈 · PM / 서비스 기획 포트폴리오

사용자 불편을 사업 기회로 바꿉니다. 신규 서비스 5개를 출시하고 한국마사회 사업 2건을 수주했습니다.

[웹 포트폴리오](https://olabeann2.github.io/portfolio/) · [포트폴리오 PDF](assets/docs/dabin-lim-portfolio.pdf) · [채용 제안](https://olabeann2.github.io/portfolio/#contact)

[![임다빈 서비스 기획자 포트폴리오](assets/images/home/share.jpg)](https://olabeann2.github.io/portfolio/)

## 대표 프로젝트

각 사례에서 문제를 정의한 과정, 화면과 정책을 연결한 이유, 실제 기획 자료를 확인할 수 있습니다. 브라우저에서 조건을 바꿔 보는 7개 시연과 실제 앱 영상 1개로 구성했습니다.

| 프로젝트 | 확인할 수 있는 기획 판단 | 구현 |
| --- | --- | --- |
| [렛츠런플레이](https://olabeann2.github.io/portfolio/#pony) | 같은 시간에 다른 체험을 예약하면 어떻게 안내할까? 직원은 입장 가능한 티켓을 어떻게 구분할까? | [예약 · 검표 · 관리자 인증](js/demos/pony.js) |
| [잼핏](https://olabeann2.github.io/portfolio/#jamfit) | 동행을 찾을 때 어떤 취향과 활동 조건을 먼저 보여줄까? | [동행 프로필](js/demos/jamfit.js) |
| [모두의 식물](https://olabeann2.github.io/portfolio/#plants) | 사진이 흐릴 때는 사용자에게 무엇을 다시 요청할까? | [사진 상담](js/demos/plants.js) |
| [노하우집](https://olabeann2.github.io/portfolio/#knowhow) | 결제와 환불이 다른 달에 발생하면 정산 내역을 어떻게 보여줄까? | [환불액 조정](js/demos/knowhow.js) |
| [Egrit](https://olabeann2.github.io/portfolio/#egrit) | 출석 직후 어떤 피드백을 보여주고 참여 변화를 어떻게 확인할까? | [실제 앱 영상](assets/videos/attendance-demo.mp4) |
| [나마네페이](https://olabeann2.github.io/portfolio/#namane) | 앱 설치, 가입, 잔액 조건에 따라 결제를 어디로 연결할까? | [결제 분기](js/demos/namane.js) |
| [말마프렌즈](https://olabeann2.github.io/portfolio/#store) | 판매가와 배송비에 따라 최종 결제 금액이 어떻게 바뀔까? | [주문 금액 계산](js/demos/store.js) |
| [릴트립](https://olabeann2.github.io/portfolio/#reeltrip) | 예약 확정 전후에 여행자에게 어떤 행동을 허용할까? | [예약과 채팅](js/demos/reeltrip.js) |

## 로컬 실행

HTML, CSS, JavaScript 모듈 기반의 정적 사이트입니다. 빌드나 패키지 설치 없이 저장소 루트에서 실행할 수 있습니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[로컬 첫 화면](http://127.0.0.1:8000/) 또는 [예약 시연](http://127.0.0.1:8000/#pony-demo)을 엽니다. 모듈과 SVG 아이콘을 불러오려면 로컬 HTTP 서버로 접속하세요.

## 코드를 수정할 때

| 수정할 내용 | 파일과 폴더 |
| --- | --- |
| 소개 문구, 프로젝트별 본문, 공유 미리보기 | [index.html](index.html)의 `head`와 각 `main[data-page]` |
| 공통 색상, 글자, 화면 배치 | [base.css](css/base.css), [portfolio.css](css/portfolio.css), [responsive.css](css/responsive.css) |
| 상단 메뉴, 기획 자료, 시연, 이미지 확대 | [navigation.css](css/navigation.css), [components.css](css/components.css), [demos.css](css/demos.css), [viewer.css](css/viewer.css) |
| 초기화, 목록 미리보기, 뒤로 가기와 초점 복원 | [main.js](js/main.js), [projects.js](js/projects.js), [navigation.js](js/navigation.js) |
| 확대, 축소, 이전·다음 자료 이동 | [viewer.js](js/viewer.js) |
| 시연 상태와 조작, 공통 UI, 프로젝트별 화면 | [demos/index.js](js/demos/index.js), [ui.js](js/demos/ui.js), [프로젝트별 모듈](js/demos/) |
| 프로젝트 화면과 프로필 사진 | [assets/images/](assets/images/) 아래 프로젝트별 폴더 |
| 아이콘, 영상, 문서 | [assets/icons/](assets/icons/), [assets/videos/](assets/videos/), [assets/docs/](assets/docs/) |

예를 들어 입장 가능한 시간의 안내를 수정할 때는 [포니 타기 시연](js/demos/pony.js)과 [상세 본문](index.html)의 `#pony-process`를 함께 확인합니다. 프로젝트 ID는 상세 주소, 시연 함수, 아이콘 이름을 연결합니다.

## 검증과 배포

Node.js 20 이상에서 다음 명령으로 내부 링크, 이미지와 문서 경로, 모듈 문법과 주요 시연 조건을 점검합니다.

```sh
npm test
```

- 작은 화면에서는 시연 탭과 상단 메뉴가 겹치지 않는지 확인합니다.
- 자료를 확대해 본 뒤 뒤로 가기를 누르면 원래 목록과 선택한 필터가 유지되는지 확인합니다.
- GitHub Pages의 `/portfolio/` 경로에서 동작하도록 정적 파일에는 상대 경로를 사용합니다. 저장소 주소를 바꾸면 공유용 이미지와 대표 주소의 절대 URL도 변경합니다.

시연은 브라우저 안에서만 동작합니다. 실제 예약, 결제, OTP 인증을 처리하지 않습니다. 채용 제안 양식은 운영 중인 Supabase에 연결됩니다. 로컬에서 입력을 확인할 때도 실제 연락처로 테스트를 전송하지 마세요.

## 배포와 채용 제안

- 공개 화면은 GitHub Pages에서 제공합니다. 변경 사항을 main에 병합하면 Pages 빌드가 실행됩니다. GitHub Actions의 pages build and deployment 실행 결과에서 성공 여부를 확인합니다.
- [채용 제안](https://olabeann2.github.io/portfolio/#contact)은 브라우저에서 바로 작성합니다. 프로젝트 상세에서 열면 관련 프로젝트가 자동으로 선택되며 전송 전에 뺄 수 있습니다.
- [양식과 전송 처리](js/contact.js)는 공개용 키로 Supabase의 `portfolio_info`와 `portfolio_submit`만 호출합니다. [화면 스타일](css/contact.css)과 [탐색 처리](js/navigation.js)는 따로 관리합니다.
- 관리자 로그인과 제안함은 별도 주소에서 운영합니다. 접수된 데이터와 서버 비밀 키는 저장소에 포함하지 않습니다. 관리자 화면이나 데이터베이스 정책을 바꿀 때는 해당 서비스에 따로 배포합니다.
