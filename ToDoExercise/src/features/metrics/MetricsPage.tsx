import { Card, CardContent, Stack, Typography } from '@mui/material'
import { useAppSelector } from '../../store/hooks'
import {
  selectAverageDurationMs,
  selectCompletedCount,
  selectOpenCount,
} from '../../store/selectors'
import { formatDuration } from '../../utils/formatDuration'

type MetricCardProps = { label: string; value: string | number }

function MetricCard({ label, value }: MetricCardProps) {
  return (
    <Card
      component="section"
      aria-label={label}
      variant="outlined"
      sx={{ flex: 1 }}
    >
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h4" component="p">
          {value}
        </Typography>
      </CardContent>
    </Card>
  )
}

function MetricsPage() {
  const completed = useAppSelector(selectCompletedCount)
  const open = useAppSelector(selectOpenCount)
  const averageMs = useAppSelector(selectAverageDurationMs)

  return (
    <Stack spacing={2}>
      <Typography variant="h5" component="h2">
        Metrics
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <MetricCard label="Tasks completed" value={completed} />
        <MetricCard label="Open tasks" value={open} />
        <MetricCard
          label="Avg. time to complete"
          value={formatDuration(averageMs)}
        />
      </Stack>
    </Stack>
  )
}

export default MetricsPage
