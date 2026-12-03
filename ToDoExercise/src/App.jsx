import './App.css';
import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

const ToDoList = lazy(() => import('./ToDoList/ToDoList.jsx'));
const Metrics = lazy(() => import('./Metrics/Metrics.jsx'));

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const isMetrics = location.pathname === '/metrics';

  return (
    <div className="app-container">
      <h1>{isMetrics ? 'Metrics' : 'To Do List'}</h1>
      <button
        type="button"
        className="nav-toggle-btn"
        onClick={() => navigate(isMetrics ? '/' : '/metrics')}
      >
        {isMetrics ? 'ToDo List' : 'Metrics'}
      </button>
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          <Route path="/" element={<ToDoList />} />
          <Route path="/metrics" element={<Metrics />} />
        </Routes>
      </Suspense>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
