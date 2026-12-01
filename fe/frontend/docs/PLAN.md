# 화면 개발 계획

복습 게시판 프론트엔드를 어떤 순서로 만들지 정리한 문서다.

- 규칙: `AGENTS.md`
- API: `docs/API.md`, `docs/openapi.json`
- 기능과 데이터: `docs/features.txt`
- 디자인: `design/montage.tokens.json` → `src/tokens.css`, `design/stitch/`

## 정해 둔 것

| 항목 | 결정 |
|---|---|
| 토큰 이름 | `src/tokens.css` 의 이름을 기준으로 한다. 간격은 `--spacing-*`, 모서리는 `--radius-*`, 색은 `--color-*` |
| 로그인 정보 | 추후 JWT 를 localStorage 에 저장하고 `Authorization: Bearer <토큰>` 으로 보낸다. 그 전까지는 로그인 응답의 회원 정보를 보관한다 |
| 로그인이 필요한 요청 | 작성·수정·삭제, 퀴즈 생성. 조회(목록, 상세, 댓글 목록, 퀴즈 목록), 요약, 채점은 로그인 없이 된다 |
| 페이징 | 화면·URL 은 1부터, `api/` 안에서 0부터로 바꿔 보낸다 (서버에 one-indexed 설정이 없음) |
| 게시글 본문 | 마크다운으로 작성하고 보여 준다. 에디터(`MarkdownEditor`)와 렌더러(`MarkdownView`)는 라이브러리 없이 직접 만들었고, HTML 을 직접 넣지 않고 React 요소로만 그린다 (2026-12-01 변경) |
| 댓글 | 일반 텍스트로 저장하고 보여 준다 |
| 수정·삭제 버튼 | 게시글, 댓글 모두 작성자에게만 보인다 |
| 범위 | API 명세에 있는 기능만 만든다 |

## 순서를 정한 기준

1. **다른 화면이 기대는 것부터** 만든다. 레이아웃, API 클라이언트, 공통 컴포넌트가 먼저다.
2. **로그인을 게시글보다 먼저** 만든다. 글·댓글 작성 요청에 `authorId` 가 필요하다.
3. **읽기 → 쓰기 순서**로 만든다. 목록과 상세가 되어야 작성·수정 결과를 확인할 수 있다.

## 전체 흐름

| 단계 | 내용 | 주소 | Stitch 참고 (배치만) |
|---|---|---|---|
| 0 | 기반 정리 | - | - |
| 1 | 공통 레이아웃·컴포넌트 | 모든 화면 | 모든 화면의 헤더 |
| 2 | 회원가입·로그인 | `/signup`, `/login` | `sign_up`, `login` |
| 3 | 게시글 목록 | `/posts` | `posts_explorer` |
| 4 | 게시글 상세·삭제·요약 | `/posts/:postId` | `ai_post_detail_quiz` |
| 5 | 게시글 작성·수정 | `/posts/new`, `/posts/:postId/edit` | `post_editor` |
| 6 | 댓글 | 상세 화면 안 | `ai_post_detail_quiz` 의 댓글 영역 |
| 7 | 퀴즈 생성·풀이·채점 | 상세 화면 안 | `ai_post_detail_quiz`, `3_review_quiz_detail` |
| 8 | 마무리 점검 | - | - |

---

## 0단계. 기반 정리

### 할 일
- [ ] `src/App.jsx`, `src/App.css`, `src/assets/*` 의 Vite 템플릿 코드 제거
- [ ] `src/index.css` 정리: 템플릿 색(`--text: #6b6375` 등)과 `prefers-color-scheme: dark` 블록 삭제. 기본 글꼴·배경·글자색만 토큰으로 지정
- [ ] Pretendard 글꼴 연결 (`design/DESIGN.stitch.md` 의 `@font-face` 기준)
- [ ] `src/api/client.js` 작성: axios 인스턴스 하나, `baseURL: '/api'`
- [ ] 응답 껍데기 `{ status, message, data }` 에서 `data` 를 꺼내는 처리를 `client.js` 에 한 번만 둔다
- [ ] React Router 설정
- [ ] 백엔드(8080)를 켜고 Vite 프록시로 `GET /api/categories` 가 오는지 확인

### 완료 기준
- `npm run dev` 화면에 템플릿이 남아 있지 않다
- 카테고리 목록 요청이 브라우저 Network 탭에서 200 으로 보인다

---

## 1단계. 공통 레이아웃·컴포넌트

### 만들 파일
```
src/components/
    Layout.jsx        헤더 + <Outlet />
    Header.jsx        게시글 목록, 글쓰기, 로그인/로그아웃
    Button.jsx        primary / secondary / text
    TextField.jsx     input, textarea, 오류 상태
    Pagination.jsx    화면은 1부터 센다
    Loading.jsx
    ErrorMessage.jsx
    EmptyState.jsx
```

