export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

let activeRegistration: ServiceWorkerRegistration | null = null;
let reloadingForUpdate = false;

export function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mqStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const navStandalone =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return mqStandalone || navStandalone;
}

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function registerPwaServiceWorker(
  onUpdateAvailable: () => void
): () => void {
  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !('serviceWorker' in navigator) ||
    import.meta.env.MODE === 'test'
  ) {
    return () => {};
  }

  let disposed = false;
  let updateCheckTimer: number | null = null;

  const baseUrl = import.meta.env.BASE_URL || './';
  const swUrl = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}sw.js`;

  const notifyIfWaiting = (reg: ServiceWorkerRegistration) => {
    if (!disposed && reg.waiting && navigator.serviceWorker.controller) {
      onUpdateAvailable();
    }
  };

  const handleControllerChange = () => {
    if (reloadingForUpdate) return;
    reloadingForUpdate = true;
    window.location.reload();
  };

  navigator.serviceWorker.addEventListener(
    'controllerchange',
    handleControllerChange
  );

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible' && activeRegistration) {
      activeRegistration.update().catch(() => undefined);
    }
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);

  navigator.serviceWorker
    .register(swUrl)
    .then((reg) => {
      if (disposed) return;
      activeRegistration = reg;
      notifyIfWaiting(reg);

      reg.addEventListener('updatefound', () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (
            installing.state === 'installed' &&
            navigator.serviceWorker.controller &&
            !disposed
          ) {
            onUpdateAvailable();
          }
        });
      });

      // Periodically check for updates every 30 minutes
      updateCheckTimer = window.setInterval(() => {
        reg.update().catch(() => undefined);
      }, 30 * 60 * 1000);
    })
    .catch(() => undefined);

  return () => {
    disposed = true;
    if (updateCheckTimer !== null) {
      window.clearInterval(updateCheckTimer);
    }
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    navigator.serviceWorker.removeEventListener(
      'controllerchange',
      handleControllerChange
    );
  };
}

export function applyPendingSwUpdate(): void {
  if (typeof window === 'undefined') return;
  if (activeRegistration?.waiting) {
    activeRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
    // Safety fallback if controllerchange doesn't fire within 1.5s
    window.setTimeout(() => {
      if (!reloadingForUpdate) {
        reloadingForUpdate = true;
        window.location.reload();
      }
    }, 1500);
    return;
  }
  window.location.reload();
}
