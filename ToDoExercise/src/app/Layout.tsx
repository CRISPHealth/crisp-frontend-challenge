import { Suspense } from 'react'
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom'
import {
  AppBar,
  Box,
  CircularProgress,
  Container,
  Tab,
  Tabs,
  Toolbar,
  Typography,
} from '@mui/material'

function Layout() {
  const { pathname } = useLocation()
  const currentTab = pathname.startsWith('/metrics') ? '/metrics' : '/'

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
            To Do List
          </Typography>
          <Tabs
            value={currentTab}
            textColor="inherit"
            indicatorColor="secondary"
          >
            <Tab label="Tasks" value="/" component={RouterLink} to="/" />
            <Tab
              label="Metrics"
              value="/metrics"
              component={RouterLink}
              to="/metrics"
            />
          </Tabs>
        </Toolbar>
      </AppBar>

      <Container maxWidth="sm" sx={{ py: 4 }}>
        <Suspense
          fallback={
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          }
        >
          <Outlet />
        </Suspense>
      </Container>
    </>
  )
}

export default Layout
