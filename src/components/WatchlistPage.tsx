import { Bookmark, Trash2 } from 'lucide-react';
import { Button, Card, CardContent, Chip, Box, Typography, IconButton, Skeleton } from '@mui/material';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useWatchlist, useRemoveFromWatchlist } from '../hooks/use-watchlist-store';
import { tmdbApi } from '../hooks/use-movies';
import { Movie } from '../lib/database';

interface WatchlistPageProps {
  onMovieClick: (movie: Movie) => void;
}

export function WatchlistPage({ onMovieClick }: WatchlistPageProps) {
  const { data: watchlistItems = [], isLoading } = useWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();

  const handleRemove = (imdbID: string, movieTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Remove "${movieTitle}" from your watchlist?`)) {
      removeFromWatchlist.mutate(imdbID);
    }
  };

  // Convert MovieDetails to Movie for the onClick handler
  const convertToMovie = (movieDetails: any): Movie => ({
    imdbID: movieDetails.imdbID,
    Title: movieDetails.Title,
    Year: movieDetails.Year,
    Type: movieDetails.Type,
    Poster: movieDetails.Poster
  });

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Bookmark size={32} style={{ color: '#facc15' }} />
          <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold' }}>
            My Watchlist
          </Typography>
        </Box>
        
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, 
          gap: 3 
        }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Box 
              key={i} 
              sx={{ 
                display: 'flex', 
                gap: 2, 
                p: 3, 
                backgroundColor: 'rgba(255, 255, 255, 0.05)', 
                borderRadius: 2, 
                border: '1px solid rgba(255, 255, 255, 0.1)' 
              }}
            >
              <Skeleton 
                variant="rectangular" 
                sx={{ width: 96, height: 144, borderRadius: 1, backgroundColor: 'rgba(255, 255, 255, 0.1)' }} 
              />
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Skeleton variant="text" sx={{ height: 24, width: '75%', backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />
                <Skeleton variant="text" sx={{ height: 16, width: '50%', backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />
                <Skeleton variant="text" sx={{ height: 16, width: '100%', backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />
                <Skeleton variant="text" sx={{ height: 16, width: '66%', backgroundColor: 'rgba(255, 255, 255, 0.1)' }} />
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    );
  }

  if (watchlistItems.length === 0) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Bookmark size={32} style={{ color: '#facc15' }} />
          <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold' }}>
            My Watchlist
          </Typography>
        </Box>
        
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          py: 10, 
          gap: 3 
        }}>
          <Box sx={{ 
            width: 96, 
            height: 96, 
            borderRadius: '50%', 
            backgroundColor: 'rgba(255, 255, 255, 0.05)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            <Bookmark size={48} style={{ color: 'rgba(255, 255, 255, 0.7)' }} />
          </Box>
          <Box sx={{ textAlign: 'center', maxWidth: '400px' }}>
            <Typography variant="h5" sx={{ color: 'white', fontWeight: 600, mb: 1 }}>
              Your watchlist is empty
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              Start adding movies you want to watch later by clicking the "+" button on any movie card.
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Bookmark size={32} style={{ color: '#facc15' }} />
          <Typography variant="h3" sx={{ color: 'white', fontWeight: 'bold' }}>
            My Watchlist
          </Typography>
          <Chip 
            label={watchlistItems.length}
            size="small"
            sx={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.1)', 
              color: 'white', 
              border: 'none',
              fontSize: '1.125rem',
              px: 1.5,
              py: 0.5
            }}
          />
        </Box>
      </Box>

      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, 
        gap: 3 
      }}>
        {watchlistItems.map((item) => (
          <Card 
            key={item.imdbID} 
            onClick={() => onMovieClick(convertToMovie(item.movie))}
            sx={{
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(4px)',
              '&:hover': {
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.3)',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              },
              '& .delete-button': {
                opacity: 0,
                transition: 'opacity 0.3s ease',
              },
              '&:hover .delete-button': {
                opacity: 1,
              },
              '& .movie-image': {
                transition: 'transform 0.3s ease',
              },
              '&:hover .movie-image': {
                transform: 'scale(1.05)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Box sx={{ flexShrink: 0 }}>
                  <Box sx={{ width: 96, height: 144, overflow: 'hidden', borderRadius: 2, boxShadow: 2 }}>
                    <ImageWithFallback
                      src={tmdbApi.getPosterUrl(item.movie.Poster) || ''}
                      alt={`${item.movie.Title} poster`}
                      className="movie-image"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Box>
                </Box>
                
                <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Typography 
                    variant="h6" 
                    component="h3"
                    sx={{ 
                      color: 'white',
                      fontWeight: 600,
                      lineHeight: 1.3,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      transition: 'color 0.3s ease',
                    }}
                  >
                    {item.movie.Title}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Chip 
                      label={item.movie.Year}
                      variant="outlined" 
                      size="small"
                      sx={{ borderColor: 'rgba(255, 255, 255, 0.3)', color: 'white' }}
                    />
                    {item.movie.Rated && item.movie.Rated !== 'N/A' && (
                      <Chip 
                        label={item.movie.Rated}
                        size="small"
                        sx={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', border: 'none' }}
                      />
                    )}
                    {item.movie.imdbRating && item.movie.imdbRating !== 'N/A' && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography variant="body2" sx={{ color: '#facc15' }}>★</Typography>
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                          {item.movie.imdbRating}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {item.movie.Genre && item.movie.Genre !== 'N/A' && (
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                      {tmdbApi.getGenresArray(item.movie.Genre).slice(0, 2).join(', ')}
                    </Typography>
                  )}

                  {item.movie.Plot && item.movie.Plot !== 'N/A' && (
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: 'rgba(255, 255, 255, 0.7)',
                        lineHeight: 1.5,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.movie.Plot}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 1 }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                      Added {(() => {
                        const addedDate = new Date(item.addedAt);
                        return addedDate.toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          year: addedDate.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
                        });
                      })()}
                    </Typography>
                    
                    <IconButton
                      size="small"
                      className="delete-button"
                      onClick={(e) => handleRemove(item.movie.imdbID, item.movie.Title, e)}
                      disabled={removeFromWatchlist.isPending}
                      aria-label={`Remove ${item.movie.Title} from watchlist`}
                      sx={{
                        width: 32,
                        height: 32,
                        color: '#f87171',
                        '&:hover': {
                          backgroundColor: 'rgba(248, 113, 113, 0.2)',
                          color: '#fca5a5',
                        },
                      }}
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}