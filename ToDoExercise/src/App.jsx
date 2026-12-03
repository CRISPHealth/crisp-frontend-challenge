import './App.css';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import ToDoList from './ToDoList/ToDoList.jsx';
import Metrics from './Metrics/Metrics.jsx';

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
      <Routes>
        <Route path="/" element={<ToDoList />} />
        <Route path="/metrics" element={<Metrics />} />
      </Routes>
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
