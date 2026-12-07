import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#4f46e5' },
    secondary: { main: '#0ea5e9' },
    background: { default: '#f4f5fb' },
  },
  shape: { borderRadius: 10 },
  typography: { fontFamily: 'Inter, system-ui, Avenir, Helvetica, Arial, sans-serif' },
});
