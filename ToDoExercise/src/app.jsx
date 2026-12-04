import React from 'react'
import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material'
import { StyledEngineProvider } from '@mui/material/styles'
import { useDispatch, useSelector } from 'react-redux'
import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import { TaskList } from './components/tasklist.jsx'
import { Metrics } from './components/metrics.jsx'
import { getTranslation } from './helpers'
import './app.css'

const App = () => {
  const { tasks, undo } = useSelector(state => state.todo)
  const dispatch = useDispatch()

  return (
    <StyledEngineProvider injectFirst>
      <HashRouter>
        <AppBar position="static" color="inherit" elevation={0} className="site-header">
          <Toolbar disableGutters className="shell header-content">
            <Typography component="span" className="brand">{getTranslation('appName')}</Typography>
            <Box component="nav" aria-label={getTranslation('navigationLabel')}>
              <Button component={NavLink} to="/" end>{getTranslation('tasks')}</Button>
              <Button component={NavLink} to="/metrics">{getTranslation('metrics')}</Button>
            </Box>
          </Toolbar>
        </AppBar>
        <Box component="main" className="shell">
          <Routes>
            <Route path="/" element={<TaskList tasks={tasks} undo={undo} dispatch={dispatch} />} />
            <Route path="/metrics" element={<Metrics tasks={tasks} />} />
          </Routes>
        </Box>
      </HashRouter>
    </StyledEngineProvider>
  )
}

export default App