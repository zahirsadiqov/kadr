import { Results } from '../components/movies/Results.jsx'
import { useLibrary } from '../context/Library.jsx'
import { useMovies } from '../hooks/useMovies.js'
import { searchLocal, uniqueMovies } from '../utils/movies.js'

export function SearchPage({ query, catalog, navigate }) {
  const { t, favorites } = useLibrary()
  const request = useMovies(query)
  const local = searchLocal(uniqueMovies(catalog, favorites), query)
  const results = uniqueMovies(local, request.data)
  return <Results movies={results} title={t.results} request={request} navigate={navigate} />
}
