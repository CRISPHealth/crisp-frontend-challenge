import { NavLink, Outlet, useLocation } from 'react-router';
import { AppBar, Tab, Tabs, Toolbar, Typography } from '@mui/material';

export default function Layout() {
  const { pathname } = useLocation();

  return (
    <>
      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
            ToDo List
          </Typography>
          <Tabs value={pathname === '/metrics' ? '/metrics' : '/'} textColor="inherit" indicatorColor="secondary">
            <Tab label="Tasks" value="/" component={NavLink} to="/" />
            <Tab label="Metrics" value="/metrics" component={NavLink} to="/metrics" />
          </Tabs>
        </Toolbar>
      </AppBar>
      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
}
