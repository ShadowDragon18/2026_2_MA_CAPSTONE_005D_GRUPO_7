import { useCallback, useEffect, useState } from 'react'

// Evento no estándar que solo disparan los navegadores basados en Chromium
// (Chrome/Edge/Samsung Internet en Android, y Chrome/Edge en escritorio)
// cuando la PWA cumple los requisitos para instalarse. Safari en iPhone
// nunca lo dispara: por eso basta con depender de este evento para que el
// botón de instalar aparezca solo donde el navegador lo permite.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

const DISMISSED_KEY = 'exilus.pwa-install-dismissed'
const INSTALLED_KEY = 'exilus.pwa-installed'

function isRunningInstalled(): boolean {
  if (typeof window === 'undefined') {
    return false
  }

  if (window.localStorage.getItem(INSTALLED_KEY) === '1') {
    return true
  }

  const navigatorWithStandalone = window.navigator as Navigator & {
    standalone?: boolean
  }

  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // Safari en iOS expone esto cuando ya se agregó a la pantalla de inicio.
    navigatorWithStandalone.standalone === true
  )
}

/**
 * Maneja el prompt nativo de "instalar app" (solo Android/Chrome lo ofrece;
 * iPhone usa el flujo manual de Safari "Compartir -> Agregar a inicio", que
 * no pasa por aquí). El botón que use este hook debe desaparecer apenas se
 * instala, y no debe volver a aparecer después.
 */
export function useInstallPrompt() {
  const [deferredEvent, setDeferredEvent] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(isRunningInstalled)
  const [dismissed, setDismissed] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.localStorage.getItem(DISMISSED_KEY) === '1',
  )

  useEffect(() => {
    function onBeforeInstallPrompt(event: Event) {
      event.preventDefault()
      setDeferredEvent(event as BeforeInstallPromptEvent)
    }

    function onAppInstalled() {
      window.localStorage.setItem(INSTALLED_KEY, '1')
      setInstalled(true)
      setDeferredEvent(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onAppInstalled)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    if (!deferredEvent) {
      return
    }

    await deferredEvent.prompt()
    const choice = await deferredEvent.userChoice
    setDeferredEvent(null)

    if (choice.outcome === 'accepted') {
      window.localStorage.setItem(INSTALLED_KEY, '1')
      setInstalled(true)
    } else {
      window.localStorage.setItem(DISMISSED_KEY, '1')
      setDismissed(true)
    }
  }, [deferredEvent])

  const dismiss = useCallback(() => {
    window.localStorage.setItem(DISMISSED_KEY, '1')
    setDismissed(true)
  }, [])

  return {
    // true solo cuando el navegador ofreció instalar, no se instaló todavía
    // y la persona no lo cerró antes.
    canInstall: Boolean(deferredEvent) && !installed && !dismissed,
    promptInstall,
    dismiss,
  }
}
