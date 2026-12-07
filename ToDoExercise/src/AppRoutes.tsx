import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { CircularProgress } from '@mui/material';
import Layout from './components/Layout';

// Each page is loaded only when it is first visited (lazy loading)
const TodoListPage = lazy(() => import('./features/todos/TodoListPage'));
const MetricsPage = lazy(() => import('./features/metrics/MetricsPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<CircularProgress aria-label="Loading" />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<TodoListPage />} />
          <Route path="metrics" element={<MetricsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
