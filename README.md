# 수학·컴퓨터과학 개인 학술 블로그

공개할 학술 기록과 일상 글을 직접 선별해 정적 사이트로 발행하고, 만드는 과정을 개발 학습 자료로 남긴다. 블로그 이름과 로고는 미정이다.

현재는 **0단계 문서 준비** 상태다. [통합 명세서 v1.0](BLOG_SPEC_v1.0.md)이 요구사항의 기준이며 이후 승인 내역은 [결정 기록](docs/DECISIONS.md)에 남긴다. 앱, 패키지 설정, 원격 저장소 및 배포 환경은 아직 없다.

## 로컬에서 시작하기

프로젝트 루트의 Windows PowerShell에서 아래 명령으로 도구와 현재 브랜치를 확인한다.

```powershell
node --version
npm.cmd --version
git --version
git status --short --branch
```

이 환경에서는 PowerShell이 npm.ps1 실행을 제한한다. 실행 정책을 바꾸지 않고 npm.cmd와 npx.cmd를 사용한다. [환경 점검](docs/ENVIRONMENT.md)에 확인한 버전과 준비 순서를 기록했다.

1단계 승인 후 실제 스크립트와 잠금 파일을 추가하면서 설치, 개발 서버 실행, 빌드 명령을 이곳에 기록한다. 현재는 실행할 package.json이 없다. 향후 검색은 인덱싱한 out/을 HTTP로 제공해 검증한다.

## 문서 길잡이

- 개발을 시작할 때 [작업 규칙](AGENTS.md), [요구사항](docs/REQUIREMENTS.md), [개발 순서](docs/ROADMAP.md), [테스트 계획](docs/TESTING.md)을 확인한다.
- 화면과 코드 구조는 [디자인](docs/DESIGN.md), [아키텍처](docs/ARCHITECTURE.md)를 참고한다.
- 글을 올리기 전에 [콘텐츠 작성](docs/CONTENT.md)과 [배포 및 실패 처리](docs/DEPLOYMENT.md)를 읽는다. 개인 Vault는 연결하지 않는다.
- 학습은 [구조와 동작 원리](docs/development/OVERVIEW.md), [용어집](docs/development/GLOSSARY.md)에서 시작한다. 진행 상황은 [변경 기록](docs/CHANGELOG.md)에 남긴다.
