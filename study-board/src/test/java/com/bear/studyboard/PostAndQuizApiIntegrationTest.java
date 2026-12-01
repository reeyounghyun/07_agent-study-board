package com.bear.studyboard;

import com.bear.studyboard.category.entity.Category;
import com.bear.studyboard.category.repository.CategoryRepository;
import com.bear.studyboard.comment.dto.CreateCommentRequestDTO;
import com.bear.studyboard.comment.repository.CommentRepository;
import com.bear.studyboard.comment.service.CommentService;
import com.bear.studyboard.common.dto.PageResponseDTO;
import com.bear.studyboard.member.entity.Member;
import com.bear.studyboard.member.repository.MemberRepository;
import com.bear.studyboard.post.dto.CreatePostRequestDTO;
import com.bear.studyboard.post.dto.PostDetailResponseDTO;
import com.bear.studyboard.post.dto.PostListItemResponseDTO;
import com.bear.studyboard.post.dto.UpdatePostRequestDTO;
import com.bear.studyboard.post.entity.StudyPost;
import com.bear.studyboard.post.repository.StudyPostRepository;
import com.bear.studyboard.post.service.StudyPostService;
import com.bear.studyboard.quiz.dto.QuizResponseDTO;
import com.bear.studyboard.quiz.entity.Quiz;
import com.bear.studyboard.quiz.repository.QuizRepository;
import com.bear.studyboard.quiz.service.QuizService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PostAndQuizApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudyPostService studyPostService;

    @Autowired
    private QuizService quizService;

    @Autowired
    private CommentService commentService;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private StudyPostRepository studyPostRepository;

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Test
    void supportsPostScreensAndSavedQuizReload() {
        Member author = memberRepository.save(new Member(
                "author@example.com", "password-hash", "작성자", LocalDateTime.now()
        ));
        Category spring = categoryRepository.save(new Category("Spring"));
        Category jpa = categoryRepository.save(new Category("JPA"));

        PostDetailResponseDTO created = studyPostService.createPost(new CreatePostRequestDTO(
                "첫 글", "본문", spring.getId(), author.getId(), "https://example.com"
        ));

        PageResponseDTO<PostListItemResponseDTO> filtered =
                studyPostService.findPosts(PageRequest.of(0, 20), spring.getId());
        assertThat(filtered.getItems()).hasSize(1);
        assertThat(filtered.getItems().getFirst().getId()).isEqualTo(created.getId());
        assertThat(filtered.getItems().getFirst().getCategoryId()).isEqualTo(spring.getId());
        assertThat(filtered.getItems().getFirst().getCategoryName()).isEqualTo("Spring");
        assertThat(studyPostService.findPosts(PageRequest.of(0, 20), jpa.getId()).getItems()).isEmpty();

        PostDetailResponseDTO detail = studyPostService.findPost(created.getId());
        assertThat(detail.getContent()).isEqualTo("본문");
        assertThat(detail.getAuthor().getId()).isEqualTo(author.getId());

        PostDetailResponseDTO updated = studyPostService.updatePost(created.getId(),
                new UpdatePostRequestDTO("수정 글", "수정 본문", jpa.getId(), null));
        assertThat(updated.getTitle()).isEqualTo("수정 글");
        assertThat(updated.getContent()).isEqualTo("수정 본문");
        assertThat(updated.getCategory().getId()).isEqualTo(jpa.getId());

        StudyPost post = studyPostService.findRequiredPost(created.getId());
        quizRepository.save(new Quiz(post, "질문", "정답", LocalDateTime.now()));
        List<QuizResponseDTO> quizzes = quizService.findQuizzesByPost(created.getId());
        assertThat(quizzes).hasSize(1);
        assertThat(quizzes.getFirst().getPostId()).isEqualTo(created.getId());

        commentService.createComment(created.getId(),
                new CreateCommentRequestDTO(author.getId(), "댓글"));
        studyPostService.deletePost(created.getId());

        assertThat(studyPostRepository.existsById(created.getId())).isFalse();
        assertThat(quizRepository.count()).isZero();
        assertThat(commentRepository.count()).isZero();
    }

    @Test
    void exposesPostAndQuizScreenApiContracts() throws Exception {
        Member author = memberRepository.save(new Member(
                "screen@example.com", "password-hash", "화면 작성자", LocalDateTime.now()
        ));
        Category category = categoryRepository.save(new Category("화면 카테고리"));

        mockMvc.perform(post("/api/posts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "API 작성 글",
                                  "content": "API 작성 본문",
                                  "categoryId": %d,
                                  "authorId": %d
                                }
                                """.formatted(category.getId(), author.getId())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").isNumber())
                .andExpect(jsonPath("$.data.content").value("API 작성 본문"));

        PostDetailResponseDTO created = studyPostService.createPost(new CreatePostRequestDTO(
                "화면 글", "화면 본문", category.getId(), author.getId(), null
        ));

        mockMvc.perform(get("/api/posts")
                        .param("categoryId", category.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].id").isNumber())
                .andExpect(jsonPath("$.data.items[0].categoryId").value(category.getId()))
                .andExpect(jsonPath("$.data.items[0].categoryName").value("화면 카테고리"));

        mockMvc.perform(get("/api/posts/{postId}", created.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(created.getId()))
                .andExpect(jsonPath("$.data.content").value("화면 본문"));

        mockMvc.perform(patch("/api/posts/{postId}", created.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "화면 수정 글", "content": "화면 수정 본문"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("화면 수정 글"))
                .andExpect(jsonPath("$.data.content").value("화면 수정 본문"));

        mockMvc.perform(get("/api/posts/{postId}/quizzes", created.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());

        mockMvc.perform(delete("/api/posts/{postId}", created.getId()))
                .andExpect(status().isNoContent());
    }
}
