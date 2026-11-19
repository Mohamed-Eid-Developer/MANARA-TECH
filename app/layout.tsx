import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "FeynLoop — Career skill assessment and learning roadmap",
  description: "Assess your career skills with CV-informed questions, discover strengths and skill gaps, and follow a personalized development roadmap.",
  openGraph: { title: "FeynLoop — Career skill assessment and learning roadmap", description: "Validate your skills, understand role-aligned gaps, and build a focused learning roadmap with FeynLoop.", type: "website" },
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
