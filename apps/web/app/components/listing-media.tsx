'use client'

import { useState } from 'react'
import { MarketIcon } from './market-icon'

export function ListingMedia({ imageUrl, title, kind, label }: { imageUrl: string | null; title: string; kind: 'home' | 'car'; label: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const hasImage = imageUrl && imageUrl !== failedUrl
  return (
    <div className={`listing-card-media${hasImage ? '' : ' listing-card-placeholder'}`}>
      {hasImage ? <img src={imageUrl} alt={title} loading="lazy" onError={() => setFailedUrl(imageUrl)} /> : <div className="listing-no-photo"><MarketIcon name={kind} size={44} /><span>Fotoğraf eklenmemiş</span></div>}
      <span className="listing-media-category">{label}</span>
    </div>
  )
}
