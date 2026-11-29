import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BrewHood Coffee — Employee Ledger",
    template: "%s · BrewHood Coffee",
  },
  description: "Employee sales & collections ledger for BrewHood Coffee.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0c0a" },
  ],
};

// Runs before first paint so there's no flash of the wrong theme.
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.classList.add(t);}catch(e){}})();`;

// The session provider is intentionally NOT mounted here: only the manager
// dashboard reads the session on the client, so the public pages skip the
// extra /api/auth/session request and its JavaScript.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <a href="#main" className="bh-skip">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
