import React from 'react'
import PropTypes from 'prop-types'
import { Box, Paper, Typography } from '@mui/material'
import { formatDuration, getTranslation } from '../helpers'
import { getMetrics } from '../tasks'

export const Metrics = ({ tasks }) => {
  const { completed, open, average } = getMetrics(tasks)

  return (
    <Box component="section">
      <Box className="page-heading">
        <Typography component="h1" className="page-title">{getTranslation('metrics')}</Typography>
      </Box>
      <Box component="dl" className="metrics">
        <Paper variant="outlined" className="panel">
          <Typography component="dt">{getTranslation('completedTasks')}</Typography>
          <Typography component="dd">{completed}</Typography>
        </Paper>
        <Paper variant="outlined" className="panel">
          <Typography component="dt">{getTranslation('openTasks')}</Typography>
          <Typography component="dd">{open}</Typography>
        </Paper>
        <Paper variant="outlined" className="panel">
          <Typography component="dt">{getTranslation('averageCompletionTime')}</Typography>
          <Typography component="dd">
            {formatDuration(average)}
            <Typography component="span" className="metric-note">
              {average === null ? getTranslation('noAverage') : getTranslation('averageExplanation')}
            </Typography>
          </Typography>
        </Paper>
      </Box>
    </Box>
  )
}

Metrics.propTypes = {
  tasks: PropTypes.arrayOf(PropTypes.object).isRequired,
}