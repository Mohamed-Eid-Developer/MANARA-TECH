import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "FeynLoop — Find a career path that fits",
  description: "Discover a career that fits your strengths or build the skills for the one you want with focused, market-aware learning.",
  openGraph: { title: "FeynLoop — Find a career path that fits", description: "Discover your direction, build relevant skills, and take your next career step with confidence.", type: "website" },
  applicationName: "FeynLoop",
  icons: { icon: "/icon.svg" },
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
