const nameKey = name => name.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '')

// Preserve the billing order supplied by Cinemeta. Never infer a role from
// the order in which a second service returns the cast.
export function matchCharacters(cast, rows) {
  const byName = new Map()
  for (const row of rows) {
    const actor = row.actorLabel?.value
    const role = row.character?.value || row.partLabel?.value
    if (actor && role && !/^Q\d+$/.test(role)) byName.set(nameKey(actor), role)
  }
  return cast.split(', ').map(actor => ({ actor, role: byName.get(nameKey(actor)) || '' }))
}

export async function fetchCharacters(id, cast, lang, signal) {
  if (!/^tt\d+$/.test(id)) return []
  const language = ['az', 'ru'].includes(lang) ? lang + ',en' : 'en'
  const query = `SELECT ?actorLabel ?character ?partLabel WHERE {
    ?movie wdt:P345 "${id}" ; p:P161|p:P725 ?credit .
    ?credit ps:P161|ps:P725 ?actor .
    OPTIONAL { ?credit pq:P4633 ?character }
    OPTIONAL { ?credit pq:P453 ?part }
    FILTER(BOUND(?character) || BOUND(?part))
    ?actor rdfs:label ?actorLabel . FILTER(LANG(?actorLabel) = "en")
    SERVICE wikibase:label {
      bd:serviceParam wikibase:language "${language}" .
      ?part rdfs:label ?partLabel .
    }
  } LIMIT 100`
  const params = new URLSearchParams({ format: 'json', query })
  const response = await fetch('https://query.wikidata.org/sparql?' + params, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(6500)]),
  })
  if (!response.ok) return []
  const data = await response.json()
  return matchCharacters(cast, data.results.bindings)
}
