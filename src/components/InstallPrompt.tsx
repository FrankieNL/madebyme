"use client";

import { useState, useEffect } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Check if already installed as PWA
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
      return;
    }

    // Check if previously dismissed
    if (sessionStorage.getItem("pwa-dismissed")) {
      setDismissed(true);
      return;
    }

    // iOS detection
    const isIosDevice =
      /iphone|ipad|ipod/i.test(navigator.userAgent) &&
      !(window.navigator as Navigator & { standalone?: boolean }).standalone;
    setIsIos(isIosDevice);

    // Android/Chrome install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function handleInstall() {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
    setInstallEvent(null);
  }

  function dismiss() {
    sessionStorage.setItem("pwa-dismissed", "1");
    setDismissed(true);
    setShowIosHint(false);
  }

  if (isInstalled || dismissed) return null;

  // Android: show install button
  if (installEvent) {
    return (
      <div className="mb-6 bg-[#1c1917] border border-[#c4622d]/30 rounded-sm p-4 flex items-center gap-3">
        <div className="flex-none w-10 h-10 bg-[#c4622d]/20 rounded-sm flex items-center justify-center">
          <svg className="w-5 h-5 text-[#c4622d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium">Installeer als app</p>
          <p className="text-[#78716c] text-xs mt-0.5">Snel toegang via je startscherm</p>
        </div>
        <div className="flex gap-2 flex-none">
          <button
            onClick={handleInstall}
            className="bg-[#c4622d] text-white text-xs px-3 py-2 rounded-sm hover:bg-[#a8522a] transition-colors"
          >
            Installeer
          </button>
          <button
            onClick={dismiss}
            className="text-[#78716c] hover:text-white text-xs px-2 py-2 transition-colors"
          >
            ✕
          </button>
        </div>
      </div>
    );
  }

  // iOS: show manual instructions
  if (isIos) {
    return (
      <div className="mb-6">
        {!showIosHint ? (
          <button
            onClick={() => setShowIosHint(true)}
            className="w-full bg-[#1c1917] border border-[#c4622d]/30 rounded-sm p-4 flex items-center gap-3 text-left"
          >
            <div className="flex-none w-10 h-10 bg-[#c4622d]/20 rounded-sm flex items-center justify-center">
              <svg className="w-5 h-5 text-[#c4622d]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-white text-sm font-medium">Installeer als app op iPhone</p>
              <p className="text-[#78716c] text-xs mt-0.5">Tik om te zien hoe</p>
            </div>
            <svg className="w-4 h-4 text-[#78716c]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        ) : (
          <div className="bg-[#1c1917] border border-[#c4622d]/30 rounded-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-white text-sm font-medium">Op je startscherm zetten</p>
              <button onClick={dismiss} className="text-[#78716c] hover:text-white text-xs p-1">✕</button>
            </div>
            <ol className="space-y-2.5">
              {[
                { icon: "⬆️", text: 'Tik op het Deel-icoon (het vierkantje met pijltje) onderaan Safari' },
                { icon: "➕", text: 'Scroll naar beneden en kies "Zet op beginscherm"' },
                { icon: "✅", text: 'Tik op "Voeg toe" rechtsboven' },
              ].map((step, i) => (
                <li key={i} className="flex gap-3 items-start">
                  <span className="text-base leading-tight mt-0.5">{step.icon}</span>
                  <p className="text-[#a8a29e] text-xs leading-relaxed">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    );
  }

  return null;
}
