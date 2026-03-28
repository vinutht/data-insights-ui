import { createTheme, ThemeOptions } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Theme {
    custom: {
      dashboard: {
        sidebarWidth: number;
        headerHeight: number;
        portletBorderRadius: number;
        gridMargin: [number, number];
      };
      gradients: {
        primary: string;
        secondary: string;
        success: string;
        info: string;
        warning: string;
        error: string;
        elegant: string;
        ocean: string;
        sunset: string;
        aurora: string;
      };
    };
  }

  interface ThemeOptions {
    custom?: {
      dashboard?: {
        sidebarWidth?: number;
        headerHeight?: number;
        portletBorderRadius?: number;
        gridMargin?: [number, number];
      };
      gradients?: {
        primary?: string;
        secondary?: string;
        success?: string;
        info?: string;
        warning?: string;
        error?: string;
        elegant?: string;
        ocean?: string;
        sunset?: string;
        aurora?: string;
      };
    };
  }
}

const baseTheme: ThemeOptions = {
  typography: {
    fontFamily: '"Inter", "SF Pro Display", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.75rem',
      letterSpacing: '-0.02em',
      lineHeight: 1.2,
    },
    h2: {
      fontWeight: 700,
      fontSize: '2.25rem',
      letterSpacing: '-0.01em',
      lineHeight: 1.3,
    },
    h3: {
      fontWeight: 700,
      fontSize: '1.875rem',
      letterSpacing: '-0.01em',
      lineHeight: 1.4,
    },
    h4: {
      fontWeight: 700,
      fontSize: '1.5rem',
      letterSpacing: '-0.005em',
      lineHeight: 1.4,
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
      letterSpacing: '0em',
      lineHeight: 1.5,
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.125rem',
      letterSpacing: '0.005em',
      lineHeight: 1.5,
    },
    body1: {
      fontSize: '0.9375rem',
      lineHeight: 1.6,
      letterSpacing: '0.01em',
    },
    body2: {
      fontSize: '0.8125rem',
      lineHeight: 1.6,
      letterSpacing: '0.01em',
    },
    button: {
      fontWeight: 600,
      letterSpacing: '0.02em',
    },
  },
  shape: {
    borderRadius: 16,
  },
  custom: {
    dashboard: {
      sidebarWidth: 280,
      headerHeight: 64,
      portletBorderRadius: 20,
      gridMargin: [24, 24],
    },
  },
};

