import React, { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, X } from 'lucide-react';

const CONSENT_STORAGE_KEY = 'toolstack_cookie_consent';

type ConsentChoice = 'all' | 'essential';

function applyAdSenseConsentMode(choice: ConsentChoice) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    adsbygoogle?: { requestNonPersonalizedAds?: number; pauseAdRequests?: number };
  };
  w.adsbygoogle = w.adsbygoogle || ([] as unknown as { requestNonPersonalizedAds?: number });
  if (choice === 'essential') {
    w.adsbygoogle.requestNonPersonalizedAds = 1;
  } else {
    w.adsbygoogle.requestNonPersonalizedAds = 0;
  }
}

export const CookieConsentBanner: React.FC<{ onOpenPrivacyPolicy?: () => void }> = ({
  onOpenPrivacyPolicy,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY) as ConsentChoice | null;
      if (saved === 'all' || saved === 'essential') {
        applyAdSenseConsentMode(saved);
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
    } catch {
      setIsVisible(true);
    }

    const handleOpenSettings = () => {
      setIsVisible(true);
    };
    window.addEventListener('toolstack_open_cookie_settings', handleOpenSettings);
    return () => {
      window.removeEventListener('toolstack_open_cookie_settings', handleOpenSettings);
    };
  }, []);

  const handleSaveChoice = (choice: ConsentChoice) => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage quota errors
    }
    applyAdSenseConsentMode(choice);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and Privacy Preferences"
      className="fixed bottom-16 md:bottom-4 left-3 right-3 sm:left-auto sm:right-4 z-50 max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-2xl text-slate-700 dark:text-slate-200 animate-in fade-in duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
            <Cookie className="w-4 h-4" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xs font-black text-slate-900 dark:text-white tracking-tight">
              Cookie &amp; Ad Preferences
            </h2>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              ToolStack stores essential browser preferences locally and partners with Google AdSense. Choose whether to allow advertising cookies or restrict ads to non-personalized mode.{' '}
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  if (onOpenPrivacyPolicy && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) {
                    e.preventDefault();
                    onOpenPrivacyPolicy();
                  }
                }}
                className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
              >
                Privacy Policy
              </a>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleSaveChoice('essential')}
          aria-label="Dismiss with essential only"
          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => handleSaveChoice('essential')}
          className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => handleSaveChoice('all')}
          className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-sm transition-colors flex items-center gap-1 cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Accept All</span>
        </button>
      </div>
    </div>
  );
};
