# 복습 게시판 REST API 정리

`docs/openapi.json` 을 기준으로 정리한 문서다. 명세에 없는 내용은 쓰지 않았고, 명세만으로 알 수 없는 것은 **확인 필요** 로 표시했다.

명세와 실제 서버 동작이 다르거나 명세에 없던 내용은 백엔드 답변(`docs/backend-questions.md`)으로 채우고 **실제 동작** 으로 표시했다.

## 1. 개요

| 항목 | 값 |
|---|---|
| 명세 버전 | OpenAPI 3.1.0 |
| 제목 | 복습 게시판 RESTAPI 서버 (v1.0.0) |
| 서버 | `http://localhost:8080` |
| 요청 Content-Type | `application/json` (요청 본문이 있는 엔드포인트 전부) |
| 응답 Content-Type | `*/*` |

명세에는 모든 엔드포인트의 응답이 `200 OK` 하나만 적혀 있다.

**실제 동작**: 성공 코드는 요청마다 다르다.

| 요청 | HTTP 상태 |
|---|---|
| 조회, 수정, 로그인, 채점, 요약 | 200 |
| 게시글 작성, 댓글 작성, 퀴즈 생성 | 201 |
| 게시글 삭제, 댓글 삭제 | 204 (본문 없음) |
| 회원가입 | 201 (로그인은 200) |

### 엔드포인트 한눈에 보기

| 도메인 | 메서드 | 경로 | 페이징 | 인증 |
|---|---|---|---|---|
| 인증 | POST | `/api/auth/login` | - | 확인 필요 |
| 회원 | POST | `/api/members` | - | 확인 필요 |
| 카테고리 | GET | `/api/categories` | - | 확인 필요 |
| 게시글 | GET | `/api/posts` | O | 확인 필요 |
| 게시글 | POST | `/api/posts` | - | 확인 필요 |
| 게시글 | GET | `/api/posts/{postId}` | - | 확인 필요 |
| 게시글 | PATCH | `/api/posts/{postId}` | - | 확인 필요 |
| 게시글 | DELETE | `/api/posts/{postId}` | - | 확인 필요 |
| 게시글 요약 | POST | `/api/posts/{postId}/summary` | - | 확인 필요 |
| 댓글 | GET | `/api/posts/{postId}/comments` | O | 확인 필요 |
| 댓글 | POST | `/api/posts/{postId}/comments` | - | 확인 필요 |
| 댓글 | PATCH | `/api/comments/{commentId}` | - | 확인 필요 |
| 댓글 | DELETE | `/api/comments/{commentId}` | - | 확인 필요 |
| 퀴즈 | GET | `/api/posts/{postId}/quizzes` | - | 확인 필요 |
| 퀴즈 | POST | `/api/posts/{postId}/quizzes` | - | 확인 필요 |
| 퀴즈 | POST | `/api/quizzes/{quizId}/grade` | - | 확인 필요 |

## 2. 공통 응답 형식

본문이 있는 응답은 모두 아래 껍데기로 감싸져 있다.

| 필드 | 타입 | 설명 |
|---|---|---|
| `status` | integer (int32) | 명세에 설명 없음 |
| `message` | string | 명세에 설명 없음 |
| `data` | 엔드포인트마다 다름 | 실제 데이터 |

- **실제 동작**: `status` 는 HTTP 상태 코드와 같은 값이다.

## 3. 인증

명세에는 인증 관련 정의가 **하나도 없다.**

| 항목 | 명세 |
|---|---|
| `components.securitySchemes` | 없음 |
| 전역 `security` | 없음 |
| 엔드포인트별 `security` | 없음 |
| 로그인 응답의 토큰 필드 | 없음 (회원 정보만 돌려준다) |

