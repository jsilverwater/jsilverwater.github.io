# GitHub Pages 배포

[블로그](https://jsilverwater.github.io/)는 사용자 계정의 루트 주소를 사용한다. [Pages 설정](https://github.com/jsilverwater/jsilverwater.github.io/settings/pages)의 Source는 GitHub Actions다. 저장소 루트를 브랜치 방식으로 발행하면 README가 Jekyll로 변환될 수 있다. [GitHub Pages 제한](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)에 따르면 공개 저장소는 GitHub Free로 사용할 수 있고 발행 사이트의 크기 제한은 1GB다.

## 배포 전 검증

1. [워크플로](../.github/workflows/verify.yml)의 verify 작업이 의존성 설치, 타입·린트·형식·단위 검사, 합성 글과 렌더링 실험, 재빌드 검사를 실행한다.
2. 마지막으로 `npm run verify:site`가 content/posts로 다시 빌드한다. 검색 파일과 목록, 상세 페이지가 입력과 일치해야 한다. 합성 검사 결과물은 배포에 사용하지 않는다. 미래 날짜 글도 포함되고 누락된 로컬 이미지는 경고 처리된다.
3. main 푸시에서만 검증한 out/을 업로드한다. deploy는 verify가 성공했을 때만 github-pages 환경에서 [공식 배포 액션](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)을 실행한다. 배포 단계에만 Pages 쓰기와 ID 토큰 발급 권한을 준다. 기능 브랜치, PR, 수동 실행은 배포하지 않는다.
4. 배포 후 홈 제목과 최신 글, /posts/, /categories/, /search-index.json 및 상세 URL 새로고침을 확인한다. 공개 경로에 README나 소스 코드가 포함되지 않도록 업로드 경로는 out/으로 유지한다. 공개 저장소에서 원문과 이력은 계속 열람할 수 있다.

[D27](DECISIONS.md)은 최초 공개 승인이다. 사용자가 직접 main에 푸시하면 자동 배포되며 이후 AI가 main을 변경하거나 Production에 배포하려면 다시 승인받는다.

## 검증 실행과 실패 연습

main, feature/**, fix/** 푸시와 main 대상 PR에서 Ubuntu 24.04가 잠금 파일로 설치한 뒤 검사한다. [Node 설정](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)과 [Chromium 설치](https://playwright.dev/docs/ci)를 사용한다. 각 단계가 성공해야 다음 검사를 진행한다. 마지막에 커밋 ID를 요약으로 남긴다. 성공 요약은 사이트 발행을 뜻하지 않는다.

[실행 기록](https://github.com/jsilverwater/jsilverwater.github.io/actions)에서 Verify blog의 커밋 ID와 실패한 단계를 확인한다. 수동 실행 시 normal은 전체 검증, failed-test는 단위 검사 뒤 의도적 실패, missing-index는 빌드 후 별도 작업 경로에서 색인 누락을 재현한다. 실패 연습은 기본 브랜치에 워크플로가 있어야 하며 의도적으로 실패 기록과 알림이 생긴다. 실제 원격 실패 연습은 별도 조율한다. [GitHub 알림 설정](https://docs.github.com/en/subscriptions-and-notifications/how-tos/managing-github-actions-notifications)에서 Actions 이메일과 실패 알림을 선택하고 직접 시작한 실행으로 수신을 확인한다.

## 복구

verify가 실패하면 deploy가 실행되지 않는다. 실행 기록에서 첫 실패 단계의 오류와 커밋을 확인한다. 직전 정상 버전이 여전히 공개되는지도 확인한다. 이미 공개된 변경에 문제가 있다면 정상 버전과의 차이를 검토해 수정 또는 되돌리기 커밋을 준비하고, 승인된 main 푸시에서 전체 검증을 다시 거친다. 강제 푸시로 이력을 대체하지 않는다.
