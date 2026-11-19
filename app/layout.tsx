import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "FeynLoop — Your career learning journey",
  description: "Explore a career path or build toward a target role with focused learning roadmaps, hands-on challenges, and clear progress tracking.",
  openGraph: { title: "FeynLoop — Your career learning journey", description: "Explore a career path, build relevant skills, and track your progress with focused roadmaps and hands-on learning.", type: "website" },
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
