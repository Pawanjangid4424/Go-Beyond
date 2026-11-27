import test from 'node:test'
import assert from 'node:assert/strict'

const store = new Map()
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
}

const { dataService } = await import('../frontend/src/services/dataService.js')

test('Cities Management CRUD & FK protection', async () => {
  dataService.resetDemoData()

  const created = await dataService.createCity({
    name: 'Jodhpur',
    state: 'Rajasthan',
    country: 'India',
    tagline: 'Blue alleyways and sandstone stepwells',
    description: 'Explore ancient stepwells and indigo-washed lanes below Mehrangarh.',
    latitude: 26.2389,
    longitude: 73.0243,
  })
  assert.equal(created.slug, 'jodhpur')

  const updated = await dataService.updateCity(created.id, {
    best_season: 'November – February',
  })
  assert.equal(updated.best_season, 'November – February')

  // Attempting to delete a city that has linked destinations must fail
  await assert.rejects(
    () => dataService.deleteCity('city-jaipur'),
    /Cannot delete this city while destinations are assigned/
  )

  // Deleting an empty city succeeds
  const deleted = await dataService.deleteCity(created.id)
  assert.equal(deleted, true)
})

test('Category Management CRUD & FK protection', async () => {
  dataService.resetDemoData()

  const created = await dataService.createCategory({
    name: 'Craft Markets',
    description: 'Independent weaver cooperatives and pottery bazaars.',
    icon: 'Palette',
    accent_label: 'Artisanal',
  })
  assert.equal(created.slug, 'craft-markets')

  const updated = await dataService.updateCategory(created.id, {
    accent_label: 'Handmade',
  })
  assert.equal(updated.accent_label, 'Handmade')

  // Category with existing destinations cannot be removed
  await assert.rejects(
    () => dataService.deleteCategory('cat-hidden-gems'),
    /Cannot delete this category while destinations are assigned/
  )

  const deleted = await dataService.deleteCategory(created.id)
  assert.equal(deleted, true)
})

test('Destination CRUD: draft -> hidden from public -> publish -> edit -> delete', async () => {
  dataService.resetDemoData()

  const draft = await dataService.createDestination({
    name: 'Toorji Ka Jhalra',
    city_slug: 'jaipur',
    category_slug: 'hidden-gems',
    short_description: 'A restored rose-sandstone stepwell with carved arches.',
    full_description: 'Deeply atmospheric stepwell tucked in the old city.',
    address: 'Old Town Stepwell Lane',
    latitude: 26.92,
    longitude: 75.81,
    opening_hours: '6:00 AM – 8:00 PM',
    entry_fee: 'Free Entry',
    best_time_to_visit: '7:00 AM – 9:00 AM',
    status: 'draft',
  })
  assert.equal(draft.status, 'draft')

  // Public query must NOT return draft destinations
  const publicQuery = await dataService.queryDestinations({ query: 'Toorji Ka Jhalra' })
  assert.equal(publicQuery.total, 0)

  // Admin query MUST include draft destinations
  const adminQuery = await dataService.queryDestinations({
    query: 'Toorji Ka Jhalra',
    includeAllStatuses: true,
    status: 'all',
  })
  assert.equal(adminQuery.total, 1)

  // Publish destination
  const published = await dataService.updateDestination(draft.id, { status: 'published' })
  assert.equal(published.status, 'published')

  const nowPublic = await dataService.queryDestinations({ query: 'Toorji Ka Jhalra' })
  assert.equal(nowPublic.total, 1)

  // Delete destination
  const removed = await dataService.deleteDestination(draft.id)
  assert.equal(removed, true)
})
