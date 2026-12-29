import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Noto_Sans_Kannada, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"], display: "swap" });
const kannada = Noto_Sans_Kannada({ variable: "--font-noto-kannada", subsets: ["kannada"], weight: ["400", "500", "600"], display: "swap" });
const devanagari = Noto_Sans_Devanagari({ variable: "--font-noto-devanagari", subsets: ["devanagari"], weight: ["400", "500", "600"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Vaidya · AI co-pilot for hospitals", template: "%s · Vaidya" },
  description:
    "One AI co-pilot for every team in your hospital, on one source of truth. Prototype with synthetic data by LiquidMind AI.",
};

export const viewport: Viewport = { themeColor: "#0f6e6e", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before paint so there is no flash (BR-15). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('vaidya:theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
      </head>
      <body className={`${inter.variable} ${mono.variable} ${kannada.variable} ${devanagari.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
