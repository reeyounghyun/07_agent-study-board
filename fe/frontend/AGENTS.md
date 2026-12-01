# 게시판 프론트엔드 — 에이전트 지침

디자인 시스템에서 뽑은 토큰과 Google Stitch 디자인으로 화면을 만든다.
백엔드는 이미 만들어진 Spring Boot 서버(http://localhost:8080)다.

아래 규칙은 이 프로젝트 안에서만 적용된다.

## 기준 자료

```
- API 명세: docs/openapi.json (원본), docs/API.md (요약)
- 화면 목록·개발 순서: docs/PLAN.md
- 디자인 토큰: design/montage.tokens.json → src/tokens.css
- 디자인 참고: design/stitch/montage/DESIGN.md, design/stitch/ 의 HTML·스크린샷
```

- 엔드포인트, 파라미터, 필드 이름은 docs/openapi.json 에 있는 것만 쓴다. 지어내지 않는다.
- 명세에 없는 기능이 필요하면 구현하지 말고 먼저 알린다.
- 디자인 값이 서로 다르면 montage.tokens.json 이 이긴다.
  우선순위: montage.tokens.json > stitch/montage/DESIGN.md > stitch HTML·스크린샷
- Stitch HTML 은 배치와 구성만 참고한다. Tailwind 클래스나 직접 적힌 값을 옮겨 쓰지 않는다.

## 사용 라이브러리

```
- 앱이 쓰는 라이브러리는 react, react-dom, react-router, axios 만 쓴다.
- UI 라이브러리와 CSS 프레임워크는 도입하지 않는다. (Tailwind 포함)
- TypeScript 문법을 쓰지 않는다.
```

전역 상태 라이브러리는 쓰지 않는다. fetch 는 브라우저 기능이라 이 목록과 무관하다.

## 폴더 구조

```
src/
    api/         서버 요청. 컴포넌트는 이 파일만 부른다
    components/  주소에 직접 대응하지 않는 화면 조각. 기능별 하위 폴더로 나눈다
        common/    여러 기능에서 같이 쓰는 기본 부품 (Button, TextField, Pagination 등)
        layout/    모든 화면의 틀 (Layout, Header, 테마)
        auth/      로그인·회원가입
        post/      게시글
        markdown/  마크다운 에디터·렌더러
        comment/   댓글
        quiz/      퀴즈
    pages/       주소 하나에 대응하는 화면

- 주소에 직접 대응하면 pages, 아니면 components 에 둔다.
- components 안에서는 기능 폴더에 둔다. 두 기능 이상에서 쓰는 범용 부품만 common 에 둔다.
- 컴포넌트의 .module.css 는 같은 폴더의 styles/ 에 둔다. 예: components/common/styles/Button.module.css
  페이지 CSS 는 pages/styles/ 에 둔다. import 는 항상 './styles/이름.module.css' 모양이 된다.
- 그 기능만 쓰는 도우미 .js 는 컴포넌트와 같은 폴더에 둔다.
- 전역 CSS(src/tokens.css, src/index.css)는 src 에 그대로 둔다.
- axios 인스턴스는 src/api/client.js 하나만 만들고 모든 api 파일이 이것을 쓴다.
```

## 데이터 요청

```
- 서버 요청은 api/ 폴더의 .js 파일에만 둔다.
- 컴포넌트(.jsx)에서 axios 나 fetch 를 직접 부르지 않는다.
- axios 인스턴스의 baseURL 은 '/api' 다. 개발 중에는 Vite 프록시가 8080 으로 넘긴다.
- 목록의 page 는 백엔드에서 0부터 센다. 화면과 URL 은 1부터 센다.
  변환은 api/ 안에서만 한다.
```

## 무엇으로 요청하나

```
- 한 번에 받고 끝나는 요청(JSON 한 덩어리)은 axios 를 쓴다.
- 응답을 조금씩 받아 화면에 흘려야 하는 요청은 fetch 를 쓴다.
  예: LLM 이 토큰을 하나씩 내려주는 응답, 서버가 진행률을 흘려주는 응답
```

## 상태

```
- 화면 하나에서만 쓰는 값은 useState 에 둔다.
- 검색어, 카테고리, 페이지 번호는 state 가 아니라 URL 쿼리스트링에 둔다.
- 서버에서 받아 온 목록은 받은 화면이 갖는다.
```

## 스타일 규칙

```
- 스타일은 CSS Module 로 쓴다.
- 색은 반드시 var(--토큰) 으로 쓴다. 색 값을 직접 적지 않는다.
- font-size 를 직접 쓰지 않는다. 타입 스타일 클래스를 쓴다.
- 간격은 --spacing-* 스케일 안에서만 고른다.
- 토큰 목록은 design/montage.tokens.json 을 참조한다.
```

- 하드코딩한 #fff 하나가 다크 테마를 깬다. 다크 테마 분기 코드는 한 줄도 쓰지 않는다.
- src/tokens.css 는 npm run tokens 가 만드는 생성물이다. 직접 편집하지 않는다.

## 확인

```bash
npm run lint
npm run build
```

빌드가 통과했다고 화면이 나오는 것은 아니다. 반드시 브라우저에서 직접 확인한다.

## 미리 막아 둘 것

- 모듈에 캐시해 둔 요청에는 signal 을 붙이지 않는다. 실패는 캐시하지 않는다.
- Promise.allSettled 는 실패를 조용히 버린다. 개수가 안 맞으면 여기부터 본다.
- 목록 응답의 페이징 모양(content, page.totalPages 등)은 docs/API.md 에서 확인한다. 추측하지 않는다.