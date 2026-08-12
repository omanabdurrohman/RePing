import type { Metadata, Viewport } from "next";
import "./globals.css";
import Script from "next/script";

export const metadata: Metadata = {
  title: "Re:PING — Jadwal Balas Chat",
  description: "Pengingat jadwal balas chat dan pergantian shift admin.",
  applicationName: "Re:PING",
  keywords: ["re:ping", "jadwal", "balas chat", "reminder", "shift", "admin"],
  authors: [{ name: "Re:PING" }],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Re:PING",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    title: "Re:PING — Jadwal Balas Chat",
    description: "Pengingat jadwal balas chat dan pergantian shift admin.",
    siteName: "Re:PING",
  },
};


export const viewport: Viewport = {
  themeColor: "#FFA1C2",
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('reping_settings');
    var theme = 'light';
    if (saved) {
      var parsed = JSON.parse(saved);
      if (parsed && parsed.appearance && parsed.appearance.theme) {
        theme = parsed.appearance.theme;
      }
    }
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Safe-area support */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#FFA1C2" />
        <meta name="msapplication-tap-highlight" content="no" />
      </head>
      <body className="min-h-screen bg-background text-text-primary antialiased selection:bg-primary/30">
        {children}

        {/* Service Worker Registration */}
        <Script
          id="sw-register"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js', { scope: '/' })
                    .then(function(reg) {
                      console.log('[SW] Registered:', reg.scope);
                    })
                    .catch(function(err) {
                      console.warn('[SW] Registration failed:', err);
                    });
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
