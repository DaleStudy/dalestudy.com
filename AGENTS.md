# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## 프로젝트 개요

달레 스터디 커뮤니티의 공식 웹사이트(dalestudy.com). TanStack Start와 daleui 디자인 시스템으로 만들었으며 Cloudflare Workers에 배포된다. 마케팅 페이지 전체가 빌드 타임에 정적 HTML로 prerender된다(SEO 필수 원칙).

## 주요 명령어

```bash
bun install          # 의존성 설치
bun run dev          # 개발 서버 (vp dev, http://localhost:5173)
bun run build        # 프로덕션 빌드 (tsc -b && vp build, 전체 페이지 prerender 포함)
bun run typecheck    # 타입 검사 (tsc -b, src와 빌드 설정 파일)
bun run test         # 테스트 (vp test, prerender 검사는 build 뒤에 실행)
bunx vp check        # 포맷·린트 검사 (--fix로 자동 수정)
```

툴체인은 [Vite+](https://viteplus.dev)를 사용한다. 생성 파일 `src/routeTree.gen.ts`는 포맷 대상에서 제외되어 있다(.prettierignore).

배포는 main push 시 GitHub Actions(`.github/workflows/deploy.yml`)가 수행하고, PR과 main push의 검증은 `ci.yml`이 맡는다. PR 미리보기는 `preview.yml`이 `cf previews deploy`로 띄운다. Cloudflare 설정은 `cloudflare.config.ts`에 있고, 명령은 `bunx cf`로 실행한다(Node.js로 실행된다). Cloudflare 규칙은 [`cloudflare` 스킬](https://github.com/DaleStudy/skills/tree/main/skills/cloudflare)을 따른다.

## 아키텍처

- **src/routes/**: 파일 기반 라우팅. 한국어가 루트(`/about`), 영어는 `/en` 미러(`/en/about`). 페이지를 추가하면 반드시 두 로케일의 라우트 파일을 모두 만든다
- **src/pages/**: 로케일과 무관한 실제 페이지 컴포넌트. 라우트 파일은 head 메타와 로케일만 주입하는 얇은 래퍼다
- **src/i18n/**: `ko.ts`와 `en.ts`는 `Messages` 타입으로 강제되는 쌍이다. 카피를 수정하면 반드시 두 언어를 함께 수정한다
- **src/seo.ts**: 페이지별 title/description/canonical/hreflang/OG 메타 생성 헬퍼
- **src/links.ts**: 모든 외부 URL의 중앙 관리 지점
- **src/anchors.ts**: 공개된 섹션 앵커 슬러그의 중앙 관리 지점
- **public/**: `robots.txt`, `og.png`
- **seo-files.ts**: 빌드 시 `sitemap.xml`과 `llms.txt`를 생성하는 Vite 플러그인

## 컨벤션

- 패키지 매니저: **Bun** (bun.lock 사용)
- 색상·radius·서체는 daleui 토큰의 CSS 변수만 사용한다. 유일한 로컬 확장은 `site.css`의 teal→violet 그라데이션 변수(`--grad-*`, 라이트/다크 변형)다
- 내비게이션 성격의 CTA는 daleui `Button`(순수 `<button>`) 대신 `LinkButton`(`<a>`)을 쓴다 — 크롤러가 링크를 따라갈 수 있어야 한다
- 내부 링크의 동적 경로 문자열은 `AppLink` 컴포넌트를 통해서만 쓴다
- 섹션 제목은 `<h2>` 대신 `SectionHeading`을 쓰고, 감싸는 `<section>`에 같은 값의 `id`를 준다. 슬러그는 `src/anchors.ts`의 `ANCHORS`에 로케일과 무관한 영어로 적고 양쪽 모두 이 상수를 참조한다. 외부 링크가 의존하므로 한번 공개한 값은 바꾸지 않는다. 링크로 가리킬 목적지가 아닌 제목(예: "디스코드로 오세요" 같은 행동 유도 배너)은 예외다
- 한국어 텍스트는 전역 `word-break: keep-all`을 전제로 작성한다
- PR 전에 `bun run typecheck`, `bunx vp check`, `bun run build`, `bun run test`가 통과해야 한다

## 테스트

이 저장소는 로직이 거의 없고 대부분 마크업과 스타일이다. 그래서 컴포넌트 렌더 테스트 대신, 타입 검사와 빌드는 통과하는데 이 저장소의 원칙이 깨진 경우를 잡아내는 검사만 둔다. 테스트는 `tests/`에 있고 설정은 `vite.config.ts`의 `test` 블록이다.

- **`tests/prerender.test.ts`**: 빌드 산출물(`.cloudflare/output/v1/workers/default/assets`)을 읽는다. 모든 라우트가 두 언어로 prerender됐는지(링크가 없어 crawl에서 빠진 페이지 포함), 페이지마다 `html lang`, title, description, canonical, hreflang이 맞는지, 앵커 링크가 실제로 있는 `id`를 가리키는지 확인한다
- **`tests/i18n.test.ts`**: `ko`와 `en`의 배열 길이와 키가 같고 빈 문구가 없는지 확인한다. `Messages` 타입은 키 존재만 강제한다

하지 않기로 한 것: `sitemap.xml`과 `llms.txt`는 `seo-files.ts`가 prerender 결과에서 자동 생성하므로 따로 검사하지 않는다. 시각적 회귀 테스트는 유지 비용이 커서 두지 않고, 커버리지 목표치도 정하지 않는다.

## Code Review Rules

- 페이지를 추가하거나 옮기면 한국어(`/...`)와 영어(`/en/...`) 라우트가 모두 있어야 한다.
- 카피를 바꾸면 `src/i18n/ko.ts`와 `en.ts`가 함께 바뀌어야 한다.
- `src/anchors.ts`의 `ANCHORS`에서 이미 공개된 값을 바꾸거나 지우면 지적한다. 외부 링크가 깨진다.
- 내비게이션 CTA에 daleui `Button`을 쓰면 `LinkButton`으로, 동적 내부 경로를 `<a>`나 문자열로 직접 쓰면 `AppLink`로 바꾸도록 지적한다.
- 마케팅 페이지 콘텐츠가 클라이언트에서만 렌더링되어 prerender된 HTML에 빠지면 지적한다 (SEO).
- 색상과 radius, 서체는 daleui 토큰의 CSS 변수만 쓴다. 예외는 `site.css`의 `--grad-*`뿐이다.
