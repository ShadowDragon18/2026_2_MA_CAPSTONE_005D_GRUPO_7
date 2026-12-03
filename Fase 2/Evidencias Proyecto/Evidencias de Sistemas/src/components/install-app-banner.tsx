import { Download, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useInstallPrompt } from '@/hooks/use-install-prompt'

/**
 * Banner para instalar Exilus como app. Solo se muestra cuando el propio
 * navegador ofrece instalarla (en la práctica, Chrome/Android y Chrome de
 * escritorio); en iPhone (Safari) nunca aparece, porque ese navegador no
 * ofrece este prompt — ahí se instala a mano con "Compartir -> Agregar a
 * inicio". Desaparece solo apenas se instala y no vuelve a salir después.
 */
export function InstallAppBanner() {
  const { canInstall, promptInstall, dismiss } = useInstallPrompt()

  if (!canInstall) {
    return null
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 shadow-lg sm:px-6"
      style={{
        paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
      }}
      role="region"
      aria-label="Instalar Exilus"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Download className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            Instala Exilus en tu teléfono
          </p>
          <p className="truncate text-xs text-muted-foreground">
            Acceso directo desde tu pantalla de inicio, sin el navegador.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          size="sm"
          className="rounded-lg"
          onClick={() => {
            void promptInstall()
          }}
        >
          <Download className="size-3.5" />
          Instalar
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Cerrar"
          onClick={dismiss}
        >
          <X />
        </Button>
      </div>
    </div>
  )
}
