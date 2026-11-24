"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowLeft, LoaderCircle, LogOut, UserRound } from "lucide-react"
import { authClient, refreshAuthBoundData } from "@/lib/auth/client"

export function ProfilePage({ name, email }: { name: string; email: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const initials = (name || email).split(/[\s@]+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")

  const signOut = async () => {
    setBusy(true)
    setError("")
    try {
      const result = await authClient.signOut()
      if (result.error) throw new Error("sign_out_failed")
      await refreshAuthBoundData(false)
      router.replace("/")
      router.refresh()
    } catch {
      setError("We couldn’t sign you out. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-page-header"><Link href="/" className="public-brand" aria-label="MANARA TECH home"><span className="public-brand-mark" aria-hidden="true"><Image src="/manara-symbol.svg" alt="" width={32} height={32} /></span><span>MANARA TECH</span></Link></header>
      <section className="auth-card profile-card" aria-labelledby="profile-title">
        <Link href="/" className="auth-back"><ArrowLeft size={15} />Back to MANARA TECH</Link>
        <span className="profile-avatar"><UserRound size={25} /><span>{initials}</span></span>
        <h1 id="profile-title">Your profile</h1>
        <p className="auth-intro">Manage your account and continue where you left off.</p>
        <div className="profile-details"><span>Name</span><strong>{name || "MANARA TECH learner"}</strong><span>Email</span><strong>{email}</strong></div>
        <Link className="auth-submit profile-journey" href="/#your-learning-journey">My Learning Journey</Link>
        {error && <p className="auth-message" role="alert">{error}</p>}
        <button className="profile-logout" type="button" onClick={() => void signOut()} disabled={busy}>{busy ? <LoaderCircle className="premium-spinner" size={16} /> : <LogOut size={16} />}Log out</button>
      </section>
    </main>
  )
}