- 인증이 필요한 엔드포인트가 어느 것인지 명세로는 알 수 없다. 그래서 모든 엔드포인트의 인증 칸을 **확인 필요** 로 적었다.
- **실제 동작**: 지금 백엔드에는 JWT 나 인증 코드가 없다. 작성자는 요청 본문의 `authorId` 로만 정한다.
- **결정** (강사님 확인, 2026-12-01): JWT 는 아직 도입하지 않는다. 지금처럼 `authorId` 로 작성자를 보낸다.
- **결정**: 나중에 JWT 를 도입하면 `Authorization: Bearer <토큰>` 으로 보낸다. 로그인 응답에서 토큰이 오는 필드 이름은 **확인 필요**.
- **결정**: 로그인이 필요한 요청은 작성·수정·삭제와 퀴즈 생성이다. 조회, 요약, 채점은 로그인 없이 된다.
- 글과 댓글 작성 요청에는 작성자를 `authorId` 로 본문에 담아 보낸다. 이것은 명세에 적혀 있다.

## 4. 목록 응답 페이징

페이징하는 엔드포인트는 두 개다.

- `GET /api/posts`
- `GET /api/posts/{postId}/comments`

`GET /api/categories`, `GET /api/posts/{postId}/quizzes` 는 페이징 없이 배열을 그대로 돌려준다.

### 요청: `pageable` 쿼리 파라미터

명세에는 `pageable` 이라는 **하나의 쿼리 파라미터**(필수)로 적혀 있고, 타입은 아래 객체(`Pageable`)다.

| 필드 | 타입 | 제약 |
|---|---|---|
| `page` | integer (int32) | 최솟값 0 |
| `size` | integer (int32) | 최솟값 1 |
| `sort` | string[] | 없음 |

- **결정**: 서버는 0 이 첫 페이지다 (one-indexed 설정 없음). 화면·URL 은 1부터 세고, `api/` 안에서 1을 빼서 보낸다.
- **실제 동작**: `?page=0&size=10` 처럼 풀어서 보낸다.
- **실제 동작**: `page`, `size` 를 빼면 `page=0, size=20` 으로 응답한다.
- **실제 동작** (게시글 24개로 확인): `page=0` 이 첫 페이지다. 범위를 넘는 페이지는 빈 `items` 로 200 이 온다.
- **실제 동작**: `sort` 는 무시된다. `sort=id,asc` 를 보내도 항상 최신 글(id 큰 순)부터 온다. 프론트는 `sort` 를 보내지 않는다.
- **실제 동작** (백엔드 코드 확인): 서버가 받은 `sort` 를 버리고 `createdAt`, `id` 내림차순(최신순)으로 다시 정한다.

### 응답: `data` 의 모양

| 필드 | 타입 | 설명 |
|---|---|---|
| `data.items` | 배열 | 현재 페이지 항목 |
| `data.page` | integer (int32) | 현재 페이지 번호. 0 부터 센다 |
| `data.size` | integer (int32) | 페이지 크기 |
| `data.totalElements` | integer (int64) | 전체 항목 수 |

- **`totalPages` 는 응답에 없다.** 필요하면 `totalElements` 와 `size` 로 계산해야 한다.
- 마지막 페이지 여부를 알려 주는 필드(`last`, `hasNext` 등)도 없다.

| 엔드포인트 | `data.items` 항목 타입 |
|---|---|
| `GET /api/posts` | `PostListItemResponseDTO` |
| `GET /api/posts/{postId}/comments` | `CommentResponseDTO` |

## 5. 에러 응답

명세에는 에러 응답이 **정의되어 있지 않다.**

**실제 동작**: 실패해도 `{ status, message, data }` 껍데기로 온다.

| 필드 | 내용 |
|---|---|
| `status` | HTTP 상태 코드 |
| `message` | 오류 종류별 고정 문구 |
| `data.code` | 오류 이름 (예: `MEMBER_EMAIL_DUPLICATE`) |
| `data.detail` | 상세 문구. null 일 수 있다 |

| 상황 | HTTP 상태 | `data.code` |
|---|---|---|
| 중복 이메일로 회원가입 | 409 | `MEMBER_EMAIL_DUPLICATE` |
| 틀린 이메일·비밀번호로 로그인 | 401 | `LOGIN_FAILED` |
| 탈퇴한 회원으로 로그인 | 409 | `MEMBER_WITHDRAWN` |
| 없는 게시글·댓글·카테고리·회원·문제 | 404 | `POST_NOT_FOUND` 등 |
| 입력값 오류 | 400 | `INVALID_INPUT` |
| AI 요청 실패, AI 응답 이상 | 502 | `AI_REQUEST_FAILED`, `AI_RESPONSE_INVALID` |
| 그 밖의 모든 예외 | 500 | `INTERNAL_ERROR` |

