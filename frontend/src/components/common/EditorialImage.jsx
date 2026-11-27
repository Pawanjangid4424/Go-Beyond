import { useState } from 'react'

const CITY_FALLBACKS = {
  jaipur: '/images/city-jaipur.jpg',
  delhi: '/images/city-delhi.jpg',
  udaipur: '/images/city-udaipur.jpg',
  mumbai: '/images/city-mumbai.jpg',
}

export default function EditorialImage({
  src,
  fallbackSrc,
  citySlug,
  alt,
  className = '',
  loading = 'lazy',
}) {
  const resolvedFallback =
    fallbackSrc || CITY_FALLBACKS[citySlug] || '/images/hero-beyond.jpg'

  const [failedSrc, setFailedSrc] = useState(null)
  const effectiveSrc = !src || failedSrc === src ? resolvedFallback : src

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      loading={loading}
      onError={() => {
        if (effectiveSrc !== resolvedFallback) {
          setFailedSrc(src)
        }
      }}
      className={className}
    />
  )
}
