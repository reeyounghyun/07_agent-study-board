# 백엔드 확인 요청

프론트엔드 개발 중 `openapi.json` 명세만으로는 알 수 없는 부분입니다.
각 질문 아래 **답변** 칸에 적어 주세요.

> 1~9번 답변은 백엔드 소스(`study-board`)를 읽고 채웠습니다. (2026-12-01)
> 근거 경로의 `be/` 는 `study-board/src/main/java/com/bear/studyboard/` 입니다.
> 10번은 코드로 답할 수 없어 질문으로 남겼습니다.

---

## 공통 응답

### 1. 실패 응답의 모양

요청이 실패할 때 HTTP 상태 코드는 무엇인가요?
실패 응답도 성공 때와 같은 `{ status, message, data }` 모양인가요?

- 예: 중복 이메일로 회원가입, 틀린 비밀번호로 로그인, 없는 `postId` 조회

> 답변: 성공 때와 같은 `{ status, message, data }` 모양입니다.
> `message` 는 오류 종류별 고정 문구이고, `data` 는 `{ code, detail }` 입니다.
> `code` 는 오류 이름(예: `MEMBER_EMAIL_DUPLICATE`), `detail` 은 상세 문구이며 null 일 수 있습니다.
>
> | 상황 | HTTP 상태 | `data.code` |
> |---|---|---|
> | 중복 이메일로 회원가입 | 409 | `MEMBER_EMAIL_DUPLICATE` |
> | 틀린 이메일·비밀번호로 로그인 | 401 | `LOGIN_FAILED` |
> | 탈퇴한 회원으로 로그인 | 409 | `MEMBER_WITHDRAWN` |
> | 없는 게시글·댓글·카테고리·회원·문제 | 404 | `POST_NOT_FOUND` 등 |
> | 입력값 오류 | 400 | `INVALID_INPUT` |
> | AI 요청 실패, AI 응답 이상 | 502 | `AI_REQUEST_FAILED`, `AI_RESPONSE_INVALID` |
> | 그 밖의 모든 예외 | 500 | `INTERNAL_ERROR` |
>
> 주의: 모든 예외를 한 곳에서 처리하기 때문에, JSON 형식이 깨진 요청도 400 이 아니라 500 으로 옵니다.
>
> 근거: `be/common/error/ApiExceptionHandler.java:14-37`, `be/common/error/ErrorCode.java:9-22`, `be/common/error/ErrorResponseDTO.java:13-19`

### 2. `status` 필드의 값

응답의 `status` 는 HTTP 상태 코드와 같은 값인가요? (예: 성공이면 `200`)

> 답변: 네, HTTP 상태 코드와 같은 값입니다.
> 단, 성공 코드가 명세(모두 200)와 다릅니다.
>
> | 요청 | HTTP 상태 |
> |---|---|
> | 조회, 수정, 로그인, 채점, 요약 | 200 |
> | 게시글 작성, 댓글 작성, 퀴즈 생성 | 201 |
> | 게시글 삭제, 댓글 삭제 | 204 (본문 없음, 7번 참고) |
>
> 근거: `be/common/dto/ApiResponse.java:22-23`, `be/post/controller/StudyPostController.java:52`, `be/comment/controller/CommentController.java:37`, `be/quiz/controller/QuizController.java:34`

### 3. `null` 이 올 수 있는 필드

명세에 nullable 표시가 없습니다. 응답 필드 중 `null` 이 올 수 있는 것을 알려 주세요.

- 예상: `referenceUrl`, `withdrawnAt`, `updatedAt`

> 답변: `referenceUrl` 과 `withdrawnAt` 은 null 일 수 있습니다.
> `updatedAt` 은 만들 때 `createdAt` 과 같은 값이 들어가므로 null 이 아닙니다.
> 오류 응답의 `data.detail` 도 null 일 수 있습니다.
>
> 근거: `be/post/entity/StudyPost.java:36,42,53`, `be/comment/entity/Comment.java:36,44`, `be/member/entity/Member.java:33`

---

## 입력

### 4. 필수 입력과 검증 규칙

요청 필드에 필수 표시가 없습니다. 필수 필드와 검증 규칙을 알려 주세요.

- 예: 이메일 형식, 비밀번호 길이, 닉네임 길이, 제목 길이, `referenceUrl` 형식

