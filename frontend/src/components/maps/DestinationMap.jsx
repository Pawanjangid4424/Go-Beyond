import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'

const CUSTOM_PIN_ICON = L.divIcon({
  className: 'go-beyond-marker',
  html: `<div style="width:28px;height:28px;border-radius:9999px;background:#1B3B2B;border:3px solid #FAF8F4;box-shadow:0 4px 12px rgba(20,46,34,0.35);display:flex;align-items:center;justify-content:center;">
    <div style="width:7px;height:7px;border-radius:9999px;background:#D9C398;"></div>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14],
})

function MapViewportController({ markers, center, zoom }) {
  const map = useMap()

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize()
    }, 150)
    return () => clearTimeout(timer)
  }, [map])

  useEffect(() => {
    if (markers.length > 1) {
      const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]))
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 13 })
    } else if (markers.length === 1) {
      map.setView([markers[0].lat, markers[0].lng], zoom)
    } else {
      map.setView(center, zoom)
    }
  }, [map, markers, center, zoom])

  return null
}

export default function DestinationMap({
  center = [26.9124, 75.7873],
  zoom = 13,
  markers = [],
  height = '380px',
  onMarkerClick,
}) {
  const validMarkers = useMemo(
    () =>
      markers.filter(
        (m) =>
          typeof m.lat === 'number' &&
          typeof m.lng === 'number' &&
          !Number.isNaN(m.lat) &&
          !Number.isNaN(m.lng)
      ),
    [markers]
  )

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-[#DFD7C8] bg-[#ECE7DD]"
      style={{ height }}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%', zIndex: 0 }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewportController markers={validMarkers} center={center} zoom={zoom} />

        {validMarkers.map((m, idx) => (
          <Marker
            key={`${m.slug || m.title}-${idx}`}
            position={[m.lat, m.lng]}
            icon={CUSTOM_PIN_ICON}
            eventHandlers={
              onMarkerClick
                ? {
                    click: () => onMarkerClick(m),
                  }
                : undefined
            }
          >
            <Popup>
              <div className="min-w-[180px] space-y-1.5 py-0.5 font-sans">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B86A3C]">
                  {m.category || m.city || 'Go Beyond'}
                </p>
                <p className="font-serif-editorial text-lg font-bold leading-snug text-[#1C1F1D]">
                  {m.title}
                </p>
                {m.subtitle && (
                  <p className="text-xs leading-relaxed text-[#555C57]">{m.subtitle}</p>
                )}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {m.slug && (
                    <Link
                      to={`/destination/${m.slug}`}
                      className="text-xs font-semibold text-[#1B3B2B] underline"
                    >
                      View Guide &rarr;
                    </Link>
                  )}
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-[#B86A3C] underline"
                  >
                    Directions
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
