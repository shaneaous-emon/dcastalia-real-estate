'use client'
import { useListRelationships } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import { useEffect } from 'react'

type Pic = { url?: string | null; alt?: string | null; sizes?: { thumb?: { url?: string | null } } }

/** The picture itself, without its file name. */
export function PictureCell({ cellData, rowData, collectionSlug }: DefaultCellComponentProps) {
  const { documents, getRelationships } = useListRelationships()
  const id = cellData && typeof cellData === 'object' ? (cellData as { id: number }).id : (cellData as number | null)
  useEffect(() => {
    if (id) getRelationships([{ relationTo: 'media', value: id }])
  }, [id, getRelationships])
  const pic = id ? (documents.media?.[id] as unknown as Pic | null | undefined | false) : null
  const src = pic ? pic.sizes?.thumb?.url || pic.url : null
  return (
    <span className={`dre-pic dre-pic--${collectionSlug}`}>
      {src ? <img src={src} alt={pic ? pic.alt || rowData?.name || '' : ''} loading="lazy" /> : <span className="dre-none">{id ? '' : 'None'}</span>}
    </span>
  )
}
