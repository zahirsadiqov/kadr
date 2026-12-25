// Original silent versions on Wikimedia Commons. Durations match the linked copies.
const catalog = [
  {
    id: 'tt0017925', title: 'The General', year: '1926', minutes: 76, rating: '8.1',
    genres: ['Action', 'Comedy', 'Adventure'], director: 'Clyde Bruckman, Buster Keaton',
    cast: 'Buster Keaton, Marion Mack, Glen Cavender', file: 'e/ee/The_General_(1926).webm',
  },
  {
    id: 'tt0011439', title: 'The Mark of Zorro', year: '1920', minutes: 102, rating: '7.1',
    genres: ['Adventure', 'Romance', 'Action'], director: 'Fred Niblo',
    cast: 'Douglas Fairbanks, Marguerite De La Motte, Noah Beery', file: '7/78/The_Mark_of_Zorro_1920.webm',
  },
  {
    id: 'tt0016332', title: 'Seven Chances', year: '1925', minutes: 57, rating: '7.8',
    genres: ['Comedy', 'Romance'], director: 'Buster Keaton',
    cast: 'Buster Keaton, Ruth Dwyer, T. Roy Barnes', file: '4/46/Seven_Chances_(1925).webm',
  },
  {
    id: 'tt0016654', title: 'The Black Pirate', year: '1926', minutes: 95, rating: '7.0',
    genres: ['Adventure', 'Action'], director: 'Albert Parker',
    cast: 'Douglas Fairbanks, Billie Dove, Tempe Pigott', file: '8/83/The_Black_Pirate_(1926).webm',
  },
  {
    id: 'tt0015324', title: 'Sherlock Jr.', year: '1924', minutes: 45, rating: '8.1',
    genres: ['Comedy', 'Romance', 'Action'], director: 'Buster Keaton',
    cast: 'Buster Keaton, Kathryn McGuire, Joe Keaton', file: 'f/fb/Sherlock_Jr.(1924).webm',
  },
  {
    id: 'tt0014341', title: 'Our Hospitality', year: '1923', minutes: 74, rating: '7.7',
    genres: ['Comedy', 'Romance', 'Thriller'], director: 'John G. Blystone, Buster Keaton',
    cast: 'Buster Keaton, Natalie Talmadge, Joe Keaton', file: '1/14/Our_Hospitality_(1923).webm',
  },
]

export const classics = catalog.map(({ file, ...movie }) => ({
  ...movie,
  poster: '/images/posters/' + movie.id + '.jpg',
  source: 'https://commons.wikimedia.org/wiki/File:' + file.split('/').at(-1),
  stream: 'https://upload.wikimedia.org/wikipedia/commons/' + file,
}))
