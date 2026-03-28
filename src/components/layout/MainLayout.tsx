import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Divider,
  Switch,
  FormControlLabel,
  Badge,
  Tooltip,
  Paper,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  DataObject,
  Api,
  Settings,
  Brightness4,
  Brightness7,
  Refresh,
  CloudUpload,
  Analytics,
  Code,
  Search,
  DashboardCustomize,
} from '@mui/icons-material';
import { useThemeStore } from '@/store';
import { useHealthCheck } from '@/hooks/useApi';
import { useCatalogHealth } from '@/hooks/useAPICatalog';
import type { ReactNode } from 'react';

interface MainLayoutProps {
  children: ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, toggleThemeMode } = useThemeStore();
  const location = useLocation();
  const navigate = useNavigate();
  
  // API hooks
  const { data: healthStatus } = useHealthCheck();
  const { data: catalogHealth } = useCatalogHealth();

  const sidebarWidth = 280;

  const handleDrawerToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    setSidebarOpen(false); // Close sidebar on mobile after navigation
  };

  const isCurrentPath = (path: string) => {
    return location.pathname === path || (path === '/' && location.pathname === '/dashboard');
  };

  const sidebarContent = (
    <Box sx={{ 
      width: sidebarWidth, 
      pt: 3,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <Box sx={{ 
        px: 3, 
        mb: 4,
        pb: 3,
        borderBottom: (theme) => `2px solid ${theme.palette.divider}`,
      }}>
        <Typography 
          variant="h5" 
          sx={{ 
            fontWeight: 800, 
            background: (theme) => theme.custom.gradients.primary,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 0.5,
            letterSpacing: '-0.02em',
          }}
        >
          ⚡ Data Insights
        </Typography>
        <Typography 
          variant="caption" 
          sx={{
            color: 'text.secondary',
            fontWeight: 600,
            fontSize: '0.8125rem',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
          }}
        >
          Analytics Dashboard
        </Typography>
      </Box>

      <Divider sx={{ mx: 2, mb: 2 }} />

      <List sx={{ px: 1 }}>
        <ListItemButton 
          selected={isCurrentPath('/') || isCurrentPath('/dashboard')}
          onClick={() => handleNavigate('/dashboard')}
        >
          <ListItemIcon>
            <Dashboard color={isCurrentPath('/') || isCurrentPath('/dashboard') ? 'primary' : 'inherit'} />
          </ListItemIcon>
          <ListItemText 
            primary="Dashboard" 
            secondary="Main view"
          />
        </ListItemButton>

        <ListItemButton
          selected={isCurrentPath('/api-catalog')}
          onClick={() => handleNavigate('/api-catalog')}
        >
          <ListItemIcon>
            <Api color={isCurrentPath('/api-catalog') ? 'primary' : 'inherit'} />
          </ListItemIcon>
          <ListItemText 
            primary="API Catalog" 
            secondary="Browse APIs"
          />
        </ListItemButton>

        <ListItemButton
          selected={isCurrentPath('/governance')}
          onClick={() => handleNavigate('/governance')}
        >
          <ListItemIcon>
            <DataObject color={isCurrentPath('/governance') ? 'primary' : 'inherit'} />
          </ListItemIcon>
          <ListItemText
            primary="Governance"
            secondary="Metadata layer"
          />
        </ListItemButton>

        <ListItemButton
          selected={isCurrentPath('/sql-workbench')}
          onClick={() => handleNavigate('/sql-workbench')}
        >
          <ListItemIcon>
            <Code color={isCurrentPath('/sql-workbench') ? 'primary' : 'inherit'} />
          </ListItemIcon>
          <ListItemText
            primary="SQL Workbench"
            secondary="Running adhoc query against APIs"
          />
        </ListItemButton>

        <ListItemButton
          selected={isCurrentPath('/research')}
          onClick={() => handleNavigate('/research')}
        >
          <ListItemIcon>
            <Search color={isCurrentPath('/research') ? 'primary' : 'inherit'} />
          </ListItemIcon>
          <ListItemText
            primary="Research"
            secondary="Data exploration"
          />
        </ListItemButton>

        <ListItemButton
          selected={isCurrentPath('/custom-dashboard')}
          onClick={() => handleNavigate('/custom-dashboard')}
        >
          <ListItemIcon>
            <DashboardCustomize color={isCurrentPath('/custom-dashboard') ? 'primary' : 'inherit'} />
          </ListItemIcon>
          <ListItemText
            primary="Custom Dashboard"
            secondary="AI-generated portlets"
          />
        </ListItemButton>

        <ListItemButton>
          <ListItemIcon>
            <Analytics />
          </ListItemIcon>
          <ListItemText 
            primary="Insights" 
            secondary="Explore data"
          />
        </ListItemButton>

        <ListItemButton>
          <ListItemIcon>
            <DataObject />
          </ListItemIcon>
          <ListItemText 
            primary="Datasets" 
            secondary="Upload CSV files"
          />
        </ListItemButton>

        <ListItemButton>
          <ListItemIcon>
            <CloudUpload />
          </ListItemIcon>
          <ListItemText 
            primary="Upload" 
            secondary="New data"
          />
        </ListItemButton>
      </List>

      <Divider sx={{ my: 2 }} />

      <List sx={{ px: 1 }}>
        <ListItem>
          <FormControlLabel
            control={
              <Switch
                checked={theme.mode === 'dark'}
                onChange={toggleThemeMode}
                icon={<Brightness7 />}
                checkedIcon={<Brightness4 />}
              />
            }
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {theme.mode === 'dark' ? <Brightness4 /> : <Brightness7 />}
                <Typography variant="body2">
                  {theme.mode === 'dark' ? 'Dark' : 'Light'} Mode
                </Typography>
              </Box>
            }
          />
        </ListItem>

        <ListItemButton>
          <ListItemIcon>
            <Settings />
          </ListItemIcon>
          <ListItemText 
            primary="Settings" 
            secondary="Preferences"
          />
        </ListItemButton>
      </List>

      <Box sx={{ mt: 'auto', px: 2, pb: 3 }}>
        <Paper 
          sx={{ 
            p: 2.5, 
            background: (theme) => theme.palette.mode === 'light'
              ? 'linear-gradient(135deg, rgba(1, 169, 130, 0.08) 0%, rgba(0, 145, 218, 0.08) 100%)'
              : 'linear-gradient(135deg, rgba(0, 217, 168, 0.15) 0%, rgba(0, 168, 243, 0.15) 100%)',
            border: (theme) => `1px solid ${theme.palette.divider}`,
            borderRadius: 3,
            backdropFilter: 'blur(10px)',
          }}
        >
          <Typography 
            variant="caption" 
            sx={{
              color: 'text.secondary',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontSize: '0.7rem',
            }}
            display="block"
          >
            🔌 System Status
          </Typography>
          
          {/* Main API Health */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1.5 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: healthStatus?.status === 'ok' ? 'success.main' : 'error.main',
                boxShadow: (theme) => healthStatus?.status === 'ok' 
                  ? `0 0 8px ${theme.palette.success.main}`
                  : `0 0 8px ${theme.palette.error.main}`,
                animation: healthStatus?.status === 'ok' ? 'pulse 2s infinite' : 'none',
                '@keyframes pulse': {
                  '0%, 100%': {
                    opacity: 1,
                  },
                  '50%': {
                    opacity: 0.5,
                  },
                },
              }}
            />
            <Typography 
              variant="caption"
              sx={{
                fontWeight: 600,
                fontSize: '0.8125rem',
              }}
            >
              API: {healthStatus?.status === 'ok' ? '✅ Connected' : '❌ Disconnected'}
            </Typography>
          </Box>

          {/* API Catalog Health */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: catalogHealth?.status === 'healthy' ? 'success.main' : 'error.main',
                boxShadow: (theme) => catalogHealth?.status === 'healthy' 
                  ? `0 0 8px ${theme.palette.success.main}`
                  : `0 0 8px ${theme.palette.error.main}`,
                animation: catalogHealth?.status === 'healthy' ? 'pulse 2s infinite' : 'none',
              }}
            />
            <Typography 
              variant="caption"
              sx={{
                fontWeight: 600,
                fontSize: '0.8125rem',
              }}
            >
              Catalog: {catalogHealth?.status === 'healthy' ? '✅ Connected' : '❌ Disconnected'}
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* App Bar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          background: (theme) => theme.palette.mode === 'light'
            ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.9) 100%)'
            : 'linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.9) 100%)',
          backdropFilter: 'blur(20px)',
          borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
          boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 64, sm: 70 } }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="menu"
            onClick={handleDrawerToggle}
            sx={{ 
              mr: 2,
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'rotate(90deg)',
              },
            }}
          >
            <MenuIcon />
          </IconButton>

          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              flexGrow: 1, 
              fontWeight: 700,
              fontSize: '1.25rem',
              letterSpacing: '-0.01em',
            }}
          >
            ⚡ Data Insights Dashboard
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Tooltip title="Refresh Data" arrow>
              <IconButton 
                color="inherit"
                sx={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'rotate(180deg)',
                  },
                }}
              >
                <Refresh />
              </IconButton>
            </Tooltip>

            <Tooltip title={`Switch to ${theme.mode === 'dark' ? 'light' : 'dark'} mode`} arrow>
              <IconButton 
                color="inherit" 
                onClick={toggleThemeMode}
                sx={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'scale(1.1)',
                  },
                }}
              >
                {theme.mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer
        variant="temporary"
        open={sidebarOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile
        }}
        sx={{
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: sidebarWidth,
            borderRight: '1px solid',
            borderRightColor: 'divider',
            backgroundColor: 'background.paper',
          },
        }}
      >
        {sidebarContent}
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 4,
          mt: 8, // Account for app bar height
          background: (theme) => theme.palette.mode === 'light'
            ? 'linear-gradient(to bottom right, #f8fafc 0%, #e0f2f1 50%, #f8fafc 100%)' // HPE Green tint
            : 'linear-gradient(to bottom right, #0f172a 0%, #1a2e2a 50%, #0f172a 100%)', // Dark HPE Green tint
          minHeight: 'calc(100vh - 64px)',
          position: 'relative',
          overflow: 'auto',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: (theme) => theme.palette.mode === 'light'
              ? 'radial-gradient(circle at 20% 50%, rgba(1, 169, 130, 0.08) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(0, 145, 218, 0.08) 0%, transparent 50%)' // HPE Green and Blue
              : 'radial-gradient(circle at 20% 50%, rgba(0, 217, 168, 0.12) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(0, 168, 243, 0.12) 0%, transparent 50%)', // Bright HPE colors
            pointerEvents: 'none',
            animation: 'float 20s ease-in-out infinite',
          },
          '@keyframes float': {
            '0%, 100%': {
              transform: 'translate(0, 0) scale(1)',
            },
            '33%': {
              transform: 'translate(30px, -30px) scale(1.1)',
            },
            '66%': {
              transform: 'translate(-20px, 20px) scale(0.9)',
            },
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};
