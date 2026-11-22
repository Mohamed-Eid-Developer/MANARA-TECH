import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "MANARA TECH — Career learning and development",
  description: "Explore career directions, build in-demand skills, and follow a personalized learning roadmap with MANARA TECH.",
  openGraph: { title: "MANARA TECH — Career learning and development", description: "Explore career paths, understand your skill gaps, and build a focused learning roadmap with MANARA TECH.", siteName: "MANARA TECH", type: "website" },
  applicationName: "MANARA TECH",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
}

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f7f9fc",
  width: "device-width",
  initialScale: 1,
  userScalable: true,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
