import Button from '../components/common/Button.jsx'
import EmptyState from '../components/common/EmptyState.jsx'

export default function NotFoundPage() {
  return (
    <EmptyState
      title="페이지를 찾을 수 없습니다"
      description="주소가 바뀌었거나 아직 준비되지 않은 화면입니다."
      action={<Button to="/posts">게시글 목록으로</Button>}
    />
  )
}
