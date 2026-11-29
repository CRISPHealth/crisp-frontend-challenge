import { useSelector } from "react-redux";
import { selectMetrics } from "./todosSlice";
import { formatDuration } from "./formatDuration";
import "./MetricsPage.css";

export default function MetricsPage() {
  const { completed, open, averageDurationMs } = useSelector(selectMetrics);

  return (
    <div className="metrics-page">
      <main className="metrics-main">
        <header className="metrics-header">
          <h1 className="metrics-title">Metrics</h1>
          <p className="metrics-subtitle">Based on the items currently on your list.</p>
        </header>

        <dl className="metrics-list">
          <div className="metrics-stat">
            <dt className="metrics-label">Completed</dt>
            <dd className="metrics-value">{completed}</dd>
          </div>
          <div className="metrics-stat">
            <dt className="metrics-label">Open</dt>
            <dd className="metrics-value">{open}</dd>
          </div>
          <div className="metrics-stat">
            <dt className="metrics-label">Average time to complete</dt>
            <dd className="metrics-value">{formatDuration(averageDurationMs)}</dd>
          </div>
        </dl>

        {averageDurationMs === null && (
          <p className="metrics-hint">Complete an item to see how long items take.</p>
        )}
      </main>
    </div>
  );
}
