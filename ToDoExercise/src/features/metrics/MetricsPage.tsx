import { Card, CardContent, Stack, Typography } from '@mui/material'
import { useAppSelector } from '../../store/hooks'
import {
  selectAverageDurationMs,
  selectCompletedCount,
  selectOpenCount,
} from '../../store/selectors'
import { formatDuration } from '../../utils/formatDuration'
import PageCard from '../../app/PageCard'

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
    <PageCard title="Metrics">
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <MetricCard label="Tasks completed" value={completed} />
        <MetricCard label="Open tasks" value={open} />
        <MetricCard
          label="Avg. time to complete"
          value={formatDuration(averageMs)}
        />
      </Stack>
    </PageCard>
  )
}

export default MetricsPage
