import React, { useState, useEffect } from 'react';
import { Download, Monitor, CheckCircle, Laptop, X, Sparkles, ShieldCheck, Info } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const usePWAInstall = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [swUpdateAvailable, setSwUpdateAvailable] = useState(false);

  useEffect(() => {
    // Check if running in standalone mode (desktop window / app window)
    const checkStandalone = () => {
      const isStandaloneMode =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone ||
        document.referrer.includes('android-app://');
      
      setIsStandalone(isStandaloneMode);
      if (isStandaloneMode) {
        setIsInstalled(true);
      }
    };

    checkStandalone();

    // Listen for display-mode change
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleMediaChange = (e: MediaQueryListEvent) => {
      setIsStandalone(e.matches);
      if (e.matches) setIsInstalled(true);
    };
    mediaQuery.addEventListener('change', handleMediaChange);

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent browser default mini-infobar
      e.preventDefault();
      const installEvent = e as BeforeInstallPromptEvent;
      setDeferredPrompt(installEvent);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listen for appinstalled event
    const handleAppInstalled = () => {
      console.log('[RLMS PWA] App was successfully installed');
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    // Register Service Worker
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production' || true) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            console.log('[RLMS ServiceWorker] Registered successfully with scope:', registration.scope);

            // Check for updates
            registration.addEventListener('updatefound', () => {
              const newWorker = registration.installing;
              if (newWorker) {
                newWorker.addEventListener('statechange', () => {
                  if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    console.log('[RLMS ServiceWorker] New update available!');
                    setSwUpdateAvailable(true);
                  }
                });
              }
            });
          })
          .catch((error) => {
            console.error('[RLMS ServiceWorker] Registration failed:', error);
          });
      });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, []);

  const triggerInstall = async (): Promise<boolean> => {
    if (!deferredPrompt) {
      return false;
    }

    try {
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      
      if (choiceResult.outcome === 'accepted') {
        console.log('[RLMS PWA] User accepted the install prompt');
        setIsInstalled(true);
        setIsInstallable(false);
        setDeferredPrompt(null);
        return true;
      } else {
        console.log('[RLMS PWA] User dismissed the install prompt');
        return false;
      }
    } catch (err) {
      console.error('[RLMS PWA] Error triggering install prompt:', err);
      return false;
    }
  };

  const applyUpdate = () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg && reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          window.location.reload();
        }
      });
    }
  };

  return {
    isInstallable,
    isStandalone,
    isInstalled,
    swUpdateAvailable,
    triggerInstall,
    applyUpdate,
  };
};

// Navbar Install Button Component
export const PWAInstallNavbarButton: React.FC = () => {
  const { isInstallable, isStandalone, triggerInstall } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);

  // If already running inside installed standalone desktop window, don't display install prompt button
  if (isStandalone) {
    return (
      <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
        <Monitor className="w-3.5 h-3.5 text-emerald-600" />
        <span>Desktop App Active</span>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => {
          if (isInstallable) {
            triggerInstall();
          } else {
            setShowModal(true);
          }
        }}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B4F8C]/10 hover:bg-[#0B4F8C] text-[#0B4F8C] hover:text-white font-extrabold text-xs transition-all border border-[#0B4F8C]/20 shadow-xs group"
        title="Install RLMS as a Desktop App"
      >
        <Download className="w-4 h-4 text-[#0B4F8C] group-hover:text-white transition-colors" />
        <span className="hidden sm:inline">Install RLMS App</span>
      </button>

      {/* Manual Instructions Modal for browsers without native prompt */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 bg-[#0B4F8C] text-white relative">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-3 text-amber-300 border border-white/20">
                <Laptop className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black tracking-tight">Install RLMS on your Desktop</h3>
              <p className="text-xs text-blue-100 mt-1">
                Run RYSA Library Management System in its own dedicated, standalone window.
              </p>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700">
              <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100 space-y-1">
                <span className="font-extrabold text-[#0B4F8C] flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Full Security & Authentication Enforced
                </span>
                <p className="text-[11px] text-slate-600">
                  The installed desktop app uses your same live database, requiring standard librarian authentication upon opening.
                </p>
              </div>

              <div className="space-y-2.5">
                <span className="font-bold text-slate-900 block">How to Install manually:</span>
                <ol className="list-decimal list-inside space-y-2 text-slate-600 font-medium">
                  <li className="pl-1">
                    Look for the <strong className="text-slate-900">Install / App icon</strong> in your browser's address bar (top right).
                  </li>
                  <li className="pl-1">
                    Or open your browser menu (<strong className="text-slate-900">⋮</strong> or <strong className="text-slate-900">...</strong>) and select <strong className="text-[#0B4F8C]">"Install RYSA Library Management System..."</strong> or <strong className="text-[#0B4F8C]">"Save & Share &gt; Install App"</strong>.
                  </li>
                  <li className="pl-1">
                    Confirm installation. RLMS will launch directly in its own window and appear in your desktop applications menu!
                  </li>
                </ol>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="w-full py-3 rounded-2xl bg-[#0B4F8C] hover:bg-[#083c6c] text-white font-extrabold text-xs shadow-md transition-all mt-2"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Global PWA Banner / Update Notifier
export const PWAGlobalBanner: React.FC = () => {
  const { isInstallable, isStandalone, swUpdateAvailable, triggerInstall, applyUpdate } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const isDismissed = localStorage.getItem('rlms_pwa_banner_dismissed') === 'true';
    if (isDismissed) setDismissed(true);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('rlms_pwa_banner_dismissed', 'true');
  };

  if (swUpdateAvailable) {
    return (
      <div className="bg-[#0B4F8C] text-white px-4 py-2 text-xs font-bold flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
          <span>A new version of RLMS is available!</span>
        </div>
        <button
          onClick={applyUpdate}
          className="px-3 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] shadow-xs"
        >
          Update Now
        </button>
      </div>
    );
  }

  if (isStandalone || dismissed || !isInstallable) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-[#0B4F8C] to-[#1565C0] text-white px-4 py-2.5 text-xs font-medium flex items-center justify-between shadow-md relative z-40 border-b border-blue-400/30">
      <div className="flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg bg-amber-400 text-slate-950 shrink-0">
          <Monitor className="w-4 h-4" />
        </div>
        <div>
          <span className="font-extrabold text-amber-200">Install RLMS Desktop App:</span>
          <span className="ml-1 text-blue-100 hidden sm:inline">
            Launch RYSA Library System in a fast, standalone window right from your desktop.
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => triggerInstall()}
          className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] shadow-xs transition-all flex items-center gap-1"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install Now</span>
        </button>
        <button
          onClick={handleDismiss}
          className="p-1 text-blue-200 hover:text-white rounded-lg hover:bg-white/10"
          title="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
