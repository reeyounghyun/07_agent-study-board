import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { getCategories } from '../api/categories.js'
import { getPosts } from '../api/posts.js'
import { useAuth } from '../components/auth/AuthContext.js'
import Button from '../components/common/Button.jsx'
import CategoryFilter from '../components/post/CategoryFilter.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import Loading from '../components/common/Loading.jsx'
import Pagination from '../components/common/Pagination.jsx'
import PostCard from '../components/post/PostCard.jsx'
import styles from './styles/PostListPage.module.css'

function parsePage(value) {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export default function PostListPage() {
  const { member } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams.get('page'))
  const categoryId = searchParams.get('categoryId') ?? ''

  const [categories, setCategories] = useState([])
  const [reloadCount, setReloadCount] = useState(0)
  const requestKey = `${categoryId}|${page}|${reloadCount}`
  const [result, setResult] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    getPosts({ page, categoryId, signal: controller.signal })
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult({ key: requestKey, data: null, error })
      })
    return () => controller.abort()
  }, [page, categoryId, requestKey])

  const loading = result.key !== requestKey
  const { data, error } = result

  const updateParams = (next) => {
    const params = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(next)) {
      if (value === '' || value === 1) params.delete(key)
      else params.set(key, String(value))
    }
    setSearchParams(params)
  }

  const handleCategory = (id) => updateParams({ categoryId: id, page: 1 })

  const handlePage = (nextPage) => {
    updateParams({ page: nextPage })
    window.scrollTo({ top: 0 })
  }

  const newPostButton = member ? (
    <Button size="small" to="/posts/new">
      새 학습글 작성
    </Button>
  ) : null

  let content
  if (loading) {
    content = <Loading message="게시글을 불러오는 중..." />
  } else if (error) {
    content = (
      <ErrorMessage message={error.message} onRetry={() => setReloadCount((n) => n + 1)} />
    )
  } else if (data.items.length === 0) {
    content =
      data.totalElements > 0 ? (
        <EmptyState
          title="이 페이지에는 글이 없습니다"
          description={`전체 ${data.totalPages}페이지까지 있습니다.`}
          action={<Button onClick={() => handlePage(1)}>첫 페이지로</Button>}
        />
      ) : (
        <EmptyState
          title="아직 게시글이 없습니다"
          description="첫 번째 학습 글을 작성해 보세요."
          action={newPostButton}
        />
      )
  } else {
    content = (
      <ul className={styles.grid}>
        {data.items.map((post) => (
          <li key={post.id}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroText}>
          <h1 className="title2 bold">복습 보드</h1>
          <p className={`${styles.subtitle} body2`}>기록하고 복습하는 개발 학습 아카이브</p>
        </div>
      </header>

      <CategoryFilter categories={categories} selectedId={categoryId} onSelect={handleCategory} />

      <section className={styles.list} aria-label="게시글 목록">
        <div className={styles.toolbar}>
          <p className={`${styles.summary} label1`}>
            {data && !loading ? (
              <>
                <strong className="bold">총 {data.totalElements.toLocaleString()}개</strong>
                {page <= data.totalPages && (
                  <span className={styles.pageInfo}>
                    {page}/{data.totalPages} 페이지
                  </span>
                )}
              </>
            ) : (
              ' '
            )}
          </p>
        </div>

        {content}
      </section>

      {data && !loading && (
        <Pagination page={page} totalPages={data.totalPages} onChange={handlePage} />
      )}
    </div>
  )
}
