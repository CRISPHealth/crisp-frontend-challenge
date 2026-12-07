import { Card, CardContent, Stack, Typography } from '@mui/material';
import { useAppSelector } from '../../store/store';
import { selectMetrics } from '../../store/selectors';
import { formatDuration } from '../../utils/dates';

function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card sx={{ flex: 1 }}>
      <CardContent>
        <Typography color="text.secondary">{label}</Typography>
        <Typography variant="h4" aria-label={label}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function MetricsPage() {
  const metrics = useAppSelector(selectMetrics);

  return (
    <>
      <Typography variant="h5" component="h2" gutterBottom>
        Metrics
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <MetricCard label="Tasks completed" value={metrics.completed} />
        <MetricCard label="Open tasks" value={metrics.open} />
        <MetricCard label="Avg. completion time" value={formatDuration(metrics.avgDuration)} />
      </Stack>
    </>
  );
}