### 주의
- 헤더에는 명세에 있는 화면으로 가는 메뉴만 둔다.
- 버튼·입력창 모서리는 `--radius-8` ~ `--radius-14`, 카드는 `--radius-12` (DESIGN.md Shapes 참고).

### 완료 기준
- 빈 페이지 두 개를 라우터에 걸어 헤더가 공통으로 나온다
- 공통 컴포넌트에 색 값이 직접 적혀 있지 않다 (`var(--color-*)` 만 사용)

---

## 2단계. 회원가입·로그인

### API
| 기능 | 요청 |
|---|---|
| 회원가입 | `POST /api/members` — `email`, `nickname`, `password` |
| 로그인 | `POST /api/auth/login` — `email`, `password` |

### 만들 파일
```
src/api/members.js     signUp, login
src/pages/SignUpPage.jsx
src/pages/LoginPage.jsx
src/components/AuthProvider.jsx   로그인한 회원 정보 보관 (React Context)
```

### 로그인 정보 보관
- **지금**: 로그인 응답(`id`, `email`, `nickname`)을 Context 와 localStorage(`auth.member`)에 보관한다. 새로고침해도 로그인이 유지된다. `id` 는 글·댓글 작성 때 `authorId` 로 보낸다.
- **추후 JWT 도입 시**: 토큰을 localStorage 에 저장하고, `client.js` 에서 요청마다 `Authorization: Bearer <토큰>` 헤더로 붙인다.
  보관·삭제를 `AuthProvider` 한 곳에서만 하도록 만들어 두면 이때 바꿀 곳이 적다.
- 로그아웃은 보관한 정보를 지우는 것으로 처리한다.

### 주의
- 회원가입은 서버가 빈 값·이메일 형식을 검사하지 않고, 빈 값이면 500 이 온다. 폼에서 먼저 막는다.
  - `email`: 필수, 이메일 형식
  - `nickname`: 필수, 50자 이하
  - `password`: 필수, UTF-8 72바이트 이하 (한글은 한 글자가 3바이트)
- 실패 응답은 `data.code` 로 구분한다 (API.md 5장).
  - 회원가입 409 `MEMBER_EMAIL_DUPLICATE`: 이메일 입력창 아래에 표시
  - 로그인 401 `LOGIN_FAILED`, 409 `MEMBER_WITHDRAWN`: 폼 위에 표시

### 완료 기준
- 회원가입 → 로그인 → 헤더에 닉네임이 보인다 → 로그아웃까지 동작한다
- 중복 이메일, 틀린 비밀번호일 때 알맞은 메시지가 보인다
- 빈 값으로 회원가입을 눌러도 요청이 나가지 않는다

---

## 3단계. 게시글 목록

### API
| 기능 | 요청 |
|---|---|
| 카테고리 목록 | `GET /api/categories` |
| 게시글 목록 | `GET /api/posts` — `page`, `size`, `sort`, `categoryId` |

### 만들 파일
```
src/api/categories.js
src/api/posts.js        getPosts (page 를 1부터 → 0부터로 바꾸는 곳)
src/pages/PostListPage.jsx
src/components/CategoryFilter.jsx
src/components/PostCard.jsx
```

### 주의
- 카테고리와 페이지 번호는 URL 쿼리에 둔다. 예: `/posts?categoryId=2&page=3`
- `totalPages` 가 응답에 없다. `Math.ceil(totalElements / size)` 로 계산한다.
- 카드에는 목록 응답 필드(`title`, `authorName`, `categoryName`, `createdAt`)만 보여 준다.
- 페이징: URL `?page=1` → 서버 `?page=0`. 변환은 `api/posts.js` 안에서만 한다. 쿼리는 `?page=0&size=10&categoryId=2` 처럼 풀어서 보낸다.
- `page`, `size` 를 빼면 서버는 `page=0, size=20` 으로 응답한다. 프론트는 항상 둘 다 보낸다.
- 시작 전 준비: Swagger(`http://localhost:8080/swagger-ui/index.html`)로 테스트 글을 21개 이상 넣는다. 한 페이지 10개 기준 3페이지가 생겨 페이지 이동을 확인할 수 있다.

### 완료 기준
- 카테고리를 바꾸면 URL 이 바뀌고 목록이 다시 온다
- 새로고침해도 같은 카테고리·페이지가 보인다
- 글이 없을 때 빈 상태가 보인다

---

## 4단계. 게시글 상세·삭제·요약

### API
| 기능 | 요청 |
|---|---|
| 상세 | `GET /api/posts/{postId}` |
| 삭제 | `DELETE /api/posts/{postId}` |
| 요약 | `POST /api/posts/{postId}/summary` |