export const lightTheme = createTheme({
  ...baseTheme,
  palette: {
    mode: 'light',
    primary: {
      main: '#01A982', // HPE Green
      light: '#00D9A8',
      dark: '#008A6D',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#425563', // HPE Dark Gray
      light: '#5C6F7F',
      dark: '#2D3E4A',
      contrastText: '#ffffff',
    },
    success: {
      main: '#01A982', // HPE Green
      light: '#00D9A8',
      dark: '#008A6D',
    },
    info: {
      main: '#0091DA', // HPE Blue
      light: '#00A8F3',
      dark: '#0077B8',
    },
    warning: {
      main: '#f59e0b', // Warm amber
      light: '#fbbf24',
      dark: '#d97706',
      contrastText: '#ffffff',
    },
    error: {
      main: '#ef4444', // Modern red
      light: '#f87171',
      dark: '#dc2626',
      contrastText: '#ffffff',
    },
    background: {
      default: '#F5F7FA', // Light gray background
      paper: '#ffffff',
    },
    text: {
      primary: '#425563', // HPE Dark Gray
      secondary: '#5C6F7F',
    },
    divider: alpha('#D0D5DD', 0.5),
    action: {
      hover: alpha('#01A982', 0.08),
      selected: alpha('#01A982', 0.12),
      disabled: alpha('#94a3b8', 0.3),
      disabledBackground: alpha('#D0D5DD', 0.12),
    },
  },
  custom: {
    ...baseTheme.custom,
    gradients: {
      primary: 'linear-gradient(135deg, #01A982 0%, #008A6D 100%)', // HPE Green gradient
      secondary: 'linear-gradient(135deg, #425563 0%, #2D3E4A 100%)', // HPE Gray gradient
      success: 'linear-gradient(135deg, #00D9A8 0%, #01A982 100%)', // Bright green
      info: 'linear-gradient(135deg, #0091DA 0%, #0077B8 100%)', // HPE Blue
      warning: 'linear-gradient(135deg, #FFA726 0%, #F57C00 100%)', // Orange
      error: 'linear-gradient(135deg, #EF5350 0%, #E53935 100%)', // Red
      elegant: 'linear-gradient(135deg, #01A982 0%, #0091DA 100%)', // HPE Green to Blue
      ocean: 'linear-gradient(135deg, #0077B8 0%, #01A982 100%)', // Blue to Green
      sunset: 'linear-gradient(135deg, #425563 0%, #01A982 100%)', // Gray to Green
      aurora: 'linear-gradient(135deg, #00D9A8 0%, #0091DA 100%)', // Light green to blue
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarColor: '#cbd5e1 #f1f5f9',
          '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
            width: 10,
            height: 10,
          },
          '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
            borderRadius: 8,
            backgroundColor: '#cbd5e1',
            minHeight: 24,
            border: '2px solid #f1f5f9',
          },
          '&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover': {
            backgroundColor: '#94a3b8',
          },
          '&::-webkit-scrollbar-track, & *::-webkit-scrollbar-track': {
            backgroundColor: '#f1f5f9',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
          borderRadius: 20,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          border: '1px solid rgba(226, 232, 240, 0.8)',
          background: 'linear-gradient(to bottom right, #ffffff 0%, #fafafa 100%)',
          backdropFilter: 'blur(10px)',
          '&:hover': {
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
            transform: 'translateY(-4px)',
            border: '1px solid rgba(1, 169, 130, 0.3)', // HPE Green
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          padding: '10px 24px',
          fontSize: '0.9375rem',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px -2px rgba(1, 169, 130, 0.4)', // HPE Green shadow
            transform: 'translateY(-2px)',
          },
        },
        contained: {
          background: 'linear-gradient(135deg, #01A982 0%, #008A6D 100%)', // HPE Green gradient
          color: '#ffffff',
          '&:hover': {
            background: 'linear-gradient(135deg, #00D9A8 0%, #01A982 100%)', // Lighter HPE Green on hover
          },
          '&:disabled': {
            background: 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)',
            color: 'rgba(255, 255, 255, 0.7)',
          },
        },
        outlined: {
          borderWidth: 2,
          borderColor: alpha('#01A982', 0.5), // HPE Green
          color: '#01A982',
          '&:hover': {
            borderWidth: 2,
            borderColor: '#01A982',
            backgroundColor: alpha('#01A982', 0.08),
            color: '#008A6D',
          },
        },
        text: {
          color: '#01A982', // HPE Green
          '&:hover': {
            backgroundColor: alpha('#01A982', 0.08),
            color: '#008A6D',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
        },
        elevation2: {
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
        },
        elevation3: {
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: '#01A982', // HPE Green
              },
            },
            '&.Mui-focused': {
              boxShadow: '0 0 0 3px rgba(1, 169, 130, 0.1)', // HPE Green shadow
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 600,
          fontSize: '0.8125rem',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'scale(1.05)',
          },
        },
        filled: {
          background: 'linear-gradient(135deg, rgba(1, 169, 130, 0.1) 0%, rgba(0, 138, 109, 0.1) 100%)', // HPE Green
          border: '1px solid rgba(1, 169, 130, 0.3)',
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            fontWeight: 700,
            fontSize: '0.8125rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            backgroundColor: alpha('#01A982', 0.04), // HPE Green
            transform: 'scale(1.005)',
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          margin: '4px 8px',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            backgroundColor: alpha('#01A982', 0.08), // HPE Green
            transform: 'translateX(4px)',
          },
          '&.Mui-selected': {
            backgroundColor: alpha('#01A982', 0.12), // HPE Green
            borderLeft: '4px solid #01A982',
            '&:hover': {
              backgroundColor: alpha('#01A982', 0.16),
            },
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: 'linear-gradient(to bottom, #ffffff 0%, #f8fafc 100%)',
          borderRight: '1px solid rgba(226, 232, 240, 0.8)',
          backdropFilter: 'blur(10px)',
        },
      },
    },
  },
});

