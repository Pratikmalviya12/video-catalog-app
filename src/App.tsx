import { useState, useEffect, lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Badge from '@mui/material/Badge';
import { toast, ToastContainer } from 'react-toastify';
import { SearchInput } from './components/SearchInput';
import { useSearchMoviesTMDB } from './hooks/use-movies';
import { useWatchlist } from './hooks/use-watchlist-store';
import { Movie } from './lib/database';
import { clearOldDatabase, cleanupCache } from './lib/database';
import { Search, Bookmark, Film, ArrowLeft } from 'lucide-react';
import 'react-toastify/dist/ReactToastify.css';

// Lazy load heavy components
const MoviesGrid = lazy(() => import('./components/MoviesGrid').then(module => ({ default: module.MoviesGrid })));
const MovieDetails = lazy(() => import('./components/MovieDetails').then(module => ({ default: module.MovieDetails })));
const WatchlistPage = lazy(() => import('./components/WatchlistPage').then(module => ({ default: module.WatchlistPage })));
const HomePage = lazy(() => import('./components/HomePage'));
const TrendingMovies = lazy(() => import('./components/TrendingMovies').then(module => ({ default: module.TrendingMovies })));

// Create MUI dark theme
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#facc15', // Yellow accent color
      dark: '#f59e0b',
    },
    background: {
      default: '#0a0a0a',
      paper: 'rgba(255, 255, 255, 0.05)',
    },
    text: {
      primary: '#ffffff',
      secondary: 'rgba(255, 255, 255, 0.7)',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)',
          minHeight: '100vh',
        },
      },
    },
  },
});

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        // Don't retry if it's a 4xx error (client error)
        if (error?.status >= 400 && error?.status < 500) {
          return false;
        }
        return failureCount < 3;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    },
  },
});

type ViewState = 
  | { type: 'home' }
  | { type: 'movie-details'; imdbID: string }
  | { type: 'watchlist' };

