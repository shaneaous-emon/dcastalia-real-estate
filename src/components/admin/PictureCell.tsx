'use client'
import { useListRelationships } from '@payloadcms/ui'
import type { DefaultCellComponentProps } from 'payload'
import { useEffect } from 'react'
import { img } from '../../lib/img'
import type { Media } from '../../payload-types'

/** The picture itself, without its file name. */
export function PictureCell({ cellData, rowData, collectionSlug }: DefaultCellComponentProps) {
  const { documents, getRelationships } = useListRelationships()
  const id = cellData && typeof cellData === 'object' ? (cellData as { id: number }).id : (cellData as number | null)
  useEffect(() => {
    if (id) getRelationships([{ relationTo: 'media', value: id }])
  }, [id, getRelationships])
  // The same small files the page uses, so a long list opens fast.
  const pic = img(((id && documents.media?.[id]) || null) as Media | null)
  return (
    <span className={`dre-pic dre-pic--${collectionSlug}`}>
      {pic ? <img src={pic.url} srcSet={pic.srcSet} sizes="88px" alt={pic.alt || rowData?.name || ''} /> : <span className="dre-none">{id ? '' : 'None'}</span>}
    </span>
  )
}
