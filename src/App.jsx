import { Header } from './components/layout/Header.jsx'
import { MovieDialog } from './components/movies/MovieDialog.jsx'
import { AccountDialog } from './components/account/AccountDialog.jsx'
import { AdminPage } from './pages/AdminPage.jsx'
import { useLibrary } from './context/Library.jsx'
import { useRoute } from './hooks/useRoute.js'
import { useMovies } from './hooks/useMovies.js'
import { HomePage } from './pages/HomePage.jsx'
import { CatalogPage } from './pages/CatalogPage.jsx'
import { SearchPage } from './pages/SearchPage.jsx'
import { localCatalog } from './data/catalog.js'
import { uniqueMovies } from './utils/movies.js'
import './styles/account.css'

export default function App() {
  const { selection, t, picks, form, notice } = useLibrary()
  const navigation = useRoute()
  const { route, query, navigate } = navigation
  const online = useMovies()
  const catalog = uniqueMovies(localCatalog, online.data)
  const highlights = picks.map(id => localCatalog.find(movie => movie.id === id)).filter(Boolean)
  const latest = catalog.filter(movie => Number(movie.year) >= new Date().getFullYear() - 1)
    .sort((a, b) => Number(b.year) - Number(a.year))

  return (
    <>
      <Header {...navigation} />
      <main>
        {query.trim() ? <SearchPage query={query.trim()} catalog={catalog} navigate={navigate} />
          : route === 'home' ? <HomePage navigate={navigate} latest={latest} highlights={highlights} />
            : route === 'admin' ? <AdminPage navigate={navigate} />
              : <CatalogPage route={route} navigate={navigate} catalog={catalog} latest={latest}
                online={online} highlights={highlights} />}
      </main>
      <footer className="container">
        <span>© Kadr</span>
        <span>{t.source} · <a href="https://www.stremio.com/" target="_blank" rel="noreferrer">Cinemeta</a>
          {' · '}<a href="https://studio.blender.org/films/" target="_blank" rel="noreferrer">Blender Studio</a></span>
      </footer>
      {selection && <MovieDialog selection={selection} />}
      {form && <AccountDialog key={form.mode} navigate={navigate} />}
      {notice && <div className="account-toast" role="status">{t.account[notice] || t.account.serverError}</div>}
    </>
  )
}
