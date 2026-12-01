import { useEffect, useRef, useState } from 'react'
import { Navigate, useBlocker, useLocation, useNavigate, useParams } from 'react-router'
import { getCategories } from '../api/categories.js'
import { createPost, getPost, updatePost } from '../api/posts.js'
import { useAuth } from '../components/auth/AuthContext.js'
import Button from '../components/common/Button.jsx'
import ConfirmDialog from '../components/common/ConfirmDialog.jsx'
import { draftKey, readDraft, removeDraft, sameValues, writeDraft } from '../components/post/draft.js'
import EmptyState from '../components/common/EmptyState.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import Loading from '../components/common/Loading.jsx'
import MarkdownEditor from '../components/markdown/MarkdownEditor.jsx'
import SelectField from '../components/common/SelectField.jsx'
import TextField from '../components/common/TextField.jsx'
import styles from './styles/PostEditorPage.module.css'

const TITLE_MAX = 200
const CONTENT_MAX = 12000
const URL_MAX = 2048

const EMPTY_VALUES = { title: '', categoryId: '', referenceUrl: '', content: '' }

function toValues(post) {
  return {
    title: post.title,
    categoryId: String(post.category.id),
    referenceUrl: post.referenceUrl ?? '',
    content: post.content,
  }
}

function validate(values) {
  const errors = {}
  if (!values.title.trim()) errors.title = '제목을 입력하세요.'
  else if (values.title.length > TITLE_MAX) errors.title = `제목은 ${TITLE_MAX}자 이하로 입력하세요.`

  if (!values.categoryId) errors.categoryId = '카테고리를 고르세요.'

  if (values.referenceUrl.length > URL_MAX) {
    errors.referenceUrl = `링크는 ${URL_MAX}자 이하로 입력하세요.`
  }

  if (!values.content.trim()) errors.content = '본문을 입력하세요.'
  else if (values.content.length > CONTENT_MAX) {
    errors.content = `본문은 ${CONTENT_MAX.toLocaleString()}자 이하로 입력하세요.`
  }
  return errors
}