- JSON 형식이 깨진 요청도 400 이 아니라 500 으로 온다.

### 입력 규칙 (실제 동작)

명세에는 필수 여부와 길이 제한이 없다. 서버는 아래 규칙으로 검사한다.

| 대상 | 규칙 | 어기면 |
|---|---|---|
| 게시글 `title` | 필수, 공백만 불가, 200자 이하 | 400 |
| 게시글 `content` | 필수, 공백만 불가, 12000자 이하 | 400 |
| 게시글 `authorId`, `categoryId` | 작성 때 필수 | 400 |
| 게시글 `referenceUrl` | 선택, 2048자 이하, 형식 검사 없음, 빈 문자열은 null 로 저장 | 400 |
| 댓글 `body` | 필수, 공백만 불가, 1000자 이하 | 400 |
| 댓글 `authorId` | 필수 | 400 |
| 채점 답안 | 공백만 불가, 2자 이상 500자 이하 | 400 |
| 회원가입 `password` | UTF-8 기준 72바이트 이하 | 400 |
| 회원가입 `email`, `nickname` | 검사 없음. 비어 있으면 DB 오류, 닉네임은 DB 에서 50자 제한 | 500 |

- 회원가입은 이메일 형식과 빈 값을 검사하지 않는다. 프론트 폼에서 먼저 막는다.

### null 이 올 수 있는 필드 (실제 동작)

- `referenceUrl`, `withdrawnAt`, 오류 응답의 `data.detail`
- `updatedAt` 은 만들 때 `createdAt` 과 같은 값이 들어가므로 null 이 아니다.

## 6. 인증 API (auth-controller)

### 6-1. 로그인

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 경로 | `/api/auth/login` |
| 인증 | 확인 필요 |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `LoginMemberRequestDTO` (필수) |
| 응답 `data` | `MemberAccountResponseDTO` |

요청 본문

| 필드 | 타입 |
|---|---|
| `email` | string |
| `password` | string |

