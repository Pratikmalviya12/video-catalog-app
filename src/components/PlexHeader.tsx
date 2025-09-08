import { Search, Home, Tv, Play, Compass, User, Cast, Smartphone } from 'lucide-react';
import { AppBar, Toolbar, Box, Typography, Button, TextField, InputAdornment, IconButton } from '@mui/material';

interface PlexHeaderProps {
  onSearchChange: (value: string) => void;
  searchValue: string;
  onNavigate: (section: string) => void;
  currentSection?: string;
}

export function PlexHeader({ onSearchChange, searchValue, onNavigate, currentSection = 'home' }: PlexHeaderProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'live-tv', label: 'Live TV', icon: Tv },
    { id: 'on-demand', label: 'On Demand', icon: Play },
    { id: 'discover', label: 'Discover', icon: Compass },
  ];

  return (
    <AppBar 
      position="sticky" 
      sx={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
        {/* Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexGrow: 1 }}>
          <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', color: 'white' }}>
            plex
          </Typography>
          
          {/* Navigation */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2 }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              return (
                <Button
                  key={item.id}
                  startIcon={<Icon size={16} />}
                  onClick={() => onNavigate(item.id)}
                  sx={{
                    color: isActive ? 'white' : 'rgba(255, 255, 255, 0.7)',
                    backgroundColor: isActive ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                    '&:hover': {
                      color: 'white',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    },
                    textTransform: 'none',
                    fontSize: '0.875rem',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>
        </Box>

        {/* Search and Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Search */}
          <Box sx={{ display: { xs: 'none', sm: 'block' }, width: 256 }}>
            <TextField
              type="text"
              placeholder="Search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} style={{ color: 'rgba(255, 255, 255, 0.7)' }} />
                  </InputAdornment>
                ),
                sx: {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '8px',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  },
                  '&.Mui-focused': {
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  },
                  '& .MuiInputBase-input::placeholder': {
                    color: 'rgba(255, 255, 255, 0.7)',
                    opacity: 1,
                  },
                },
              }}
              variant="outlined"
            />
          </Box>

          {/* Action buttons */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              sx={{
                color: 'rgba(255, 255, 255, 0.7)',
                '&:hover': {
                  color: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              <Cast size={16} />
            </IconButton>
            <IconButton
              sx={{
                color: 'rgba(255, 255, 255, 0.7)',
                '&:hover': {
                  color: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              <Smartphone size={16} />
            </IconButton>
            <Button
              variant="contained"
              size="small"
              sx={{
                backgroundColor: 'primary.main',
                color: 'white',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
                textTransform: 'none',
                px: 2,
              }}
            >
              Sign In
            </Button>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}