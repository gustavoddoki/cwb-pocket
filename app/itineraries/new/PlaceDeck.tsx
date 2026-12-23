'use client'

import { useRef } from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import { Check, Info, Undo2, X } from 'lucide-react'
import type { CatalogPlace } from '@/lib/catalog'

type Props = {
  places: CatalogPlace[] | null
  choices: boolean[]
  onChange: (choices: boolean[]) => void
  disabled: boolean
  photoBase?: string
}

export default function PlaceDeck({ places, choices, onChange, disabled, photoBase = '/' }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const dragged = useRef(false)
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-180, 180], [-10, 10])
  const include = useTransform(x, [10, 70], [0, 1])
  const skip = useTransform(x, [-70, -10], [1, 0])
  const place = places?.[choices.length]

  function choose(value: boolean) {
    if (disabled || !place) return
    x.set(0)
    onChange([...choices, value])
  }

  if (!places?.length) return <p role="alert">Nenhum lugar disponível no momento.</p>

  return (
    <div className="deck min-w-0 self-start overflow-hidden rounded-3xl border bg-white p-4">
      <div className="mb-4 flex items-center justify-between text-sm font-semibold">
        <span aria-live="polite">{place ? choices.length + 1 : places.length} de {places.length}</span>
        <button type="button" className="flex min-h-11 items-center gap-2 text-primary disabled:opacity-40"
          disabled={!choices.length || disabled} onClick={() => onChange(choices.slice(0, -1))}>
          <Undo2 size={16} /> Desfazer
        </button>
      </div>
      {place ? <>
        <motion.button key={place.id} type="button" disabled={disabled}
          className="swipe-card relative block h-[clamp(320px,50vh,480px)] w-full cursor-grab touch-pan-y overflow-hidden rounded-2xl bg-primary text-left text-white select-none active:cursor-grabbing"
          style={{ x, rotate }} drag="x" dragMomentum={false} dragSnapToOrigin
          onPointerDown={() => { dragged.current = false }}
          onDragStart={() => { dragged.current = true }}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) >= 65) choose(info.offset.x > 0)
          }}
          onClick={event => {
            if (!dragged.current || event.detail === 0) dialog.current?.showModal()
          }}>
          {place.photo && <img draggable={false} src={photoBase + place.photo + '.webp'} alt="" className="pointer-events-none absolute inset-0 size-full object-cover" />}
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
          <motion.span style={{ opacity: include }} className="absolute top-5 left-5 rounded-full bg-lime-200 px-4 py-2 font-bold text-green-950">Incluir</motion.span>
          <motion.span style={{ opacity: skip }} className="absolute top-5 right-5 rounded-full bg-red-100 px-4 py-2 font-bold text-red-900">Pular</motion.span>
          <span className="absolute inset-x-6 bottom-6">
            <span className="mb-2 block text-sm">{place.region} · {place.minutes} min</span>
            <span className="flex items-center justify-between gap-4 text-3xl font-bold">{place.name}<Info className="shrink-0" /></span>
          </span>
        </motion.button>
        <div className="mt-4 grid grid-cols-2 gap-3 font-semibold">
          <button disabled={disabled} onClick={() => choose(false)} className="flex items-center justify-center gap-2 rounded-full border py-3"><X size={19} /> Pular</button>
          <button disabled={disabled} onClick={() => choose(true)} className="flex items-center justify-center gap-2 rounded-full bg-primary py-3 text-white"><Check size={19} /> Incluir</button>
        </div>
        <dialog ref={dialog} aria-label={place.name} className="m-auto w-[min(92vw,480px)] rounded-3xl text-foreground backdrop:bg-black/60">
          {place.photo && <img src={photoBase + place.photo + '.webp'} alt="" className="h-56 w-full object-cover" />}
          <div className="space-y-4 p-6">
            <h2 className="text-2xl font-bold">{place.name}</h2>
            <p>{place.description}</p>
            <p className="text-sm">{place.address} · {place.minutes} min de visita</p>
            <button className="font-semibold text-primary" onClick={() => dialog.current?.close()}>Voltar aos cartões</button>
          </div>
        </dialog>
      </> : <p className="py-12 text-center font-semibold">Você viu todos os lugares.</p>}
      {choices.length === places.length && <button disabled={disabled} className="mx-auto min-h-11 block text-sm text-primary underline" onClick={() => onChange([])}>Recomeçar seleção</button>}
    </div>
  )
}
