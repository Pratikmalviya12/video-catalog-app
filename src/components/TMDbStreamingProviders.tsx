import { Box, Typography } from '@mui/material';
import { Tv, ExternalLink, Heart, Monitor, Play, Wallet } from 'lucide-react';
import { 
  SiNetflix, 
  SiAmazonprime, 
  SiHbo, 
  SiAppletv, 
  SiParamountplus, 
  SiYoutube, 
  SiApple, 
  SiGoogleplay,
  SiShowtime,
  SiStarz,
  SiCrunchyroll
} from 'react-icons/si';
import { useTMDbStreaming, TMDbStreamingProvider } from '../hooks/use-tmdb-streaming';

interface TMDbStreamingProvidersProps {
  tmdbId: number;
  region?: string;
  movieTitle?: string;
}

// Component to render the appropriate streaming service icon
const StreamingIcon = ({ providerName, size = 24 }: { providerName: string; size?: number }) => {
  const name = providerName.toLowerCase();
  const iconProps = { size, style: { width: '100%', height: '100%' } };
  
  if (name.includes('netflix')) return <SiNetflix {...iconProps} />;
  if (name.includes('amazon') || name.includes('prime')) return <SiAmazonprime {...iconProps} />;
  if (name.includes('hbo') || name.includes('max')) return <SiHbo {...iconProps} />;
  if (name.includes('apple')) return <SiAppletv {...iconProps} />;
  if (name.includes('paramount')) return <SiParamountplus {...iconProps} />;
  if (name.includes('youtube')) return <SiYoutube {...iconProps} />;
  if (name.includes('google')) return <SiGoogleplay {...iconProps} />;
  if (name.includes('showtime')) return <SiShowtime {...iconProps} />;
  if (name.includes('starz')) return <SiStarz {...iconProps} />;
  if (name.includes('crunchyroll')) return <SiCrunchyroll {...iconProps} />;
  
  return <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{providerName.charAt(0).toUpperCase()}</span>;
};

// Get brand colors for streaming services
const getBrandColors = (providerName: string) => {
  const name = providerName.toLowerCase();
  
  if (name.includes('netflix')) return { backgroundColor: '#E50914', color: 'white' };
  if (name.includes('hulu')) return { backgroundColor: '#1CE783', color: 'white' };
  if (name.includes('amazon') || name.includes('prime')) return { backgroundColor: '#00A8E1', color: 'white' };
  if (name.includes('disney')) return { backgroundColor: '#113CCF', color: 'white' };
  if (name.includes('hbo') || name.includes('max')) return { backgroundColor: '#000000', color: 'white' };
  if (name.includes('apple')) return { backgroundColor: '#000000', color: 'white' };
  if (name.includes('paramount')) return { backgroundColor: '#0F4C99', color: 'white' };
  if (name.includes('peacock')) return { backgroundColor: '#00A8CC', color: 'white' };
  if (name.includes('youtube')) return { backgroundColor: '#FF0000', color: 'white' };
  if (name.includes('vudu')) return { backgroundColor: '#3B82F6', color: 'white' };
  if (name.includes('showtime')) return { backgroundColor: '#D32F2F', color: 'white' };
  if (name.includes('starz')) return { backgroundColor: '#000000', color: 'white' };
  if (name.includes('google')) return { backgroundColor: '#4285F4', color: 'white' };
  
  return { backgroundColor: '#6B7280', color: 'white' };
};

// Function to generate streaming service URLs
const getStreamingURL = (providerName: string, movieTitle?: string) => {
  const encodedTitle = encodeURIComponent(movieTitle || '');
  const name = providerName.toLowerCase();
  
  // Map known streaming services to their search URLs
  if (name.includes('netflix')) {
    return `https://www.netflix.com/search?q=${encodedTitle}`;
  }
  if (name.includes('amazon') || name.includes('prime')) {
    return `https://www.amazon.com/s?k=${encodedTitle}&i=instant-video`;
  }
  if (name.includes('hbo') || name.includes('max')) {
    return `https://play.hbomax.com/search?q=${encodedTitle}`;
  }
  if (name.includes('apple')) {
    return `https://tv.apple.com/search?term=${encodedTitle}`;
  }
  if (name.includes('disney')) {
    return `https://www.disneyplus.com/search?q=${encodedTitle}`;
  }
  if (name.includes('hulu')) {
    return `https://www.hulu.com/search?q=${encodedTitle}`;
  }
  if (name.includes('paramount')) {
    return `https://www.paramountplus.com/search/?query=${encodedTitle}`;
  }
  if (name.includes('peacock')) {
    return `https://www.peacocktv.com/search?q=${encodedTitle}`;
  }
  if (name.includes('youtube')) {
    return `https://www.youtube.com/results?search_query=${encodedTitle}`;
  }
  if (name.includes('google')) {
    return `https://play.google.com/store/search?q=${encodedTitle}&c=movies`;
  }
  if (name.includes('vudu')) {
    return `https://www.vudu.com/content/movies/search?query=${encodedTitle}`;
  }
  
  // For unknown providers, create a generic Google search
  return `https://www.google.com/search?q=${encodedTitle}+${encodeURIComponent(providerName)}+streaming`;
};