export const darkTheme = createTheme({
  ...baseTheme,
  palette: {
    mode: 'dark',
    primary: {
      main: '#00D9A8', // Bright HPE Green for dark mode
      light: '#4DFFCC',
      dark: '#01A982',
      contrastText: '#0f172a',
    },
    secondary: {
      main: '#5C6F7F', // Lighter HPE Gray for dark mode
      light: '#7A8A9A',
      dark: '#425563',
      contrastText: '#ffffff',
    },
    success: {
      main: '#00D9A8',
      light: '#4DFFCC',
      dark: '#01A982',
      contrastText: '#0f172a',
    },
    info: {
      main: '#00A8F3', // Bright HPE Blue
      light: '#4DC4FF',
      dark: '#0091DA',
      contrastText: '#0f172a',
    },
    warning: {
      main: '#fbbf24',
      light: '#fcd34d',
      dark: '#f59e0b',
      contrastText: '#0f172a',
    },
    error: {
      main: '#f87171',
      light: '#fca5a5',
      dark: '#ef4444',
      contrastText: '#0f172a',
    },
    background: {
      default: '#0f172a', // Deep slate
      paper: '#1e293b', // Lighter slate
    },
    text: {
      primary: '#f1f5f9', // Light slate
      secondary: '#cbd5e1', // Medium light slate
    },
    divider: alpha('#475569', 0.6),
    action: {
      hover: alpha('#00D9A8', 0.12), // HPE Green
      selected: alpha('#00D9A8', 0.16),
      disabled: alpha('#64748b', 0.3),
      disabledBackground: alpha('#334155', 0.12),
    },
  },
  custom: {
    ...baseTheme.custom,
    gradients: {
      primary: 'linear-gradient(135deg, #00D9A8 0%, #01A982 100%)', // Bright HPE Green gradient
      secondary: 'linear-gradient(135deg, #5C6F7F 0%, #425563 100%)', // HPE Gray gradient
      success: 'linear-gradient(135deg, #4DFFCC 0%, #00D9A8 100%)', // Very bright green
      info: 'linear-gradient(135deg, #00A8F3 0%, #0091DA 100%)', // HPE Blue
      warning: 'linear-gradient(135deg, #FFA726 0%, #F57C00 100%)', // Orange
      error: 'linear-gradient(135deg, #EF5350 0%, #E53935 100%)', // Red
      elegant: 'linear-gradient(135deg, #00D9A8 0%, #00A8F3 100%)', // Green to Blue
      ocean: 'linear-gradient(135deg, #0091DA 0%, #00D9A8 100%)', // Blue to Green
      sunset: 'linear-gradient(135deg, #5C6F7F 0%, #00D9A8 100%)', // Gray to Green
      aurora: 'linear-gradient(135deg, #4DFFCC 0%, #4DC4FF 100%)', // Light green to light blue
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarColor: '#475569 #1e293b',
          '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
            width: 10,
            height: 10,
          },
          '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
            borderRadius: 8,
            backgroundColor: '#475569',
            minHeight: 24,
            border: '2px solid #1e293b',
          },
          '&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover': {
            backgroundColor: '#64748b',
          },
          '&::-webkit-scrollbar-track, & *::-webkit-scrollbar-track': {
            backgroundColor: '#1e293b',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#1e293b',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.3)',
          borderRadius: 20,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          border: '1px solid rgba(71, 85, 105, 0.5)',
          background: 'linear-gradient(to bottom right, #1e293b 0%, #0f172a 100%)',
          backdropFilter: 'blur(10px)',
          '&:hover': {
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
            transform: 'translateY(-4px)',
            border: '1px solid rgba(0, 217, 168, 0.4)', // HPE Green
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 12,
          padding: '10px 24px',
          fontSize: '0.9375rem',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px -2px rgba(1, 169, 130, 0.4)', // HPE Green shadow
            transform: 'translateY(-2px)',
          },
        },
        contained: {
          background: 'linear-gradient(135deg, #01A982 0%, #008A6D 100%)', // HPE Green gradient
          color: '#ffffff',
          '&:hover': {
            background: 'linear-gradient(135deg, #00D9A8 0%, #01A982 100%)', // Lighter on hover
          },
          '&:disabled': {
            background: 'linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%)',
            color: 'rgba(255, 255, 255, 0.5)',
          },
        },
        outlined: {
          borderWidth: 2,
          borderColor: alpha('#01A982', 0.5), // HPE Green
          color: '#01A982',
          '&:hover': {
            borderWidth: 2,
            borderColor: '#01A982',
            backgroundColor: alpha('#01A982', 0.12),
            color: '#008A6D',
          },
        },
        text: {
          color: '#01A982', // HPE Green
          '&:hover': {
            backgroundColor: alpha('#01A982', 0.12),
            color: '#008A6D',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: 20,
          backgroundColor: '#1e293b',
        },
        elevation1: {
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px -1px rgba(0, 0, 0, 0.3)',
        },
        elevation2: {
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.3)',
        },
        elevation3: {
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -4px rgba(0, 0, 0, 0.3)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: '#00D9A8', // Bright HPE Green for dark mode
              },
            },
            '&.Mui-focused': {
              boxShadow: '0 0 0 3px rgba(0, 217, 168, 0.2)', // HPE Green shadow
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontWeight: 600,
          fontSize: '0.8125rem',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'scale(1.05)',
          },
        },
        filled: {
          background: 'linear-gradient(135deg, rgba(0, 217, 168, 0.2) 0%, rgba(1, 169, 130, 0.2) 100%)', // HPE Green
          border: '1px solid rgba(0, 217, 168, 0.4)',
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            fontWeight: 700,
            fontSize: '0.8125rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            backgroundColor: alpha('#00D9A8', 0.08), // HPE Green
            transform: 'scale(1.005)',
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          margin: '4px 8px',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            backgroundColor: alpha('#00D9A8', 0.12), // HPE Green
            transform: 'translateX(4px)',
          },
          '&.Mui-selected': {
            backgroundColor: alpha('#00D9A8', 0.16), // HPE Green
            borderLeft: '4px solid #00D9A8',
            '&:hover': {
              backgroundColor: alpha('#00D9A8', 0.2),
            },
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
          background: 'linear-gradient(to bottom, #1e293b 0%, #0f172a 100%)',
          borderRight: '1px solid rgba(71, 85, 105, 0.5)',
          backdropFilter: 'blur(10px)',
        },
      },
    },
  },
});

export const getTheme = (mode: 'light' | 'dark') => {
  return mode === 'light' ? lightTheme : darkTheme;
};
