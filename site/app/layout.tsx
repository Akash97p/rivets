import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

export const metadata: Metadata = {
  title: "Rivets — C++ for beginners",
  description: "Rivets handles the first 30 minutes of setting up a C++ project so you can focus on writing code, not fighting build scripts. A friendly CLI that wraps CMake + Clang/GCC.",
  keywords: ["C++", "cmake", "clang", "gcc", "build system", "cli", "rivets", "riv"],
  authors: [{ name: "AKASH P" }],
  creator: "AKASH P",
  metadataBase: new URL("https://akash97p.github.io/rivets"),
  openGraph: {
    title: "Rivets — C++ for beginners",
    description: "The friendly C++ project bootstrapper. riv init. riv run. Done.",
    type: "website",
    url: "https://akash97p.github.io/rivets",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rivets — C++ for beginners",
    description: "The friendly C++ project bootstrapper.",
  },
  icons: {
    icon: [
      { url: "/rivets/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/rivets/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/rivets/favicon/favicon.ico" },
    ],
    apple: [{ url: "/rivets/favicon/apple-touch-icon.png" }],
  },
}

const themeInitScript = `(function(){try{var k='rivets-theme';var s=localStorage.getItem(k);var m=window.matchMedia('(prefers-color-scheme: dark)').matches;var dark=s ? (s==='dark' || (s==='system' && m)) : m;var r=document.documentElement;r.classList.toggle('dark',dark);r.style.colorScheme=dark?'dark':'light';}catch(e){}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Geist+Mono:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
