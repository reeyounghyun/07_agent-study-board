import { Link } from 'react-router'
import DateText from '../common/DateText.jsx'
import styles from './styles/PostCard.module.css'

export default function PostCard({ post }) {
  return (
    <Link to={`/posts/${post.id}`} className={styles.card}>
      <span className={`${styles.category} caption1 medium`}>{post.categoryName}</span>
      <h3 className={`${styles.title} headline1 bold`}>{post.title}</h3>
      <div className={styles.meta}>
        <span className={styles.author}>
          <span className={`${styles.avatar} caption2 bold`} aria-hidden="true">
            {post.authorName?.slice(0, 1)}
          </span>
          <span className="label1">{post.authorName}</span>
        </span>
        <DateText value={post.createdAt} className={`${styles.date} caption1`} />
      </div>
    </Link>
  )
}
