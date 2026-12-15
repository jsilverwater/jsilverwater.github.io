# 배포 계획

[GitHub 저장소](https://github.com/jsilverwater/jsilverwater.github.io)에 연결했다. [검증 워크플로](../.github/workflows/verify.yml)에는 배포 명령이 없다. 배포 대상은 명세의 Vercel 무료 .vercel.app 도메인이다. 로컬과 Production을 운영하며 별도 Preview 운영은 요구하지 않는다.

## 배포 전 검증

이 저장소에서 첫 브랜치 feature/deployment-checks가 기본 브랜치가 됐다. GitHub 자체 Pages가 README를 Jekyll로 발행한 이력이 있다. GitHub Pages의 발행 설정을 브랜치 방식에서 워크플로 방식으로 바꿨으며 이 저장소의 Verify blog에는 Pages 배포 단계가 없다. 기존 게시물의 공개 중단은 [Pages 설정](https://github.com/jsilverwater/jsilverwater.github.io/settings/pages)에서 별도 확인한다.

1. 무료 플랜 조건과 로그, 실패 알림 수신 경로, HTTPS, 자동 배포 설정을 확인한다. 공개할 파일과 이력, 작성자 이메일, 비밀 정보 포함 여부를 검토한다.
2. main push를 계기로 잠금 파일 기반 설치, 타입·lint·단위 테스트, 콘텐츠 검사, 정적 빌드, 검색 인덱싱, Linux 브라우저 검증을 수행하는 흐름을 마련한다.
3. 중복 slug, 필수 속성 누락, 파서가 거부한 날짜·YAML, MDX 컴파일 실패 및 필수 검사 실패는 배포를 차단한다. 탐지 가능한 미지원 문법은 경고한다. 파서가 자동 보정하는 날짜는 차단을 보장하지 않는다. [D12](DECISIONS.md)에 따라 날짜 전용 테스트는 중단했다. 누락된 로컬 이미지는 경고 후 진행한다. 미래 날짜 글도 빌드에 포함된다.
4. 검증 전 Vercel이 독립적으로 배포하지 않도록 연동 방식을 검토한다. 실제 공개 전에 모의 실패로 배포 차단, 로그, 알림과 마지막 정상 배포 유지 여부를 확인한다. 복구 대상과 재배포 승인 절차를 기록한다.

사용자 콘텐츠의 정상 main push는 향후 자동 배포 대상이다. AI의 main push와 Production 배포에는 사전 승인이 필요하다. 자동으로 배포되는 push 승인에는 그 결과까지 명시한다.

## 검증 실행과 실패 연습

main, feature/**, fix/** 푸시와 main 대상 PR에서 Ubuntu 24.04가 잠금 파일로 설치한 뒤 검사한다. [Node 설정](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)과 [Chromium 설치](https://playwright.dev/docs/ci)를 사용한다. 각 단계가 성공해야 다음 검사를 진행한다. 마지막에 커밋 ID를 요약으로 남긴다. 성공 요약은 사이트 발행을 뜻하지 않는다.

[실행 기록](https://github.com/jsilverwater/jsilverwater.github.io/actions)에서 Verify blog의 커밋 ID와 실패한 단계를 확인한다. 수동 실행 시 normal은 전체 검증, failed-test는 단위 검사 뒤 의도적 실패, missing-index는 빌드 후 별도 작업 경로에서 색인 누락을 재현한다. 실패 연습은 기본 브랜치에 워크플로가 있어야 하며 의도적으로 실패 기록과 알림이 생긴다. 실제 원격 실패 연습은 별도 조율한다. [GitHub 알림 설정](https://docs.github.com/en/subscriptions-and-notifications/how-tos/managing-github-actions-notifications)에서 Actions 이메일과 실패 알림을 선택하고 직접 시작한 실행으로 수신을 확인한다.

## Vercel 연결 전 확인

[Vercel Hobby](https://vercel.com/docs/plans/hobby)는 개인 비상업 용도를 전제로 하므로 연결 시 용도와 사용 한도를 재확인한다. [GitHub Actions 연동 가이드](https://vercel.com/kb/guide/how-can-i-use-github-actions-with-vercel)의 사전 빌드 배포는 .vercel/output을 사용한다. 현재 검증한 out/을 그대로 해당 형식으로 간주하지 않는다. 추후 발행할 파일과 검증 파일의 일치, 기본 Git 자동 배포와의 중복 방지, 연결 권한과 실제 알림을 검토한 뒤 사용자 승인을 받아 설정한다. 합성 글 네 편도 공개 대상에 포함되므로 발행 전에 유지 여부를 확인한다.
