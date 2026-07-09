import { useState, useEffect } from 'react';
import { Sparkles, Download, Monitor, Laptop, Tablet, Smartphone, X, Share } from 'lucide-react';

export default function PwaInstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [deviceType, setDeviceType] = useState('desktop');
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [showHelpGuide, setShowHelpGuide] = useState(false);

  // Check if already installed & running in standalone mode
  const isStandalone = 
    window.matchMedia('(display-mode: standalone)').matches || 
    window.navigator.standalone === true;

  useEffect(() => {
    // 0. Developer Force Reset & One-Time Auto Reset
    const isForce = window.location.search.includes('pwa-force');
    const isReset = window.location.search.includes('pwa-reset');

    if (isForce || isReset) {
      localStorage.removeItem('pwa-prompt-dismissed-date');
      sessionStorage.removeItem('pwa-prompt-shown-session');
    }

    const hasReset = localStorage.getItem('pwa-prompt-reset-force-v5') === 'true';
    if (!hasReset) {
      localStorage.removeItem('pwa-prompt-dismissed-date');
      sessionStorage.removeItem('pwa-prompt-shown-session');
      localStorage.setItem('pwa-prompt-reset-force-v5', 'true');
    }

    // 1. Device Type Detection (handling mobile, tablet, laptop, and desktop)
    const detectDevice = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setDeviceType('mobile');
      } else if (width >= 768 && width < 1024) {
        setDeviceType('tablet');
      } else if (width >= 1024 && width < 1440) {
        setDeviceType('laptop');
      } else {
        setDeviceType('desktop');
      }
    };

    detectDevice();
    window.addEventListener('resize', detectDevice);

    // 2. Calendar-Day Dismissal Logic (displays again on the next calendar day)
    const todayStr = new Date().toDateString(); // e.g. "Thu May 21 2026"
    const dismissedDate = localStorage.getItem('pwa-prompt-dismissed-date');
    const hasBeenDismissedToday = dismissedDate === todayStr;

    // Check if the prompt has already been shown/handled in the current tab session
    const hasBeenShownThisSession = sessionStorage.getItem('pwa-prompt-shown-session') === 'true';

    // 3. Force display on first visit of the session (or unconditionally if using developer force URL param)
    let sessionTimer;
    if (isForce || (!isStandalone && !hasBeenDismissedToday && !hasBeenShownThisSession)) {
      setShowPrompt(true);
      // Mark as shown using a short timeout to bypass React 18 Strict Mode double-mount
      // (only for standard visitors, so developer review ?pwa-force=true is persistent)
      if (!isForce) {
        sessionTimer = setTimeout(() => {
          sessionStorage.setItem('pwa-prompt-shown-session', 'true');
        }, 1500);
      }
    }

    // 4. Also register beforeunload listener as a safety fallback to write session state on refresh
    const handleBeforeUnload = () => {
      if (!isForce) {
        sessionStorage.setItem('pwa-prompt-shown-session', 'true');
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    // 5. Intercept browser native installation hook
    if (window.deferredPrompt) {
      setDeferredPrompt(window.deferredPrompt);
    }

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      window.deferredPrompt = e;
    };

    const handleCustomBeforeInstall = (e) => {
      setDeferredPrompt(e.detail);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('pwa-beforeinstallprompt', handleCustomBeforeInstall);

    // 6. Handle app installed event
    const handleAppInstalled = () => {
      setShowPrompt(false);
      setDeferredPrompt(null);
      window.deferredPrompt = null;
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('resize', detectDevice);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('pwa-beforeinstallprompt', handleCustomBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (sessionTimer) clearTimeout(sessionTimer);
    };
  }, [isStandalone]);

  const handleLater = () => {
    // Dismiss for the rest of today; display again tomorrow
    const todayStr = new Date().toDateString();
    localStorage.setItem('pwa-prompt-dismissed-date', todayStr);
    setShowPrompt(false);
    setShowIosGuide(false);
    setShowHelpGuide(false);
  };

  const handleInstall = async () => {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    
    // iOS Safari Flow
    if (isIOS) {
      setShowIosGuide(true);
      setShowPrompt(true);
      return;
    }

    // If native prompt event is ready, launch it
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowPrompt(false);
      } else {
        // Treat as later (dismissed today)
        const todayStr = new Date().toDateString();
        localStorage.setItem('pwa-prompt-dismissed-date', todayStr);
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    } else {
      // If browser hasn't fired the trigger yet, show the address bar guide
      setShowHelpGuide(true);
      setShowPrompt(true);
    }
  };

  // Get device-specific modal copy
  const getDeviceContent = () => {
    switch (deviceType) {
      case 'mobile':
        return {
          title: 'RMS on Mobile',
          icon: <Smartphone size={32} />,
          desc: 'Track school fees and salary details on the go, view mobile-friendly receipts instantly, and launch RMS straight from your home screen.',
          iconBg: 'bg-purple-50 text-purple-600'
        };
      case 'tablet':
        return {
          title: 'RMS on Tablet',
          icon: <Tablet size={32} />,
          desc: 'Enjoy portable financial management, touch-optimized receipts, and seamless navigation on your tablet screen.',
          iconBg: 'bg-purple-50 text-purple-600'
        };
      case 'laptop':
        return {
          title: 'RMS on Laptop',
          icon: <Laptop size={32} />,
          desc: 'Access receipts instantly, print faster, and run the system directly from your taskbar or app menu without browser clutter.',
          iconBg: 'bg-purple-50 text-purple-600'
        };
      case 'desktop':
      default:
        return {
          title: 'RMS on Desktop',
          icon: <Monitor size={32} />,
          desc: 'Access receipts instantly, print faster, and use the system with multi-monitor support or desktop shortcuts.',
          iconBg: 'bg-purple-50 text-purple-600'
        };
    }
  };

  if (!showPrompt) return null;

  const deviceContent = getDeviceContent();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-[3px] p-4 sm:p-6 animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-2xl relative animate-scale-in">
        <button 
          onClick={handleLater}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 h-8 w-8 flex items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
        >
          <X size={16} />
        </button>

        {!showIosGuide && !showHelpGuide ? (
          <>
            <div className="text-center animate-scale-in">
              <div className="mx-auto flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 mb-4 sm:mb-5">
                {deviceContent.icon}
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center justify-center gap-1.5 leading-snug">
                Install {deviceContent.title} <Sparkles size={18} className="text-amber-500 fill-amber-500 animate-pulse" />
              </h4>
              <p className="mt-3 text-sm font-semibold text-purple-600 leading-relaxed px-1 sm:px-2">
                Experience a smoother native app experience
              </p>
              <p className="mt-2 text-xs text-slate-500 leading-normal px-1 sm:px-2">
                {deviceContent.desc}
              </p>
            </div>

            <div className="mt-6 sm:mt-8 flex gap-3 sm:gap-4">
              <button
                onClick={handleLater}
                className="flex-1 py-3 sm:py-4 rounded-2xl border border-slate-200 text-slate-600 text-sm font-bold bg-white hover:bg-slate-50 transition-colors"
              >
                Later
              </button>
              <button
                onClick={handleInstall}
                className="flex-1 py-3 sm:py-4 rounded-2xl bg-purple-600 text-white text-sm font-bold shadow-lg shadow-purple-600/20 hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
              >
                <Download size={16} /> Install
              </button>
            </div>
          </>
        ) : showIosGuide ? (
          <IosInstructionCard onClose={handleLater} />
        ) : (
          <DesktopHelpInstruction onClose={handleLater} />
        )}
      </div>
    </div>
  );
}