### 만들 파일
```
src/api/posts.js        getPost, deletePost, summarizePost 추가
src/pages/PostDetailPage.jsx
src/components/PostSummary.jsx
```

### 주의
- 본문은 일반 텍스트로 보여 준다. 줄바꿈은 CSS `white-space: pre-wrap` 으로 살린다. `dangerouslySetInnerHTML` 을 쓰지 않는다.
- 수정·삭제 버튼은 로그인한 회원의 `id` 가 `author.id` 와 같을 때만 보인다.
- 삭제 전에 확인을 받고, 삭제 후 목록으로 이동한다. 확인 문구에 "댓글과 퀴즈도 함께 삭제됩니다" 를 넣는다.
- 삭제 응답은 204 이고 본문이 없다. `client.js` 가 `null` 을 돌려준다.
- 요약은 버튼을 눌렀을 때만 요청한다. 로딩 상태를 꼭 보여 준다. AI 요청이 실패하면 502 가 온다.
- 요약 버튼은 로그인하지 않아도 보여 준다.
- `referenceUrl` 은 null 일 수 있다. 값이 있을 때만 링크 영역을 보여 준다.

### 완료 기준
- 목록에서 글을 누르면 상세가 열린다
- 작성자가 아니면 수정·삭제 버튼이 보이지 않는다
- 없는 `postId` 로 들어가면 오류 화면이 나온다

---

## 5단계. 게시글 작성·수정

### API
| 기능 | 요청 |
|---|---|
| 작성 | `POST /api/posts` — `title`, `content`, `categoryId`, `referenceUrl`, `authorId` |
| 수정 | `PATCH /api/posts/{postId}` — `title`, `content`, `categoryId`, `referenceUrl` |

### 만들 파일
```
src/api/posts.js        createPost, updatePost 추가
src/pages/PostEditorPage.jsx   작성·수정을 한 화면으로 (postId 가 있으면 수정)
```

### 주의
- 본문 입력은 일반 textarea 다. 서식 도구는 넣지 않는다.
- 로그인하지 않았으면 로그인 화면으로 보낸다.
- 수정 화면은 작성자만 들어올 수 있다. 작성자가 아니면 상세로 돌려보낸다.
- 수정 화면은 상세 API 로 기존 값을 채운다.
- 입력 제한을 폼에 표시하고 먼저 막는다 (어기면 400).
  - `title`: 필수, 공백만 불가, 200자 이하
  - `content`: 필수, 공백만 불가, 12000자 이하
  - `categoryId`: 작성 때 필수
  - `referenceUrl`: 선택, 2048자 이하. 빈 문자열은 null 로 저장된다
- 작성 응답은 201 이다.
- 수정 때는 바뀐 필드만 보낸다. 아무 필드도 안 바뀌었으면 요청하지 않는다 (네 필드를 모두 빼면 400).
- 수정으로 `referenceUrl` 을 지울 수 없다. 빈 값으로 보내도 기존 링크가 남으므로, 수정 화면의 링크 입력창 아래에 안내한다.

### 완료 기준
- 작성 → 상세로 이동, 수정 → 바뀐 내용이 상세에 보인다

---

## 6단계. 댓글

상세 화면 아래에 붙는 영역이다.

### API
| 기능 | 요청 |
|---|---|
| 목록 | `GET /api/posts/{postId}/comments` — `page`, `size`, `sort` |
| 작성 | `POST /api/posts/{postId}/comments` — `authorId`, `body` |
| 수정 | `PATCH /api/comments/{commentId}` — 문자열 하나 |
| 삭제 | `DELETE /api/comments/{commentId}` |

### 만들 파일
```
src/api/comments.js
src/components/CommentSection.jsx
src/components/CommentItem.jsx
src/components/CommentForm.jsx
```

### 주의
- 댓글은 일반 텍스트로 입력하고 보여 준다 (`white-space: pre-wrap`).
- 수정·삭제 버튼은 로그인한 회원의 `id` 가 댓글 `author.id` 와 같을 때만 보인다.
- 댓글 페이지 번호는 이 영역의 state 에 둔다.
- `body` 는 필수, 공백만 불가, 1000자 이하다. 작성 응답은 201, 삭제 응답은 204 다.
- **수정 요청은 새 댓글 내용을 따옴표 없는 텍스트 그대로 보낸다.**
  `Content-Type: text/plain` 을 지정한다. `application/json` 으로 보내면 axios 가 문자열을 `JSON.stringify` 해서 따옴표까지 저장된다.

### 완료 기준
- 작성·수정·삭제 뒤 목록이 바로 반영된다
- 작성자가 아니면 수정·삭제 버튼이 보이지 않는다

