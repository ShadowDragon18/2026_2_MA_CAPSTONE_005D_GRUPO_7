import { useLayoutEffect, useRef, type RefObject } from 'react'

interface TableScrollbarProps {
  /**
   * Ref del contenedor que envuelve la tabla (el mismo que recibe
   * `ref={...}` en el `<div>` que incluye el `<Table>`). Se usa para
   * encontrar el contenedor real con scroll que arma `components/ui/table`.
   */
  containerRef: RefObject<HTMLDivElement | null>
  /** Si hay filas para mostrar; si no, no vale la pena medir ni mostrar nada. */
  enabled: boolean
}

/**
 * Barra de desplazamiento horizontal propia para tablas anchas, siempre
 * visible arriba de la tabla (no depende de la barra nativa del navegador,
 * que en iOS/macOS con trackpad queda oculta hasta tocarla). Se puede
 * arrastrar o hacer clic en la pista para saltar a un punto.
 */
export function TableScrollbar({ containerRef, enabled }: TableScrollbarProps) {
  const scrollbarRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!enabled) {
      return
    }

    const container = containerRef.current?.querySelector<HTMLDivElement>(
      '[data-slot="table-container"]',
    )
    const scrollbar = scrollbarRef.current
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!container || !scrollbar || !track || !thumb) {
      return
    }

    // La barra propia queda arriba; la nativa (abajo) se oculta, pero la
    // tabla sigue siendo desplazable con el mouse, trackpad, dedo o teclado.
    container.classList.add('scrollbar-hidden-x')

    const MIN_THUMB_WIDTH = 32

    const update = () => {
      const trackWidth = track.clientWidth
      const scrollWidth = container.scrollWidth
      const clientWidth = container.clientWidth
      const canScroll = scrollWidth > clientWidth + 1

      scrollbar.classList.toggle('hidden', !canScroll)
      if (!canScroll) {
        return
      }

      const thumbWidth = Math.min(
        trackWidth,
        Math.max(MIN_THUMB_WIDTH, (clientWidth / scrollWidth) * trackWidth),
      )
      const maxThumbLeft = Math.max(0, trackWidth - thumbWidth)
      const maxScrollLeft = scrollWidth - clientWidth
      const ratio = maxScrollLeft > 0 ? container.scrollLeft / maxScrollLeft : 0

      thumb.style.width = `${thumbWidth}px`
      thumb.style.left = `${ratio * maxThumbLeft}px`
    }

    update()

    container.addEventListener('scroll', update)
    window.addEventListener('resize', update)

    const observer = new ResizeObserver(update)
    observer.observe(container)
    observer.observe(track)
    const table = container.querySelector('table')
    if (table) {
      observer.observe(table)
    }

    let dragStartX = 0
    let dragStartScrollLeft = 0
    let dragging = false

    const onThumbPointerDown = (event: PointerEvent) => {
      event.preventDefault()
      dragging = true
      dragStartX = event.clientX
      dragStartScrollLeft = container.scrollLeft
      thumb.setPointerCapture(event.pointerId)
    }

    const onThumbPointerMove = (event: PointerEvent) => {
      if (!dragging) {
        return
      }

      const trackWidth = track.clientWidth
      const thumbWidth = thumb.clientWidth
      const maxThumbLeft = trackWidth - thumbWidth
      const maxScrollLeft = container.scrollWidth - container.clientWidth
      if (maxThumbLeft <= 0 || maxScrollLeft <= 0) {
        return
      }

      const deltaX = event.clientX - dragStartX
      const deltaScroll = (deltaX / maxThumbLeft) * maxScrollLeft
      container.scrollLeft = dragStartScrollLeft + deltaScroll
    }

    const onThumbPointerUp = (event: PointerEvent) => {
      dragging = false
      thumb.releasePointerCapture(event.pointerId)
    }

    const onTrackPointerDown = (event: PointerEvent) => {
      if (event.target === thumb) {
        return
      }

      const trackRect = track.getBoundingClientRect()
      const thumbWidth = thumb.clientWidth
      const trackWidth = track.clientWidth
      const maxThumbLeft = trackWidth - thumbWidth
      const maxScrollLeft = container.scrollWidth - container.clientWidth
      if (maxThumbLeft <= 0 || maxScrollLeft <= 0) {
        return
      }

      const clickX = event.clientX - trackRect.left - thumbWidth / 2
      const targetThumbLeft = Math.min(Math.max(clickX, 0), maxThumbLeft)
      container.scrollLeft = (targetThumbLeft / maxThumbLeft) * maxScrollLeft
    }

    thumb.addEventListener('pointerdown', onThumbPointerDown)
    thumb.addEventListener('pointermove', onThumbPointerMove)
    thumb.addEventListener('pointerup', onThumbPointerUp)
    track.addEventListener('pointerdown', onTrackPointerDown)

    return () => {
      container.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      observer.disconnect()
      thumb.removeEventListener('pointerdown', onThumbPointerDown)
      thumb.removeEventListener('pointermove', onThumbPointerMove)
      thumb.removeEventListener('pointerup', onThumbPointerUp)
      track.removeEventListener('pointerdown', onTrackPointerDown)
    }
  }, [enabled, containerRef])

  return (
    <div
      ref={scrollbarRef}
      className="sticky z-10 rounded-t-xl border-b border-border bg-card px-3 py-2"
      style={{ top: 'var(--app-header-offset)' }}
    >
      <div ref={trackRef} className="relative h-1.5">
        <div className="absolute inset-0 rounded-full bg-muted" />
        <div
          ref={thumbRef}
          role="scrollbar"
          aria-orientation="horizontal"
          aria-label="Desplazamiento horizontal de la tabla"
          className="absolute top-0 h-1.5 w-0 cursor-grab touch-none rounded-full bg-primary/70 transition-colors hover:bg-primary active:cursor-grabbing"
        />
      </div>
    </div>
  )
}
