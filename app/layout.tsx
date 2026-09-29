import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CyberQuant — NexaBank Financial Services",
  description: "Enterprise cyber-risk quantification and decision platform.",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234CC9F0' stroke-width='2'%3E%3Cpath d='M12 2 3 6v6c0 5 4 9 9 10 5-1 9-5 9-10V6z'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  themeColor: "#070B12",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-bg0 font-sans text-textPrimary antialiased">
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#0C111B",
              border: "1px solid #223047",
              color: "#F5F7FA",
            },
          }}
        />
      </body>
    </html>
  );
}
