import { createTheme } from '@mui/material/styles';

// Clean, modern palette and typography that works well for forms
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0b66c3'
    },
    secondary: {
      main: '#00a3b5'
    }
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif'
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true
      }
    }
  }
});

export default theme;
