import React from 'react';
import { Box, Typography, Avatar, Skeleton } from '@mui/material';
import { Users } from 'lucide-react';
import { useEnhancedTMDbCast } from '../hooks/use-tmdb-cast';

interface CastMember {
  name: string;
  image: string | null;
  character?: string;
}

interface TMDbCastProps {
  tmdbId: string | null;
}

export function TMDbCast({ tmdbId }: TMDbCastProps) {
  const { cast, loading, error, hasImages } = useEnhancedTMDbCast(tmdbId);

  if (loading) {
    return (
      <Box sx={{ 
        backdropFilter: 'blur(4px)', 
        backgroundColor: 'rgba(0, 0, 0, 0.2)', 
        borderRadius: 2, 
        p: 3, 
        border: '1px solid rgba(255, 255, 255, 0.1)' 
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <Users size={20} style={{ color: '#facc15' }} />
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
            Cast
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 1 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Box key={i} sx={{ minWidth: 120, textAlign: 'center' }}>
              <Skeleton 
                variant="circular" 
                sx={{ width: 80, height: 80, mx: 'auto', mb: 1, bgcolor: 'rgba(255, 255, 255, 0.1)' }} 
              />
              <Skeleton 
                variant="text" 
                sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', mb: 0.5 }} 
              />
              <Skeleton 
                variant="text" 
                sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', width: '60%', mx: 'auto' }} 
              />
            </Box>
          ))}
        </Box>
      </Box>
    );
  }

  if (error || !hasImages) {
    return null; // Don't show cast section if no data or images
  }

  return (
    <Box sx={{ 
      backdropFilter: 'blur(4px)', 
      backgroundColor: 'rgba(0, 0, 0, 0.2)', 
      borderRadius: 2, 
      p: 3, 
      border: '1px solid rgba(255, 255, 255, 0.1)' 
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Users size={20} style={{ color: '#facc15' }} />
        <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
          Cast
        </Typography>
      </Box>

      <Box sx={{ 
        display: 'flex', 
        gap: 2, 
        overflowX: 'auto', 
        pb: 1,
        '&::-webkit-scrollbar': {
          height: 8,
        },
        '&::-webkit-scrollbar-track': {
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          borderRadius: 4,
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: 'rgba(255, 255, 255, 0.3)',
          borderRadius: 4,
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.5)',
          },
        },
      }}>
        {cast.map((member: CastMember, index: number) => (
          <Box 
            key={`${member.name}-${index}`}
            sx={{ 
              minWidth: 120, 
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'transform 0.2s ease-in-out',
              '&:hover': {
                transform: 'translateY(-4px)',
              },
            }}
          >
            <Avatar
              src={member.image || undefined}
              alt={member.name}
              sx={{
                width: 80,
                height: 80,
                mx: 'auto',
                mb: 1,
                border: '2px solid rgba(255, 255, 255, 0.2)',
                bgcolor: 'rgba(255, 255, 255, 0.1)',
                fontSize: '1.5rem',
                fontWeight: 'bold',
                color: 'white',
              }}
            >
              {!member.image && member.name.charAt(0)}
            </Avatar>
            
            <Typography 
              variant="body2" 
              sx={{ 
                color: 'white', 
                fontWeight: 600,
                mb: 0.5,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {member.name}
            </Typography>
            
            {member.character && (
              <Typography 
                variant="caption" 
                sx={{ 
                  color: 'rgba(255, 255, 255, 0.6)', 
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  display: 'block'
                }}
              >
                {member.character}
              </Typography>
            )}
          </Box>
        ))}
      </Box>

      {cast.length > 0 && (
        <Typography 
          variant="caption" 
          sx={{ 
            color: 'rgba(255, 255, 255, 0.6)', 
            mt: 2, 
            display: 'block',
            textAlign: 'center'
          }}
        >
          Showing {cast.length} cast members with photos
        </Typography>
      )}
    </Box>
  );
}