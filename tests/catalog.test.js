import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { localCatalog, featured, films, genres } from '../src/data/catalog.js'
import { shorts } from '../src/data/shorts.js'
import { classics } from '../src/data/classics.js'
import { stories } from '../src/i18n/stories.js'
import az from '../src/i18n/az.js'
import ru from '../src/i18n/ru.js'
import en from '../src/i18n/en.js'
import { searchLocal, uniqueMovies, formatRuntime } from '../src/utils/movies.js'
import { parseMovie } from '../src/services/cinemeta.js'
import { localCharacters } from '../src/data/characters.js'
import { matchCharacters } from '../src/services/characters.js'
import azAccount from '../src/i18n/account/az.js'
import enAccount from '../src/i18n/account/en.js'
import ruAccount from '../src/i18n/account/ru.js'

test('Local movies have posters, playable links and complete translations', () => {
  assert.equal(new Set(localCatalog.map(movie => movie.id)).size, localCatalog.length)
  for (const movie of localCatalog) {
    assert.ok(existsSync('public' + movie.poster), movie.title)
    const characters = localCharacters(movie)
    assert.ok(characters.length >= 2 && characters.every(c => c.role), movie.title)
    if (movie.cast) assert.equal(characters.map(c => c.actor).filter(Boolean).join(', '), movie.cast)
    for (const lang of ['az', 'ru', 'en']) assert.ok(stories[movie.id][lang], movie.title)
  }
  for (const movie of films) assert.match(movie.trailer, /^[\w-]{11}$/)
  for (const movie of shorts) assert.match(movie.stream, /^https:\/\/video\.blender\.org\/.+\.mp4$/)
  for (const movie of classics) assert.match(movie.stream, /^https:\/\/upload\.wikimedia\.org\/.+\.webm$/)
  for (const movie of featured) {
    assert.ok(existsSync('public' + movie.logo))
    assert.ok(existsSync('public' + movie.background))
  }
})

test('All locales cover the controls and available genres', () => {
  for (const ui of [azAccount, ruAccount]) assert.deepEqual(Object.keys(ui).sort(), Object.keys(enAccount).sort())
  for (const ui of [az, ru, en]) {
    assert.deepEqual(Object.keys(ui).sort(), Object.keys(en).sort())
    for (const genre of genres) {
      assert.ok(ui.genre[genre])
      assert.ok(localCatalog.some(movie => movie.genres.includes(genre)))
    }
  }
  assert.equal(formatRuntime(120, az), '2 s')
  assert.equal(formatRuntime(42, ru), '42 мин')
  assert.equal(formatRuntime(167, en), '2 h 47 min')
})

test('roles match actor names, not the API response order', () => {
  const cast = matchCharacters('Zendaya, Timothée Chalamet, Actor', [
    { actorLabel: { value: 'Timothee Chalamet' }, partLabel: { value: 'Paul Atreides' } },
    { actorLabel: { value: 'Actor' }, partLabel: { value: 'Q1234567' } },
    { actorLabel: { value: 'Zendaya' }, character: { value: 'Chani' } },
  ])
  assert.deepEqual(cast.map(c => c.role), ['Chani', 'Paul Atreides', ''])
})

test('Search handles aliases, punctuation and Azerbaijani casing', () => {
  for (const query of ['Dune: part TWO', 'Dyun ikinci hissə', 'ДЮНА часть Вторая', 'Dune part two']) {
    assert.equal(searchLocal(localCatalog, query)[0]?.id, 'tt15239678')
  }
  assert.equal(searchLocal(localCatalog, 'ulduzlararasi')[0]?.title, 'Interstellar')
  assert.equal(searchLocal(localCatalog, 'Nolan')[0]?.title, 'Oppenheimer')
})

test('Cinemeta results merge by ID and tolerate partial records', () => {
  assert.equal(parseMovie({ name: 'Invalid' }), null)
  const result = parseMovie({ id: 'tt15239678', name: 'Dune', type: 'movie', releaseInfo: '2024' })
  assert.equal(result.needsDetails, true)
  assert.equal(result.year, '2024')
  assert.equal(uniqueMovies(featured, [result]).length, featured.length)
  assert.equal(uniqueMovies(featured, [result])[0].title, 'Dune: Part Two')
})
