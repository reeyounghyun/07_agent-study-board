import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import AuthProvider from './components/auth/AuthProvider.jsx'
import Layout from './components/layout/Layout.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import PostDetailPage from './pages/PostDetailPage.jsx'
import PostEditorPage from './pages/PostEditorPage.jsx'
import PostListPage from './pages/PostListPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/posts" replace /> },
      { path: 'posts', element: <PostListPage /> },
      { path: 'posts/new', element: <PostEditorPage /> },
      { path: 'posts/:postId', element: <PostDetailPage /> },
      { path: 'posts/:postId/edit', element: <PostEditorPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'signup', element: <SignUpPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
