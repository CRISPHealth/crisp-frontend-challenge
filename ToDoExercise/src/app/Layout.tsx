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
        <Toolbar variant="dense" sx={{ justifyContent: 'center' }}>
          <Typography variant="h6" component="h1">
            To Do List
          </Typography>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        aria-label="Pages"
        sx={{ bgcolor: 'grey.300', px: 2 }}
      >
        <Tabs value={currentTab} centered sx={{ minHeight: 40 }}>
          <Tab
            label="Tasks"
            value="/"
            component={RouterLink}
            to="/"
            sx={{ minHeight: 40 }}
          />
          <Tab
            label="Metrics"
            value="/metrics"
            component={RouterLink}
            to="/metrics"
            sx={{ minHeight: 40 }}
          />
        </Tabs>
      </Box>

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
