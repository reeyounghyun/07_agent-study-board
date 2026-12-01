# Study Board (가명칭은 99_BE_FE입니다)

AI가 학습 게시글을 요약하고 퀴즈를 만들고 채점해 주는 학습 게시판입니다.

## 주요 기능

- 회원가입 / 로그인
- 카테고리별 학습 게시글 작성·조회·수정·삭제
- 댓글
- AI 게시글 요약 (OpenAI)
- AI 퀴즈 생성 및 채점

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| Backend | Java 21, Spring Boot 4, Spring Data JPA, Spring AI (OpenAI), springdoc-openapi |
| Database | MySQL |
| Frontend | React 19, Vite, React Router, Axios |

## 폴더 구조

```
├── study-board/     # 백엔드 (Spring Boot)
└── fe/frontend/     # 프론트엔드 (React + Vite)
```

## 실행 방법

### 1. 데이터베이스

MySQL에 `study_board` 데이터베이스를 만듭니다.

### 2. 백엔드

환경변수를 설정한 뒤 실행합니다.

```bash
export DB_PASSWORD=비밀번호
export OPENAI_API_KEY=발급받은_키

cd study-board
./gradlew bootRun
```

API 문서: http://localhost:8080/swagger-ui/index.html

### 3. 프론트엔드

```bash
cd fe/frontend
npm install
npm run dev
```

## 참고

이 디렉토리 가 명칭은 99_BE_FE입니다.