function PostEditorForm({ postId, initialValues, categories, authorId }) {
  const navigate = useNavigate()
  const isEdit = Boolean(postId)

  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // 임시 저장: 바뀐 내용을 1초 뒤 localStorage 에 저장한다. 처음 들어올 때 남은 임시 글이 있으면 불러올지 묻는다.
  const key = draftKey(authorId, postId)
  const [pendingDraft, setPendingDraft] = useState(() => {
    const draft = readDraft(key)
    return draft && !sameValues(draft.values, initialValues) ? draft : null
  })
  const [savedAt, setSavedAt] = useState(null)
  const dirty = !sameValues(values, initialValues)
  const leavingRef = useRef(false)

  useEffect(() => {
    if (pendingDraft) return undefined
    if (!dirty) {
      removeDraft(key)
      return undefined
    }
    const timer = setTimeout(() => {
      if (writeDraft(key, values)) setSavedAt(new Date())
    }, 1000)
    return () => clearTimeout(timer)
  }, [key, values, dirty, pendingDraft])

  // 나가기 전 경고: 탭을 닫거나 새로고침할 때는 브라우저 경고, 앱 안에서 이동할 때는 확인 창을 띄운다.
  useEffect(() => {
    if (!dirty) return undefined
    const warn = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && !leavingRef.current && currentLocation.pathname !== nextLocation.pathname,
  )

  const leaveTo = (path, options) => {
    leavingRef.current = true
    removeDraft(key)
    navigate(path, options)
  }

  const restoreDraft = () => {
    setValues(pendingDraft.values)
    setErrors({})
    setPendingDraft(null)
  }

  const discardDraft = () => {
    removeDraft(key)
    setPendingDraft(null)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const buildChanges = () => {
    const changes = {}
    if (values.title.trim() !== initialValues.title) changes.title = values.title.trim()
    if (values.content !== initialValues.content) changes.content = values.content
    if (values.categoryId !== initialValues.categoryId) changes.categoryId = Number(values.categoryId)
    const url = values.referenceUrl.trim()
    if (url && url !== initialValues.referenceUrl) changes.referenceUrl = url
    return changes
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    if (isEdit) {
      const changes = buildChanges()
      if (Object.keys(changes).length === 0) {
        leaveTo(`/posts/${postId}`)
        return
      }
      setSubmitting(true)
      try {
        await updatePost(postId, changes)
        leaveTo(`/posts/${postId}`)
      } catch (error) {
        setFormError(error.message)
        setSubmitting(false)
      }
      return
    }

    setSubmitting(true)
    try {
      const created = await createPost({
        title: values.title.trim(),
        content: values.content,
        categoryId: Number(values.categoryId),
        referenceUrl: values.referenceUrl.trim() || null,
        authorId,
      })
      leaveTo(`/posts/${created.id}`, { replace: true })
    } catch (error) {
      setFormError(error.message)
      setSubmitting(false)
    }
  }

  const urlHint =
    isEdit && initialValues.referenceUrl
      ? '참고 링크는 다른 주소로 바꿀 수 있지만, 비워도 기존 링크가 지워지지 않습니다.'
      : '값이 있으면 상세 화면 본문 위에 링크로 표시됩니다.'

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {pendingDraft && (
        <div className={styles.draftBanner} role="status">
          <p className="label1">
            <strong className="bold">임시 저장된 글이 있습니다.</strong>{' '}
            <span className={styles.draftTime}>
              {new Date(pendingDraft.savedAt).toLocaleString('ko-KR', {
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
              에 저장
            </span>
          </p>
          <div className={styles.draftActions}>
            <Button variant="text" size="small" onClick={discardDraft}>
              삭제
            </Button>
            <Button size="small" onClick={restoreDraft}>
              불러오기
            </Button>
          </div>
        </div>
      )}

      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title="작성 중인 글이 있습니다"
          description="이 화면을 나가도 지금까지 쓴 내용은 임시 저장되어, 다시 들어오면 불러올 수 있습니다."
          cancelLabel="계속 작성"
          confirmLabel="나가기"
          onCancel={() => blocker.reset()}
          onConfirm={() => {
            writeDraft(key, values)
            blocker.proceed()
          }}
        />
      )}

      {formError && (
        <p className={`${styles.formError} label1`} role="alert">
          {formError}
        </p>
      )}

      <div className={styles.row}>
        <SelectField
          label="카테고리"
          name="categoryId"
          value={values.categoryId}
          onChange={handleChange}
          error={errors.categoryId}
        >
          <option value="">카테고리 선택</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </SelectField>

        <TextField
          label="제목"
          name="title"
          placeholder="학습한 내용을 한 줄로 적어 주세요"
          maxLength={TITLE_MAX}
          value={values.title}
          onChange={handleChange}
          error={errors.title}
          hint={`${values.title.length}/${TITLE_MAX}`}
        />
      </div>

      <TextField
        label="참고 링크 (선택)"
        name="referenceUrl"
        type="url"
        placeholder="https:// 공부한 자료의 출처 주소"
        maxLength={URL_MAX}
        value={values.referenceUrl}
        onChange={handleChange}
        error={errors.referenceUrl}
        hint={urlHint}
      />

      <MarkdownEditor
        label="본문"
        name="content"
        placeholder="배운 내용을 자유롭게 정리해 보세요"
        maxLength={CONTENT_MAX}
        value={values.content}
        onChange={(content) => {
          setValues((prev) => ({ ...prev, content }))
          setErrors((prev) => ({ ...prev, content: undefined }))
        }}
        error={errors.content}
        hint={`${values.content.length.toLocaleString()}/${CONTENT_MAX.toLocaleString()}`}
      />

      <div className={styles.actions}>
        {savedAt && dirty && (
          <span className={`${styles.savedAt} caption1`} role="status">
            자동 저장됨 ·{' '}
            {savedAt.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
        <Button
          variant="secondary"
          onClick={() => navigate(isEdit ? `/posts/${postId}` : '/posts')}
          disabled={submitting}
        >
          취소
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? '저장 중...' : isEdit ? '수정 완료' : '등록하기'}
        </Button>
      </div>
    </form>
  )
}

export default function PostEditorPage() {
  const { postId } = useParams()
  const { member } = useAuth()
  const location = useLocation()
  const isEdit = Boolean(postId)

  const [categories, setCategories] = useState({ status: 'loading', items: [] })
  const [reloadCount, setReloadCount] = useState(0)
  const requestKey = `${postId ?? 'new'}|${reloadCount}`
  const [postResult, setPostResult] = useState({ key: null, post: null, error: null })

  useEffect(() => {
    getCategories()
      .then((items) => setCategories({ status: 'done', items }))
      .catch(() => setCategories({ status: 'error', items: [] }))
  }, [reloadCount])

  useEffect(() => {
    if (!postId) return undefined
    const controller = new AbortController()
    getPost(postId, { signal: controller.signal })
      .then((post) => setPostResult({ key: requestKey, post, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setPostResult({ key: requestKey, post: null, error })
      })
    return () => controller.abort()
  }, [postId, requestKey])

  if (!member) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  const title = isEdit ? '학습글 수정' : '새 학습글 작성'
  const retry = () => setReloadCount((n) => n + 1)

  let body
  if (categories.status === 'loading' || (isEdit && postResult.key !== requestKey)) {
    body = <Loading />
  } else if (categories.status === 'error') {
    body = <ErrorMessage message="카테고리를 불러오지 못했습니다." onRetry={retry} />
  } else if (isEdit && postResult.error) {
    body =
      postResult.error.status === 404 ? (
        <EmptyState
          title="게시글을 찾을 수 없습니다"
          action={<Button to="/posts">목록으로</Button>}
        />
      ) : (
        <ErrorMessage message={postResult.error.message} onRetry={retry} />
      )
  } else if (isEdit && postResult.post.author.id !== member.id) {
    return <Navigate to={`/posts/${postId}`} replace />
  } else {
    body = (
      <PostEditorForm
        key={requestKey}
        postId={postId}
        initialValues={isEdit ? toValues(postResult.post) : EMPTY_VALUES}
        categories={categories.items}
        authorId={member.id}
      />
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className="title2 bold">{title}</h1>
        <p className={`${styles.subtitle} body2`}>
          본문은 마크다운으로 작성할 수 있습니다. 미리보기 탭에서 결과를 확인하세요.
        </p>
      </header>
      <section className={styles.card}>{body}</section>
    </div>
  )
}