> 답변:
>
> | 대상 | 규칙 | 어기면 |
> |---|---|---|
> | 게시글 `title` | 필수, 공백만 불가, 200자 이하 | 400 |
> | 게시글 `content` | 필수, 공백만 불가, 12000자 이하 | 400 |
> | 게시글 `authorId`, `categoryId` | 작성 때 필수 | 400 |
> | 게시글 `referenceUrl` | 선택, 2048자 이하, 형식 검사 없음, 빈 문자열은 null 로 저장 | 400 |
> | 댓글 `body` | 필수, 공백만 불가, 1000자 이하 | 400 |
> | 댓글 `authorId` | 필수 | 400 |
> | 채점 답안 | 공백만 불가, 2자 이상 500자 이하 | 400 |
> | 회원가입 `password` | UTF-8 기준 72바이트 이하 | 400 |
> | 회원가입 `email`, `nickname` | 검사 없음. 비어 있으면 DB 오류, 닉네임은 DB 에서 50자 제한 | 500 |
>
> 주의: 회원가입에는 이메일 형식, 빈 값 검사가 없습니다. 빈 값은 400 이 아니라 500 으로 오므로 프론트 폼에서 미리 막아야 합니다.
>
> 근거: `be/post/service/StudyPostService.java:56,119-141`, `be/comment/service/CommentService.java:34,78-83`, `be/quiz/service/QuizAIService.java:145-150`, `be/member/service/MemberService.java:25-53`, `be/member/entity/Member.java:20-28`

---

## 수정 요청

### 5. 게시글 수정 — `PATCH /api/posts/{postId}`

바뀐 필드만 보내도 되나요? 보내지 않은 필드는 기존 값이 유지되나요?

> 답변: 네, 바뀐 필드만 보내면 됩니다. 보내지 않은(null) 필드는 기존 값이 유지됩니다.
> 네 필드(`title`, `content`, `categoryId`, `referenceUrl`)를 모두 빼면 400 입니다.
> 보낸 필드는 4번 규칙대로 검사합니다.
>
> 주의: `referenceUrl` 에 빈 문자열을 보내도 링크가 지워지지 않고 기존 값이 남습니다. 수정으로 링크를 지울 방법은 없습니다.
>
> 근거: `be/post/service/StudyPostService.java:73-93`, `be/post/entity/StudyPost.java:56-71`

### 6. 댓글 수정 — `PATCH /api/comments/{commentId}`

요청 본문이 객체가 아니라 문자열 하나로 정의되어 있습니다.

- 이 문자열은 새 댓글 내용(`body`)인가요?
- `"수정된 내용"` 처럼 JSON 문자열로 보내면 되나요?

> 답변: 새 댓글 내용이 맞습니다. 4번의 댓글 규칙(1000자 이하)을 따릅니다.
> 서버는 요청 본문 전체를 그대로 문자열로 받습니다(`@RequestBody String`).
> 따라서 `"수정된 내용"` 처럼 JSON 문자열로 보내면 **따옴표까지 저장됩니다.**
> 따옴표 없이 텍스트 그대로(`수정된 내용`) 보내야 합니다.
>
> 근거: `be/comment/controller/CommentController.java:59-70`, `be/comment/service/CommentService.java:62-66`

---

## 삭제 요청

### 7. 삭제 응답 — `DELETE /api/posts/{postId}`, `DELETE /api/comments/{commentId}`

명세에는 `200` 만 있고 응답 본문 정의가 없습니다.
성공하면 응답 본문이 비어 있나요, 아니면 `{ status, message, data: null }` 이 오나요?

> 답변: 204 No Content 이고 응답 본문이 비어 있습니다.
> 게시글을 삭제하면 그 글의 댓글과 문제도 함께 삭제됩니다.
>
> 근거: `be/post/controller/StudyPostController.java:66-70`, `be/comment/controller/CommentController.java:72-78`, `be/post/service/StudyPostService.java:96-101`

---

## 퀴즈

### 8. 퀴즈 생성 — `POST /api/posts/{postId}/quizzes`

요청 본문이 숫자 하나(선택)로 정의되어 있습니다.

- 이 숫자는 만들 문제 개수인가요?
- 생략하면 몇 개가 만들어지나요? 최댓값이 있나요?

> 답변: 만들 문제 개수입니다.
> 생략하면 3개, 범위는 1~5개입니다. 범위를 벗어나면 400 입니다.
> AI 가 만든 문제 중 형식이 맞지 않는 것(질문 500자 초과, 답 200자 초과, 빈 값)은 버리므로 요청한 개수보다 적게 올 수 있습니다.
> 쓸 수 있는 문제가 하나도 없으면 502 입니다.
> 새로 만든 문제는 기존 문제에 추가되고, 응답에는 이번에 만든 문제만 옵니다.
>
> 근거: `be/quiz/controller/QuizController.java:25-38`, `be/quiz/service/QuizAIService.java:20-21,44-67,90-140`, `be/quiz/service/QuizService.java:27-43`

### 9. 퀴즈 채점 — `POST /api/quizzes/{quizId}/grade`

요청 본문이 문자열 하나로 정의되어 있습니다.

- 이 문자열은 사용자 답안인가요?
- 응답의 `gradeBy` 에는 어떤 값이 오나요?

