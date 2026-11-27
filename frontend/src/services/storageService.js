import { supabase, isSupabaseConfigured, STORAGE_BUCKET } from '../lib/supabaseClient.js'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Failed to read image file.'))
    reader.readAsDataURL(file)
  })
}

export const storageService = {
  isCloudStorageEnabled: isSupabaseConfigured,

  async uploadDestinationPhoto(file, folder = 'covers') {
    if (!file) throw new Error('No file selected.')
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Please upload a JPG, PNG, WebP, or AVIF image.')
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new Error('Image must be 5 MB or smaller.')
    }

    if (isSupabaseConfigured && supabase) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const safeName = file.name
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .slice(0, 40)
      const path = `${folder}/${Date.now()}-${safeName}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false,
        })

      if (uploadError) {
        throw new Error(uploadError.message || 'Failed to upload image to Supabase Storage.')
      }

      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)
      return {
        url: data.publicUrl,
        path,
        storage: 'supabase',
      }
    }

    // Local mock fallback when Supabase is not configured
    const dataUrl = await readAsDataUrl(file)
    return {
      url: dataUrl,
      path: `local/${file.name}`,
      storage: 'local',
    }
  },
}
