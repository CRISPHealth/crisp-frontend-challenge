import type { ReactNode } from 'react'
import { Paper, Typography } from '@mui/material'

type PageCardProps = { title: string; children: ReactNode }

function PageCard({ title, children }: PageCardProps) {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" component="h2" align="center" sx={{ mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  )
}

export default PageCard