// ==========================================
// iOS STEP-BY-STEP SPECIAL TUTORIAL CARDS
// ==========================================

function IosInstructionCard({ onClose }) {
  return (
    <div className="animate-scale-in text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 mb-4">
        <Share size={28} />
      </div>
      <h4 className="text-lg font-bold text-slate-900 tracking-tight">Install on iOS Safari</h4>
      <p className="mt-2 text-xs font-semibold text-slate-500 leading-relaxed px-2">
        To install the RMS application on your iPhone or iPad, open this site in Safari and follow these standard steps:
      </p>

      <div className="mt-5 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-3 text-left text-xs font-bold text-slate-700 max-w-sm mx-auto">
        <div className="flex items-center gap-3">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700 text-2xs">1</span>
          <span>Click the Safari <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800"><Share size={12} className="inline mr-0.5" /> Share</span> icon in Safari's toolbar.</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700 text-2xs">2</span>
          <span>Choose <span className="text-slate-900 font-extrabold">"Add to Home Screen"</span> from the standard menu options.</span>
        </div>
      </div>

      <button
        onClick={onClose}
        className="mt-6 w-full py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-colors"
      >
        Close Guide
      </button>
    </div>
  );
}

// ==========================================
// BROWSER INSTALLATION HELPER SHEETS
// ==========================================

function DesktopHelpInstruction({ onClose }) {
  return (
    <div className="animate-scale-in text-slate-900 text-left">
      <div className="flex gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
          <Download size={22} />
        </div>
        <div>
          <h4 className="text-base font-bold text-slate-900 tracking-tight">
            Browser Install Available
          </h4>
          <p className="mt-1 text-xs font-semibold text-slate-500 leading-relaxed">
            To install RMS right now:
          </p>
        </div>
      </div>

      <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col gap-2.5 text-xs font-bold text-slate-700">
        <div className="flex items-center gap-3">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700 text-2xs">1</span>
          <span>Look at the **right side** of your browser's address bar.</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700 text-2xs">2</span>
          <span>Click the **Install App** icon (looks like a monitor with an arrow or a <span className="text-purple-600 font-extrabold">+</span>).</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700 text-2xs">3</span>
          <span>Click **Install** in the confirmation popover.</span>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          onClick={onClose}
          className="py-2.5 px-6 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