const ProviderCard = ({ provider, type, movieTitle }: { provider: TMDbStreamingProvider; type: string; movieTitle?: string }) => {
  const colors = {
    subscription: { bg: 'rgba(255, 255, 255, 0.05)', border: 'rgba(255, 255, 255, 0.2)', hoverBg: 'rgba(255, 255, 255, 0.1)' },
    free: { bg: 'rgba(74, 222, 128, 0.1)', border: 'rgba(74, 222, 128, 0.3)', hoverBg: 'rgba(74, 222, 128, 0.2)' },
    rent: { bg: 'rgba(251, 191, 36, 0.1)', border: 'rgba(251, 191, 36, 0.3)', hoverBg: 'rgba(251, 191, 36, 0.2)' },
    buy: { bg: 'rgba(168, 85, 247, 0.1)', border: 'rgba(168, 85, 247, 0.3)', hoverBg: 'rgba(168, 85, 247, 0.2)' }
  };

  const typeColors = colors[type as keyof typeof colors] || colors.subscription;

  return (
    <Box
      onClick={() => {
        const url = getStreamingURL(provider.provider_name, movieTitle);
        window.open(url, '_blank', 'noopener,noreferrer');
      }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: 2,
        minWidth: 200,
        backgroundColor: typeColors.bg,
        borderRadius: 2,
        border: `1px solid ${typeColors.border}`,
        cursor: 'pointer',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          backgroundColor: typeColors.hoverBg,
          borderColor: typeColors.border.replace('0.3', '0.5'),
          transform: 'translateY(-2px)',
        },
      }}
    >
      <Box
        sx={{ 
          width: 48, 
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          ...getBrandColors(provider.provider_name)
        }}
      >
        <StreamingIcon providerName={provider.provider_name} size={32} />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Typography variant="body1" sx={{ color: 'white', fontWeight: 600 }}>
          {provider.provider_name}
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', textTransform: 'capitalize' }}>
          {type === 'subscription' ? 'Subscription' : type}
        </Typography>
      </Box>
      <ExternalLink size={16} style={{ color: 'rgba(255, 255, 255, 0.7)' }} />
    </Box>
  );
};

export function TMDbStreamingProviders({ tmdbId, region = 'US', movieTitle }: TMDbStreamingProvidersProps) {
  const { data: providers, isLoading, error } = useTMDbStreaming(tmdbId.toString(), region);

  if (isLoading) {
    return (
      <Box sx={{ 
        backdropFilter: 'blur(4px)', 
        backgroundColor: 'rgba(0, 0, 0, 0.2)', 
        borderRadius: 2, 
        p: 3, 
        border: '1px solid rgba(255, 255, 255, 0.1)' 
      }}>
        <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
          Where to Watch
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
          Checking streaming availability...
        </Typography>
      </Box>
    );
  }

  if (error || !providers) {
    return (
      <Box sx={{ 
        backdropFilter: 'blur(4px)', 
        backgroundColor: 'rgba(0, 0, 0, 0.2)', 
        borderRadius: 2, 
        p: 3, 
        border: '1px solid rgba(255, 255, 255, 0.1)' 
      }}>
        <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
          Where to Watch
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 2 }}>
          Streaming information not available for this title
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
          Powered by TMDb & JustWatch
        </Typography>
      </Box>
    );
  }

  const hasAnyProviders = providers?.subscription?.length || providers?.rent?.length || providers?.buy?.length || providers?.free?.length;

  if (!hasAnyProviders) {
    return (
      <Box sx={{ 
        backdropFilter: 'blur(4px)', 
        backgroundColor: 'rgba(0, 0, 0, 0.2)', 
        borderRadius: 2, 
        p: 3, 
        border: '1px solid rgba(255, 255, 255, 0.1)' 
      }}>
        <Typography variant="h6" sx={{ color: 'white', mb: 2 }}>
          Where to Watch
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.7)', mb: 2 }}>
          No streaming options available in {region}
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
          Powered by TMDb & JustWatch
        </Typography>
      </Box>
    );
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
        <Tv size={20} style={{ color: '#facc15' }} />
        <Typography variant="h6" sx={{ color: 'white', fontWeight: 600 }}>
          Where to Watch
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.5)', ml: 'auto' }}>
          Powered by TMDb & JustWatch
        </Typography>
      </Box>

      {/* Free Services */}
      {providers.free && providers.free.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Heart size={16} style={{ color: '#4ade80' }} />
            <Typography variant="subtitle2" sx={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 600 }}>
              Free with Ads
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {providers.free.map((provider: TMDbStreamingProvider, index: number) => (
              <ProviderCard key={`free-${provider.provider_id}-${index}`} provider={provider} type="free" movieTitle={movieTitle} />
            ))}
          </Box>
        </Box>
      )}

      {/* Streaming Services */}
      {providers.subscription && providers.subscription.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Monitor size={16} style={{ color: '#facc15' }} />
            <Typography variant="subtitle2" sx={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 600 }}>
              Subscription
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {providers.subscription.map((provider: TMDbStreamingProvider, index: number) => (
              <ProviderCard key={`subscription-${provider.provider_id}-${index}`} provider={provider} type="subscription" movieTitle={movieTitle} />
            ))}
          </Box>
        </Box>
      )}

      {/* Rental Services */}
      {providers.rent && providers.rent.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Play size={16} style={{ color: '#fbbf24' }} />
            <Typography variant="subtitle2" sx={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 600 }}>
              Rent
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {providers.rent.map((provider: TMDbStreamingProvider, index: number) => (
              <ProviderCard key={`rent-${provider.provider_id}-${index}`} provider={provider} type="rent" movieTitle={movieTitle} />
            ))}
          </Box>
        </Box>
      )}

      {/* Purchase Options */}
      {providers.buy && providers.buy.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Wallet size={16} style={{ color: '#a855f7' }} />
            <Typography variant="subtitle2" sx={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 600 }}>
              Buy
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {providers.buy.map((provider: TMDbStreamingProvider, index: number) => (
              <ProviderCard key={`buy-${provider.provider_id}-${index}`} provider={provider} type="buy" movieTitle={movieTitle} />
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}