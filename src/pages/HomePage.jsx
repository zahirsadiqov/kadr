import { Flame, Clapperboard, Sparkles } from 'lucide-react'
import { Hero } from '../components/home/Hero.jsx'
import { MovieRail } from '../components/home/MovieRail.jsx'
import { trending, films } from '../data/catalog.js'
import { shorts } from '../data/shorts.js'
import { classics } from '../data/classics.js'

export function HomePage({ navigate, latest, highlights }) {
  return (
    <>
      <Hero />
      <div className="container collections">
        {highlights.length > 0 && <MovieRail id="picks" icon={Sparkles} movies={highlights} navigate={navigate} />}
        <MovieRail id="trending" icon={Flame} movies={trending} navigate={navigate} />
        {['Comedy', 'Action', 'Romance'].map(genre => (
          <MovieRail key={genre} id={genre} navigate={navigate}
            movies={films.filter(movie => movie.genres.includes(genre)).slice(0, 14)} />
        ))}
        <MovieRail id="shorts" icon={Clapperboard} movies={shorts} navigate={navigate} />
        <MovieRail id="classics" movies={classics} navigate={navigate} />
        <MovieRail id="Animation" movies={films.filter(movie => movie.genres.includes('Animation'))} navigate={navigate} />
        {latest.length > 0 && <MovieRail id="latest" icon={Sparkles} movies={latest.slice(0, 12)} navigate={navigate} />}
      </div>
    </>
  )
}