---

## 7단계. 퀴즈

상세 화면 안의 영역이다.

### API
| 기능 | 요청 |
|---|---|
| 목록 | `GET /api/posts/{postId}/quizzes` |
| 생성 | `POST /api/posts/{postId}/quizzes` — 숫자 하나 (선택) |
| 채점 | `POST /api/quizzes/{quizId}/grade` — 문자열 하나 |

### 만들 파일
```
src/api/quizzes.js
src/components/QuizSection.jsx   퀴즈 목록, 생성 버튼
src/components/QuizItem.jsx      문제, 답안 입력, 채점 결과
```

### 주의
- 목록 응답에 정답(`answer`)이 들어 있다. 채점 전에는 화면에 보여 주지 않는다.
- 생성·채점은 AI 요청이라 시간이 걸린다. 로딩 상태를 보여 주고 버튼을 잠근다. 실패하면 502 가 온다.
- 생성 요청 숫자는 만들 문제 개수다. 1~5, 생략하면 3개. 고르는 값은 1~5 로 제한한다.
  - 요청한 개수보다 적게 올 수 있다.
  - 응답에는 이번에 만든 문제만 온다. 기존 목록 뒤에 붙인다.
- **채점 요청은 사용자 답안을 따옴표 없는 텍스트 그대로 보낸다.** `Content-Type: text/plain` 을 지정한다 (6단계 댓글 수정과 같은 이유).
- 답안은 공백만 불가, 2자 이상 500자 이하다. 폼에서 먼저 막는다.
- 퀴즈 생성 버튼은 로그인한 회원에게만 보인다. 문제 풀이와 채점은 로그인하지 않아도 된다.
- 채점 결과는 `correct`, `feedback`, `answer` 를 보여 준다. `gradeBy`(`EXACT_MATCH` 또는 AI 모델 이름)는 보여 주지 않는다.

### 완료 기준
- 퀴즈 생성 → 답안 입력 → 채점 결과(`correct`, `feedback`, `answer`)가 보인다

---

## 8단계. 마무리 점검

- [ ] `npm run lint`, `npm run build` 통과
- [ ] 모든 화면을 브라우저에서 직접 확인 (빌드 통과 ≠ 화면 정상)
- [ ] `data-theme="dark"` 로 바꿔 깨지는 색이 없는지 확인
- [ ] CSS 에 색 값(`#`, `rgb`), `font-size` 를 직접 적은 곳이 없는지 검색
- [ ] 로딩·오류·빈 상태가 모든 목록과 요청에 있는지 확인
- [ ] 좁은 화면(모바일 폭)에서 가로 스크롤이 생기지 않는지 확인

---

## 백엔드에 확인할 것 (단계별)

| 단계 | 확인할 내용 | API.md |
|---|---|---|
| 7 | 퀴즈 목록 응답에 정답(`answer`)을 포함한 것이 의도인지 | 12-1 |

질문지와 백엔드 답변은 `docs/backend-questions.md` 에 있다.

### 결정된 것

| 내용 | 결정 |
|---|---|
| 토큰 전송 형식 | `Authorization: Bearer <토큰>` |
| 로그인이 필요한 요청 | 작성·수정·삭제, 퀴즈 생성. 조회·요약·채점은 로그인 없이 된다 |
| 페이징 요청 형식 | 화면·URL 은 1부터, 서버는 0부터. `api/` 안에서 변환한다 |
| 개발 순서 | 3 → 4 → 5 유지. 3단계 전에 테스트 글 21개 이상을 넣는다 |
| 가변 글꼴 | 쓰지 않는다. `PretendardVariable` 정의를 index.css 에서 뺐다 |
| JWT | 아직 도입하지 않는다 (강사님 확인). 작성자는 `authorId` 로 보낸다 |
| 백엔드 질문 10~13번 | 답을 기다리지 않고 현재 처리로 진행한다. 정답은 화면에서만 숨기고, 정렬은 최신순 하나, 작성자는 `authorId`, 1글자 정답은 "채점 불가" 안내 |
| 다크 테마 | 헤더의 전환 버튼으로 바꾼다. 선택은 localStorage(`theme`)에 저장하고, `data-theme` 속성만 바꾼다 |
| 글쓰기 버튼 | 헤더의 "새 학습글 작성" 하나만 둔다. 로그인한 회원에게만 보인다 |
| 정리 보류 | Vite 템플릿 잔여물(favicon, icons.svg, README), 개발 DB 테스트 데이터는 그대로 둔다 |
| 에러 응답, 성공 코드, 입력 규칙, 수정·퀴즈 요청 형식 | 백엔드 답변을 각 단계 "주의" 와 API.md 에 반영했다 |
