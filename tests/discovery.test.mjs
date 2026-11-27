import test from 'node:test'
import assert from 'node:assert/strict'

// Minimal localStorage shim for Node test execution
const store = new Map()
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
}

const { dataService } = await import('../frontend/src/services/dataService.js')
const { INITIAL_CITIES, INITIAL_CATEGORIES, INITIAL_DESTINATIONS } = await import(
  '../frontend/src/data/mockData.js'
)

test('City selection: every city returns its matching destinations', async () => {
  const cities = await dataService.getCities()
  assert.equal(cities.length, INITIAL_CITIES.length)

  for (const city of cities) {
    const res = await dataService.queryDestinations({ citySlug: city.slug, pageSize: 50 })
    assert.ok(res.total > 0, `Expected destinations for ${city.name}`)
    assert.ok(
      res.items.every((d) => d.city_slug === city.slug),
      `All items must belong to ${city.slug}`
    )
  }
})

test('Category filters: all 6 categories return matching destinations', async () => {
  const categories = await dataService.getCategories()
  assert.equal(categories.length, INITIAL_CATEGORIES.length)

  for (const cat of categories) {
    const res = await dataService.queryDestinations({ categorySlug: cat.slug, pageSize: 50 })
    assert.ok(res.total > 0, `Expected destinations for category ${cat.slug}`)
    assert.ok(
      res.items.every((d) => d.category_slug === cat.slug),
      `All items must belong to ${cat.slug}`
    )
  }
})

test('Search works by destination name, city, and keywords in full/short descriptions', async () => {
  // By destination name
  const byName = await dataService.queryDestinations({ query: 'Panna Meena' })
  assert.ok(byName.items.some((d) => d.slug === 'panna-meena-ka-kund'))

  // By city name
  const byCity = await dataService.queryDestinations({ query: 'Udaipur', pageSize: 50 })
  assert.equal(byCity.total, 5)
  assert.ok(byCity.items.every((d) => d.city_slug === 'udaipur'))

  // By keyword appearing inside full_description
  const byDesc = await dataService.queryDestinations({ query: 'Silhara dynasty' })
  assert.equal(byDesc.total, 1)
  assert.equal(byDesc.items[0].slug, 'banganga-tank-walkeshwar')
})

test('Combined filters: city + category + keyword + hiddenGemsOnly work together', async () => {
  const combined = await dataService.queryDestinations({
    citySlug: 'mumbai',
    categorySlug: 'hidden-gems',
    query: 'Girgaon',
    hiddenGemsOnly: true,
  })
  assert.equal(combined.total, 1)
  assert.equal(combined.items[0].slug, 'khotachiwadi-heritage-village')

  // Contradictory combination returns deterministic empty result (no fake fallback)
  const empty = await dataService.queryDestinations({
    citySlug: 'jaipur',
    categorySlug: 'local-food-spots',
    query: 'Irani',
  })
  assert.equal(empty.total, 0)
  assert.equal(empty.items.length, 0)
})

test('Sorting supports featured, alpha, and recent cleanly', async () => {
  const alphaRes = await dataService.queryDestinations({ sortBy: 'alpha', pageSize: 50 })
  const names = alphaRes.items.map((d) => d.name)
  const sortedNames = [...names].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' })
  )
  assert.deepEqual(names, sortedNames)

  const recentRes = await dataService.queryDestinations({ sortBy: 'recent', pageSize: 50 })
  for (let i = 1; i < recentRes.items.length; i++) {
    const prevTime = new Date(recentRes.items[i - 1].created_at).getTime()
    const currTime = new Date(recentRes.items[i].created_at).getTime()
    assert.ok(prevTime >= currTime, 'Recent sort must be descending by created_at')
  }

  const featuredRes = await dataService.queryDestinations({ sortBy: 'featured', pageSize: 50 })
  assert.equal(featuredRes.items[0].is_featured, true)
})

test('Pagination slices pages accurately', async () => {
  const page1 = await dataService.queryDestinations({ page: 1, pageSize: 9 })
  const page2 = await dataService.queryDestinations({ page: 2, pageSize: 9 })
  assert.equal(page1.items.length, 9)
  assert.equal(page2.items.length, 9)
  assert.equal(page1.totalPages, 3)
  assert.notEqual(page1.items[0].slug, page2.items[0].slug)
})

test('Every destination slug resolves via getDestinationBySlug with coordinates & related spots', async () => {
  for (const dest of INITIAL_DESTINATIONS) {
    const loaded = await dataService.getDestinationBySlug(dest.slug)
    assert.ok(loaded, `Missing destination ${dest.slug}`)
    assert.equal(typeof loaded.latitude, 'number')
    assert.equal(typeof loaded.longitude, 'number')
    assert.ok(loaded.gallery_images.length > 0)

    const related = await dataService.getRelatedDestinations(loaded, 3)
    assert.ok(related.length > 0)
    assert.ok(
      related.every((r) => r.slug !== loaded.slug),
      'Related destinations must exclude current destination'
    )
    assert.ok(
      related.every(
        (r) => r.city_slug === loaded.city_slug || r.category_slug === loaded.category_slug
      ),
      'Related destinations must share city or category'
    )
  }
})