function AppContent() {
  const [viewState, setViewState] = useState<ViewState>({ type: 'home' });
  const [searchQuery, setSearchQuery] = useState('');

  // Get watchlist count
  const { data: watchlistItems = [] } = useWatchlist();
  const watchlistCount = watchlistItems.length;

  // Clear old database on app start and setup cache cleanup
  useEffect(() => {
    clearOldDatabase();
    
    // Clean up cache every hour
    const cleanupInterval = setInterval(() => {
      cleanupCache();
    }, 60 * 60 * 1000); // 1 hour

    // Cleanup on unmount
    return () => clearInterval(cleanupInterval);
  }, []);

  // Search movies
  const searchMoviesQuery = useSearchMoviesTMDB(searchQuery);
  
  // Get the current query based on search state
  const getCurrentQuery = () => {
    if (searchQuery.trim().length > 2) {
      return searchMoviesQuery;
    }
    return { isLoading: false, isError: false, error: null };
  };

  const currentQuery = getCurrentQuery();
  const movies = searchQuery.trim().length > 2 
    ? (searchMoviesQuery.data as any)?.pages?.flatMap((page: any) => page.Search) || []
    : [];

  const handleMovieClick = (movie: Movie) => {
    setViewState({ type: 'movie-details', imdbID: movie.imdbID });
  };

  const handleMovieSelect = (movie: Movie) => {
    setViewState({ type: 'movie-details', imdbID: movie.imdbID });
  };

  const handleBackToHome = () => {
    setViewState({ type: 'home' });
  };

  const handleShowWatchlist = () => {
    setViewState({ type: 'watchlist' });
  };

  if (viewState.type === 'movie-details') {
    return (
      <Box sx={{ minHeight: '100vh' }}>
        <Suspense fallback={
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
            <Typography variant="h6" sx={{ color: 'white' }}>Loading...</Typography>
          </Box>
        }>
          <MovieDetails
            imdbID={viewState.imdbID}
            onBack={handleBackToHome}
          />
          <TrendingMovies onMovieClick={handleMovieSelect} />
        </Suspense>
      </Box>
    );
  }

  if (viewState.type === 'watchlist') {
    return (
      <Box sx={{ minHeight: '100vh' }}>
        <Box sx={{ maxWidth: '1200px', mx: 'auto', px: 2, py: 4 }}>
          <Box sx={{ mb: 3 }}>
            <Button 
              variant="text" 
              onClick={handleBackToHome}
              startIcon={<ArrowLeft size={16} />}
              sx={{ 
                color: 'rgba(255, 255, 255, 0.7)', 
                '&:hover': { 
                  color: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)' 
                } 
              }}
            >
              Back to Movies
            </Button>
          </Box>
          <Suspense fallback={
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '30vh' }}>
              <Typography variant="h6" sx={{ color: 'white' }}>Loading watchlist...</Typography>
            </Box>
          }>
            <WatchlistPage onMovieClick={handleMovieClick} />
          </Suspense>
        </Box>
      </Box>
    );
  }

  const isSearching = searchQuery.trim().length > 2;
  const showResults = isSearching ? (searchMoviesQuery.data as any)?.pages?.length > 0 : true;

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto', px: 2, py: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Film size={32} style={{ color: '#facc15' }} />
              <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold' }}>
                Movie Catalog
              </Typography>
            </Box>
            <Badge 
              badgeContent={watchlistCount} 
              color="primary"
              sx={{
                '& .MuiBadge-badge': {
                  backgroundColor: '#facc15',
                  color: '#000',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  minWidth: '20px',
                  height: '20px',
                },
              }}
            >
              <Button
                variant="outlined"
                onClick={handleShowWatchlist}
                startIcon={<Bookmark size={16} />}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                  },
                }}
              >
                Watchlist
              </Button>
            </Badge>
          </Box>

          {/* Search */}
          <Box sx={{ maxWidth: '400px' }}>
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search for movies... (min 3 characters)"
            />
          </Box>

          {/* Instructions */}
          {!isSearching && (
            <Alert 
              severity="info" 
              sx={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.05)', 
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 2,
                backdropFilter: 'blur(4px)',
                '& .MuiAlert-message': {
                  color: 'rgba(255, 255, 255, 0.7)',
                },
                '& .MuiAlert-icon': {
                  color: '#facc15',
                },
              }}
            >
              Start typing to search for movies, or browse some featured titles below.
            </Alert>
          )}

          {/* Search results header */}
          {isSearching && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Search size={20} style={{ color: 'rgba(255, 255, 255, 0.7)' }} />
              <Typography variant="h6" sx={{ color: 'white' }}>
                Search results for "{searchQuery}"
                {(searchMoviesQuery.data as any)?.pages?.[0]?.totalResults && (
                  <Typography component="span" sx={{ color: 'rgba(255, 255, 255, 0.7)', ml: 1 }}>
                    ({parseInt((searchMoviesQuery.data as any).pages[0].totalResults).toLocaleString()} results)
                  </Typography>
                )}
              </Typography>
            </Box>
          )}

          {/* Featured movies header */}
          {!isSearching && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Film size={20} style={{ color: 'rgba(255, 255, 255, 0.7)' }} />
              <Typography variant="h6" sx={{ color: 'white' }}>
                Browse Movies
              </Typography>
            </Box>
          )}
        </Box>

        {/* Content */}
        {isSearching ? (
          <Suspense fallback={
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '30vh' }}>
              <Typography variant="h6" sx={{ color: 'white' }}>Loading movies...</Typography>
            </Box>
          }>
            <MoviesGrid
              movies={movies}
              isLoading={currentQuery.isLoading}
              isError={currentQuery.isError}
              error={currentQuery.error}
              hasNextPage={(searchMoviesQuery as any).hasNextPage}
              isFetchingNextPage={(searchMoviesQuery as any).isFetchingNextPage}
              fetchNextPage={(searchMoviesQuery as any).fetchNextPage}
              onMovieClick={handleMovieClick}
            />
          </Suspense>
        ) : (
          <Suspense fallback={
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '30vh' }}>
              <Typography variant="h6" sx={{ color: 'white' }}>Loading...</Typography>
            </Box>
          }>
            <HomePage onMovieClick={handleMovieClick} />
          </Suspense>
        )}
      </Box>
    </Box>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={darkTheme}>
        <CssBaseline />
        <AppContent />
        <ToastContainer 
          position="top-right" 
          theme="dark" 
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </ThemeProvider>
    </QueryClientProvider>
  );
}