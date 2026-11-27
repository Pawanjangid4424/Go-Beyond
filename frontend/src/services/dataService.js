import { isSupabaseConfigured } from '../lib/supabaseClient.js'
import {
  INITIAL_CITIES,
  INITIAL_CATEGORIES,
  INITIAL_DESTINATIONS,
  INITIAL_SUBMISSIONS,
} from '../data/mockData.js'
import { STORAGE_KEYS, writeLocalCollection, slugify } from './localStore.js'
import { cityService } from './cityService.js'
import { categoryService } from './categoryService.js'
import { destinationService } from './destinationService.js'
import { submissionService } from './submissionService.js'
import { storageService } from './storageService.js'

export {
  cityService,
  categoryService,
  destinationService,
  submissionService,
  storageService,
  slugify,
}

export const dataService = {
  isUsingSupabase: isSupabaseConfigured,

  // Cities
  getCities: () => cityService.getCities(),
  getCityBySlug: (slug) => cityService.getCityBySlug(slug),
  createCity: (payload) => cityService.createCity(payload),
  updateCity: (id, updates) => cityService.updateCity(id, updates),
  deleteCity: (id) => cityService.deleteCity(id),

  // Categories
  getCategories: () => categoryService.getCategories(),
  getCategoryBySlug: (slug) => categoryService.getCategoryBySlug(slug),
  createCategory: (payload) => categoryService.createCategory(payload),
  updateCategory: (id, updates) => categoryService.updateCategory(id, updates),
  deleteCategory: (id) => categoryService.deleteCategory(id),

  // Destinations
  getDestinations: (opts) => destinationService.getDestinations(opts),
  queryDestinations: (opts) => destinationService.queryDestinations(opts),
  getRelatedDestinations: (dest, limit) =>
    destinationService.getRelatedDestinations(dest, limit),
  getDestinationBySlug: (slug) => destinationService.getDestinationBySlug(slug),
  createDestination: (payload) => destinationService.createDestination(payload),
  updateDestination: (id, updates) => destinationService.updateDestination(id, updates),
  deleteDestination: (id) => destinationService.deleteDestination(id),

  // Storage
  uploadDestinationPhoto: (file, folder) => storageService.uploadDestinationPhoto(file, folder),

  // Submissions
  getSubmissions: () => submissionService.getSubmissions(),
  createSubmission: (payload) => submissionService.createSubmission(payload),
  updateSubmissionStatus: (id, status) => submissionService.updateSubmissionStatus(id, status),

  resetDemoData() {
    writeLocalCollection(STORAGE_KEYS.CITIES, INITIAL_CITIES)
    writeLocalCollection(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES)
    writeLocalCollection(STORAGE_KEYS.DESTINATIONS, INITIAL_DESTINATIONS)
    writeLocalCollection(STORAGE_KEYS.SUBMISSIONS, INITIAL_SUBMISSIONS)
  },
}
