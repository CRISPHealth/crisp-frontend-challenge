import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './app/Layout'

const TodoPage = lazy(() => import('./features/todo/TodoPage'))
const MetricsPage = lazy(() => import('./features/metrics/MetricsPage'))

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TodoPage />} />
        <Route path="metrics" element={<MetricsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