> 답변: 사용자 답안입니다. 6번과 같이 요청 본문 전체를 그대로 받으므로 따옴표 없는 텍스트로 보내야 합니다.
>
> | 경우 | `correct` | `feedback` | `answer` | `gradeBy` |
> |---|---|---|---|---|
> | 답안이 정답과 글자까지 같음 | `true` | `"정답과 일치합니다"` | 보낸 답안 | `"EXACT_MATCH"` |
> | 그 밖 (AI 채점) | AI 판단 | AI 피드백 | 정답 | 채점에 쓴 AI 모델 이름 (서버 설정값) |
>
> 근거: `be/quiz/controller/QuizController.java:51-61`, `be/quiz/service/QuizAIService.java:142-181`, `be/quiz/service/QuizAiClient.java:22,33-35`

### 10. 퀴즈 목록의 정답 — `GET /api/posts/{postId}/quizzes`

목록 응답에 정답(`answer`)이 포함되어 있습니다.
화면에서는 채점 전까지 숨기지만, 브라우저 개발자 도구에서는 보입니다. 의도된 것인가요?

> 프론트 의견: ① 의도대로 유지. 자기 글로 혼자 복습하는 게시판이라 점수나 순위가 없어서, 개발자 도구로 정답을 봐도 손해 보는 사람이 없습니다. 프론트의 "정답 보기" 기능도 이 정답을 씁니다.

> 답변:

---

## 추가 질문 (2026-12-01)

> 아래 11~13번은 백엔드 코드로 사실은 확인했고, 결정만 남은 질문입니다.
> 10~13번은 지금 개발을 막지 않습니다. 프론트는 답을 기다리지 않고 현재 처리로 진행합니다. 일정에 가장 영향이 큰 질문은 12번(JWT)입니다.

### 11. 정렬 지원 계획 — `GET /api/posts`, `GET /api/posts/{postId}/comments`

서버가 받은 `sort` 를 버리고 정렬을 고정합니다.

- 게시글: `createdAt`, `id` 내림차순(최신순) (`StudyPostService.java:40-44`)
- 댓글: 오래된 순 (`CommentService.java:51-55`)

앞으로 정렬 선택을 지원할 계획인가요? 지원한다면 `sort` 형식(예: `sort=createdAt,desc`)을 알려 주세요.
지금 프론트는 `sort` 를 보내지 않고, 화면은 최신순 하나로 만들었습니다.

> 프론트 의견: ① 지원 안 함. 명세에 정렬 기준이 없고 게시판은 최신순 하나면 충분합니다. 나중에 지원하게 되면 프론트는 선택 메뉴만 추가하면 됩니다.

> 답변:

### 12. JWT 도입

지금 백엔드에는 JWT 나 인증 코드가 없고, 작성자는 요청 본문의 `authorId` 로만 정합니다.
프론트는 토큰을 localStorage 에 저장하고 `Authorization: Bearer <토큰>` 으로 보내기로 정했습니다.

- 도입 시기는 언제인가요?
- 로그인 응답의 어느 필드로 토큰이 오나요? (예: `data.accessToken`)
- 도입 뒤에도 글·댓글 작성 때 `authorId` 를 보내나요, 서버가 토큰에서 작성자를 꺼내나요?

> 프론트 의견: 도입 시기만 먼저 알려 주세요. 그때 토큰 필드 이름과 `authorId` 유지 여부도 함께 알려 주세요. 프론트는 `AuthProvider.jsx`, `client.js` 두 파일만 바꾸면 됩니다.

> 답변: 아직 도입하지 않는다 (강사님 확인, 2026-12-01). 지금처럼 `authorId` 로 작성자를 보낸다.

### 13. 정답이 1글자인 퀴즈를 채점할 수 없음 — `POST /api/quizzes/{quizId}/grade`

퀴즈를 만들 때 정답은 1~200자로 받는데 (`QuizAIService.java:112`), 채점은 답안이 2자 이상이어야 합니다 (`QuizAIService.java:148`).
길이 검사가 정답 비교보다 먼저라서, 정답이 `0` 처럼 1글자이면 정답을 똑같이 입력해도 400 이 납니다.

어느 쪽을 고칠지 정해 주세요.

1. 퀴즈를 만들 때 정답이 2자 미만인 문제를 버린다 (지금 빈 값을 버리는 것처럼). 프론트 변경 없음. 단, 이미 저장된 1글자 정답 문제는 남으므로 프론트의 "채점 불가" 안내는 계속 둡니다.
2. 채점 답안의 최소 길이를 1자로 바꾼다. 프론트는 답안 최소 길이를 1로 바꾼다.

지금 프론트는 정답이 1글자인 문제에 입력창 대신 "채점 불가" 안내와 "정답 보기" 버튼을 보여 줍니다.

**10번과 엮여 있습니다.** 10번에서 목록의 정답을 빼기로 하면, 13번은 1번(생성 쪽 수정)으로 해 주셔야 합니다. 프론트가 정답 길이를 알 수 없어서 "채점 불가" 안내를 할 수 없습니다.

> 프론트 의견: ① 생성 쪽에서 정답 2자 미만 문제를 버려 주세요. 조건 하나만 바꾸면 되고, 10번 답과 상관없이 동작합니다. 정답이 `0` 처럼 1글자인 문제는 복습 문제로도 좋지 않습니다.

> 답변:
