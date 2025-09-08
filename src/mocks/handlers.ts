import { http, HttpResponse } from 'msw';
import { Movie, MovieDetails } from '../lib/database';

// Mock OMDB data
const mockMovies: Movie[] = [
  {
    imdbID: "tt0468569",
    Title: "The Dark Knight",
    Year: "2008",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg"
  },
  {
    imdbID: "tt1375666",
    Title: "Inception",
    Year: "2010",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg"
  },
  {
    imdbID: "tt0848228",
    Title: "The Avengers",
    Year: "2012",
    Type: "movie",
    Poster: "https://m.media-amazon.com/images/M/MV5BNDYxNjQyMjAtNTdiOS00NGYwLWFmNTAtNThmYjU5ZGI2YTI1XkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg"
  }
];

const mockMovieDetails: Record<string, MovieDetails> = {
  "tt0468569": {
    Title: "The Dark Knight",
    Year: "2008",
    Rated: "PG-13",
    Released: "18 Jul 2008",
    Runtime: "152 min",
    Genre: "Action, Crime, Drama",
    Director: "Christopher Nolan",
    Writer: "Jonathan Nolan, Christopher Nolan, David S. Goyer",
    Actors: "Christian Bale, Heath Ledger, Aaron Eckhart",
    Plot: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    Language: "English",
    Country: "USA",
    Awards: "Won 2 Oscars. 159 wins & 163 nominations total",
    Poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg",
    Ratings: [
      { Source: "Internet Movie Database", Value: "9.0/10" },
      { Source: "Rotten Tomatoes", Value: "94%" },
      { Source: "Metacritic", Value: "84/100" }
    ],
    Metascore: "84",
    imdbRating: "9.0",
    imdbVotes: "2,600,000",
    imdbID: "tt0468569",
    Type: "movie",
    DVD: "09 Dec 2008",
    BoxOffice: "$534,858,444",
    Production: "Warner Bros. Pictures",
    Website: "http://thedarkknight.warnerbros.com/",
    Response: "True"
  },
  "tt1375666": {
    Title: "Inception",
    Year: "2010",
    Rated: "PG-13",
    Released: "16 Jul 2010",
    Runtime: "148 min",
    Genre: "Action, Sci-Fi, Thriller",
    Director: "Christopher Nolan",
    Writer: "Christopher Nolan",
    Actors: "Leonardo DiCaprio, Marion Cotillard, Tom Hardy",
    Plot: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.",
    Language: "English, Japanese, French",
    Country: "USA, UK",
    Awards: "Won 4 Oscars. 157 wins & 220 nominations total",
    Poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg",
    Ratings: [
      { Source: "Internet Movie Database", Value: "8.8/10" },
      { Source: "Rotten Tomatoes", Value: "87%" },
      { Source: "Metacritic", Value: "74/100" }
    ],
    Metascore: "74",
    imdbRating: "8.8",
    imdbVotes: "2,300,000",
    imdbID: "tt1375666",
    Type: "movie",
    DVD: "07 Dec 2010",
    BoxOffice: "$292,587,330",
    Production: "Warner Bros. Pictures",
    Website: "https://www.inceptionmovie.com/",
    Response: "True"
  }
};

export const handlers = [
  // OMDB Search movies
  http.get('https://www.omdbapi.com/', ({ request }) => {
    const url = new URL(request.url);
    const searchQuery = url.searchParams.get('s');
    const page = parseInt(url.searchParams.get('page') || '1');
    const imdbID = url.searchParams.get('i');
    
    // Movie details request
    if (imdbID) {
      const movie = mockMovieDetails[imdbID];
      if (!movie) {
        return HttpResponse.json({
          Response: "False",
          Error: "Movie not found!"
        });
      }
      return HttpResponse.json(movie);
    }
    
    // Search request
    if (searchQuery) {
      const filteredMovies = mockMovies.filter(movie =>
        movie.Title.toLowerCase().includes(searchQuery.toLowerCase())
      );

      if (filteredMovies.length === 0) {
        return HttpResponse.json({
          Response: "False",
          Error: "Movie not found!"
        });
      }

      return HttpResponse.json({
        Search: filteredMovies,
        totalResults: filteredMovies.length.toString(),
        Response: "True"
      });
    }

    // Default response for featured movies (simulate search for "Batman")
    return HttpResponse.json({
      Search: mockMovies,
      totalResults: mockMovies.length.toString(),
      Response: "True"
    });
  })
];