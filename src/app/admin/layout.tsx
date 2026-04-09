import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Made by Me – Beheer",
  description: "Beheer je kunstgallerij",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Made by Me",
    startupImage: ["/icons/apple-touch-icon.png"],
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#1c1917",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <PwaRegistration />
    </>
  );
}

function PwaRegistration() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js')
                .then(function(reg) { console.log('SW geregistreerd:', reg.scope); })
                .catch(function(err) { console.log('SW fout:', err); });
            });
          }
        `,
      }}
    />
  );
}
