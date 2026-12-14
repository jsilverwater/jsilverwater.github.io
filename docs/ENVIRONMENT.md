# 로컬 환경 점검

2026-12-14에 프로젝트 루트에서 확인했다. 사용자별 절대 경로와 작성자 연락처는 기록하지 않는다.

| 항목 | 관찰 결과 | 조치 |
| --- | --- | --- |
| OS 및 셸 | Windows 10 빌드 19045, 64비트, Windows PowerShell 5.1 | 시스템 설정 유지 |
| Node.js | v24.15.0, x64 | [Next.js 설치 안내](https://nextjs.org/docs/app/getting-started/installation)의 최소 20.9 충족. 선택 버전의 의존성 호환성은 별도 검증 |
| npm 및 npx | .cmd로 각각 11.12.1 실행 | Restricted 정책에서 npm.ps1은 차단됨. PowerShell에서는 .cmd 명시 |
| Git | 2.54.0.windows.1, 작성자 설정 있음 | 사용자 계정으로 feature/project-docs 초기화. 원격 연결 전 |
| 편집기 및 CLI | code.cmd 발견. gh, vercel, winget은 점검 세션 PATH에서 미발견 | 초기 로컬 작업에 추가 CLI 설치 불필요 |
| 브라우저 테스트 | [Playwright 시스템 요구사항](https://playwright.dev/docs/intro#system-requirements)에서 Windows 데스크톱은 11 이상 | 사용자 결정에 따라 Linux GitHub Actions를 기준으로 하고 Windows 로컬도 시도 |

## 1단계 재점검

설치 시점에 npm.cmd는 11.16.0으로 확인됐다. Python 3.14.4를 미리보기용으로 사용한다. Chromium Headless Shell을 설치하고 Windows에서 브라우저 테스트 2건을 통과했다. [명령과 실행 결과](development/SUMMARY.md#1단계-초기-설정)를 참고한다. Linux CI는 아직 연결하지 않았다.

## 환경 구성 순서

1. 기존 문서를 보존하며 Next.js App Router, React, TypeScript, Tailwind CSS 및 품질 도구 버전 후보와 호환 범위를 검토한다. 주요 의존성 승인 후 프로젝트 로컬에 설치하고 package-lock.json을 추적한다.
2. 개발 서버, 타입 검사, ESLint, Prettier, Vitest, Playwright 및 정적 빌드 스크립트를 정의한다. 새 작업 환경에서 npm.cmd ci로 재현성을 확인한다.
3. Playwright 버전에 맞춰 브라우저를 설치하고 로컬 실행 결과를 기록한다. GitHub 연결 승인 뒤 지원되는 Linux 러너에서 브라우저와 시스템 의존성을 설치하고 동일 테스트를 실행한다. 그전에는 CI 검증을 미완료로 표시한다.
4. 렌더링과 검색 패키지는 관련 검증 단계에 도입한다. OS 변경, 전역 설치, PowerShell 정책 변경은 진행하지 않았다.
