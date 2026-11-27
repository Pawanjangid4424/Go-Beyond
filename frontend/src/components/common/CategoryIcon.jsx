import {
  Compass,
  Utensils,
  Palette,
  Landmark,
  Mountain,
  Sparkles,
} from 'lucide-react'

const ICON_MAP = {
  Compass,
  Utensils,
  Palette,
  Landmark,
  Mountain,
  Sparkles,
}

export default function CategoryIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || Compass
  return <Icon className={className} aria-hidden="true" />
}
