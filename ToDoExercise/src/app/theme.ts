import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    primary: { main: '#123e6b' },
    background: {
      default: '#e9ecef',
      paper: '#ffffff',
    },
  },
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
  },
  components: {
    MuiAppBar: { defaultProps: { elevation: 0 } },
  },
})
