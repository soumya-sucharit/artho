import React, { useEffect, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { ModalShell } from "./FluidSheet";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export const PWAInstallButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
  };

  if (isInstalled) {
    return null;
  }

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={handleInstall}
        className="artho-btn-primary artho-press px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        aria-label="Install Artho PWA"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="artho-press px-3 py-1.5 rounded-full text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          aria-label="Install on iOS instructions"
        >
          <Share2 className="w-3.5 h-3.5 text-[var(--accent-fg)]" />
          <span>Install PWA</span>
        </button>

        {showIOSGuide && (
          <ModalShell
            titleId="ios-install-title"
            onClose={() => setShowIOSGuide(false)}
            maxWidthClass="max-w-sm"
          >
            <div className="p-6 space-y-3">
              <h3
                id="ios-install-title"
                className="text-base font-bold text-[var(--text-primary)]"
              >
                Install Artho on iPhone / iPad
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                1. Tap the <strong>Share</strong> button in your Safari toolbar
                below.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="artho-btn-primary artho-press w-full mt-2 min-h-[42px] py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </ModalShell>
        )}
      </>
    );
  }

  return null;
};