응답 `data` 필드는 [7-1 의 `MemberAccountResponseDTO`](#memberaccountresponsedto) 와 같다.

## 7. 회원 API (member-controller)

### 7-1. 회원가입

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 경로 | `/api/members` |
| 인증 | 확인 필요 |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `RegisterMemberRequestDTO` (필수) |
| 응답 `data` | `MemberAccountResponseDTO` |

요청 본문

| 필드 | 타입 |
|---|---|
| `email` | string |
| `nickname` | string |
| `password` | string |

#### MemberAccountResponseDTO

| 필드 | 타입 |
|---|---|
| `id` | integer (int64) |
| `email` | string |
| `nickname` | string |
| `joinedAt` | string (date-time) |
| `withdrawnAt` | string (date-time) |

## 8. 카테고리 API (category-controller)

### 8-1. 카테고리 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 경로 | `/api/categories` |
| 인증 | 확인 필요 |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 응답 `data` | `CategoryResponseDTO[]` (페이징 없음) |

#### CategoryResponseDTO

| 필드 | 타입 |
|---|---|
| `id` | integer (int64) |
| `name` | string |

## 9. 게시글 API (study-post-controller)

### 9-1. 게시글 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 경로 | `/api/posts` |
| 인증 | 확인 필요 |
| 쿼리 파라미터 | `pageable` (필수, [4장](#4-목록-응답-페이징) 참고), `categoryId` (선택, integer int64) |
| 요청 본문 | 없음 |
| 응답 `data` | 페이징 객체, `items` 는 `PostListItemResponseDTO[]` |

#### PostListItemResponseDTO

| 필드 | 타입 |
|---|---|
| `id` | integer (int64) |
| `authorName` | string |
| `categoryId` | integer (int64) |
| `categoryName` | string |
| `title` | string |
| `createdAt` | string (date-time) |

### 9-2. 게시글 작성

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 경로 | `/api/posts` |
| 인증 | 확인 필요 |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `CreatePostRequestDTO` (필수) |
| 응답 `data` | `PostDetailResponseDTO` |

요청 본문

| 필드 | 타입 |
|---|---|
| `title` | string |
| `content` | string |
| `categoryId` | integer (int64) |
| `authorId` | integer (int64) |
| `referenceUrl` | string |

### 9-3. 게시글 상세

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 경로 | `/api/posts/{postId}` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 응답 `data` | `PostDetailResponseDTO` |

### 9-4. 게시글 수정

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 경로 | `/api/posts/{postId}` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `UpdatePostRequestDTO` (필수) |
| 응답 `data` | `PostDetailResponseDTO` |

요청 본문

| 필드 | 타입 |
|---|---|
| `title` | string |
| `content` | string |
| `categoryId` | integer (int64) |
| `referenceUrl` | string |

- **실제 동작**: 바뀐 필드만 보내면 된다. 보내지 않은(null) 필드는 기존 값이 유지된다. 네 필드를 모두 빼면 400 이다.
- **실제 동작**: `referenceUrl` 에 빈 문자열을 보내도 기존 링크가 남는다. 수정으로 링크를 지울 방법은 없다.

### 9-5. 게시글 삭제

| 항목 | 내용 |
|---|---|
| 메서드 | `DELETE` |
| 경로 | `/api/posts/{postId}` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 응답 | `200 OK`. 명세에 응답 본문 없음 |

- **실제 동작**: `204 No Content`, 본문 없음. 그 글의 댓글과 문제도 함께 삭제된다.

#### PostDetailResponseDTO

| 필드 | 타입 |
|---|---|
| `id` | integer (int64) |
| `title` | string |
| `content` | string |
| `author` | `AuthorResponseDTO` |
| `category` | `CategoryResponseDTO` |
| `referenceUrl` | string |
| `createdAt` | string (date-time) |
| `updatedAt` | string (date-time) |

#### AuthorResponseDTO

| 필드 | 타입 |
|---|---|
| `id` | integer (int64) |
| `nickname` | string |

## 10. 게시글 요약 API (post-summary-controller)

### 10-1. 게시글 요약

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 경로 | `/api/posts/{postId}/summary` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 응답 `data` | `PostSummaryResponseDTO` |

#### PostSummaryResponseDTO

| 필드 | 타입 |
|---|---|
| `postId` | integer (int64) |
| `title` | string |
| `summary` | string |

## 11. 댓글 API (comment-controller)

### 11-1. 댓글 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 경로 | `/api/posts/{postId}/comments` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | `pageable` (필수, [4장](#4-목록-응답-페이징) 참고) |
| 요청 본문 | 없음 |
| 응답 `data` | 페이징 객체, `items` 는 `CommentResponseDTO[]` |

- **실제 동작** (댓글 13개로 확인): 오래된 댓글부터 온다. 새 댓글은 마지막 페이지에 붙는다.
- **실제 동작** (백엔드 코드 확인): 댓글 정렬은 오래된 순으로 고정이다. `sort` 를 보내도 무시된다.

### 11-2. 댓글 작성

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 경로 | `/api/posts/{postId}/comments` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `CreateCommentRequestDTO` (필수) |
| 응답 `data` | `CommentResponseDTO` |

요청 본문

| 필드 | 타입 |
|---|---|
| `authorId` | integer (int64) |
| `body` | string |

### 11-3. 댓글 수정

| 항목 | 내용 |
|---|---|
| 메서드 | `PATCH` |
| 경로 | `/api/comments/{commentId}` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `commentId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `string` (필수, `application/json`) |
| 응답 `data` | `CommentResponseDTO` |

- 요청 본문이 객체가 아니라 **문자열 하나**다.
- **실제 동작**: 이 문자열은 새 댓글 내용이다 (1000자 이하). 서버가 요청 본문 전체를 그대로 문자열로 받으므로 **따옴표 없는 텍스트**로 보내야 한다. `"수정된 내용"` 처럼 JSON 문자열로 보내면 따옴표까지 저장된다. 프론트에서는 `Content-Type: text/plain` 으로 보낸다.

### 11-4. 댓글 삭제

| 항목 | 내용 |
|---|---|
| 메서드 | `DELETE` |
| 경로 | `/api/comments/{commentId}` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `commentId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 응답 | `200 OK`. 명세에 응답 본문 없음 |

- **실제 동작**: `204 No Content`, 본문 없음.

#### CommentResponseDTO

| 필드 | 타입 |
|---|---|
| `id` | integer (int64) |
| `postId` | integer (int64) |
| `body` | string |
| `author` | `AuthorResponseDTO` |
| `createdAt` | string (date-time) |
| `updatedAt` | string (date-time) |

## 12. 퀴즈 API (quiz-controller)

### 12-1. 퀴즈 목록

| 항목 | 내용 |
|---|---|
| 메서드 | `GET` |
| 경로 | `/api/posts/{postId}/quizzes` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | 없음 |
| 응답 `data` | `QuizResponseDTO[]` (페이징 없음) |

### 12-2. 퀴즈 생성

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 경로 | `/api/posts/{postId}/quizzes` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `postId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `integer` (int32, 선택, `application/json`) |
| 응답 `data` | `QuizResponseDTO[]` |

- 요청 본문이 **숫자 하나**다.
- **실제 동작**: 만들 문제 개수다. 생략하면 3개, 범위는 1~5개이고 벗어나면 400 이다.
- **실제 동작**: AI 가 만든 문제 중 형식이 맞지 않는 것은 버리므로 요청한 개수보다 적게 올 수 있다. 쓸 수 있는 문제가 하나도 없으면 502 다.
- **실제 동작**: 새 문제는 기존 문제에 추가되고, 응답에는 이번에 만든 문제만 온다. 응답 코드는 201 이다.

### 12-3. 퀴즈 채점

| 항목 | 내용 |
|---|---|
| 메서드 | `POST` |
| 경로 | `/api/quizzes/{quizId}/grade` |
| 인증 | 확인 필요 |
| 경로 파라미터 | `quizId` (integer int64) |
| 쿼리 파라미터 | 없음 |
| 요청 본문 | `string` (필수, `application/json`) |
| 응답 `data` | `QuizGradeResponseDTO` |

- 요청 본문이 **문자열 하나**다.
- **실제 동작**: 이 문자열은 사용자 답안이다 (공백만 불가, 2~500자). 11-3 과 같이 **따옴표 없는 텍스트**로 보내야 한다. 프론트에서는 `Content-Type: text/plain` 으로 보낸다.
- **실제 동작** (백엔드 코드 확인): 퀴즈를 만들 때 정답은 1~200자인데, 채점은 답안이 2자 이상이어야 한다. 길이 검사가 정답 비교보다 먼저라서 **정답이 1글자인 문제는 정답을 똑같이 입력해도 400** 이다. 프론트는 이런 문제에 입력창 대신 "채점 불가" 안내와 "정답 보기" 를 보여 준다.

#### QuizResponseDTO

| 필드 | 타입 |
|---|---|
| `id` | integer (int64) |
| `postId` | integer (int64) |
| `question` | string |
| `answer` | string |
| `createdAt` | string (date-time) |

#### QuizGradeResponseDTO

| 필드 | 타입 |
|---|---|
| `quizId` | integer (int64) |
| `correct` | boolean |
| `feedback` | string |
| `answer` | string |
| `gradeBy` | string |

- **실제 동작**: 채점 방식에 따라 값이 다르다.

| 경우 | `correct` | `feedback` | `answer` | `gradeBy` |
|---|---|---|---|---|
| 답안이 정답과 글자까지 같음 | `true` | `"정답과 일치합니다"` | 보낸 답안 | `"EXACT_MATCH"` |
| 그 밖 (AI 채점) | AI 판단 | AI 피드백 | 정답 | 채점에 쓴 AI 모델 이름 |

## 13. 확인 필요 목록

1. 게시글·댓글 정렬을 앞으로 지원할 계획인지 (4장). 지금은 게시글 최신순, 댓글 오래된 순으로 고정
2. 퀴즈 목록 응답에 정답(`answer`)을 포함한 것이 의도인지 (12-1)
3. 정답이 1글자인 퀴즈를 채점할 수 없는 문제를 어느 쪽에서 고칠지 (12-3)

해결된 항목(에러 응답, `status` 의미, null 필드, 로그인이 필요한 요청, 페이지 시작 번호, 성공 응답 코드, 게시글 수정, 댓글 수정, 퀴즈 생성·채점)은 각 장에 **실제 동작** 또는 **결정** 으로 적었다.
