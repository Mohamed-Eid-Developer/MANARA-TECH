"use client"

import { useState } from "react"
import { Check, ChevronDown, ChevronRight } from "lucide-react"
import type { CareerRecommendation, DiscoveryLanguage } from "@/lib/career-discovery-types"

type Copy = {
  fit: string
  practical: string
  thinking: string
  preference: string
  why: string
  reality: string
  learningCurve: string
  skills: string
  choose: string
  selected: string
}

const copy: Record<DiscoveryLanguage, Copy> = {
  en: {
    fit: "fit indicator", practical: "Practical challenge", thinking: "Thinking pattern", preference: "Activity preference", why: "Why this path fits", reality: "Career reality", learningCurve: "Learning curve", skills: "Useful skills to explore", choose: "Choose this path", selected: "Selected path",
  },
  ar: {
    fit: "مؤشر توافق", practical: "التحدي العملي", thinking: "أسلوب التفكير", preference: "تفضيل النشاط", why: "لماذا يناسبك هذا المسار؟", reality: "طبيعة العمل", learningCurve: "منحنى التعلّم", skills: "مهارات مفيدة لاستكشافها", choose: "اختر هذا المسار", selected: "المسار المحدد",
  },
}

export function CareerDiscoveryResults({ recommendations, lang, selectedCareer, onSelectCareer }: {
  recommendations: CareerRecommendation[]
  lang: DiscoveryLanguage
  selectedCareer: string | null
  onSelectCareer: (role: CareerRecommendation["role"]) => void
}) {
  const t = copy[lang]
  const [expandedRole, setExpandedRole] = useState<string | null>(recommendations[0]?.role ?? null)

  return (
    <div className="career-results discovery-results-grid">
      {recommendations.map((recommendation, index) => {
        const isSelected = selectedCareer === recommendation.role
        const detailsId = `discovery-details-${index}`
        return (
          <article className={`career-card discovery-career-card ${isSelected ? "career-selected" : ""}`} key={recommendation.role}>
            <div className="career-card-top">
              <span className={`career-rank career-rank-${index}`} aria-label={`${lang === "ar" ? "الترتيب" : "Rank"} ${index + 1}`}>{String(index + 1).padStart(2, "0")}</span>
              <div className="career-match"><strong>{recommendation.score}%</strong><span>{t.fit}</span></div>
            </div>
            <h3>{recommendation.title[lang]}</h3>
            <p className="career-reason">{recommendation.evidence.thinking[lang]}</p>
            <div className="discovery-score-breakdown" aria-label={lang === "ar" ? "تفصيل مؤشر التوافق" : "Fit score breakdown"}>
              <span>{t.practical}<strong>{recommendation.practicalScore}%</strong></span>
              <span>{t.thinking}<strong>{recommendation.behavioralScore}%</strong></span>
              <span>{t.preference}<strong>{recommendation.preferenceScore}%</strong></span>
            </div>
            <p className={`discovery-practical-evidence ${recommendation.practicalCorrect ? "is-positive" : "is-practice"}`}>
              <span>{t.practical}</span>{recommendation.evidence.practical[lang]}
            </p>
            <button
              type="button"
              className="why-toggle"
              aria-expanded={expandedRole === recommendation.role}
              aria-controls={detailsId}
              onClick={() => setExpandedRole(expandedRole === recommendation.role ? null : recommendation.role)}
            >
              {t.why}<ChevronDown size={15} className={expandedRole === recommendation.role ? "rotate-icon" : ""} />
            </button>
            {expandedRole === recommendation.role && <div className="career-details discovery-career-details" id={detailsId}>
              <p><strong>{t.thinking}</strong>{recommendation.evidence.thinking[lang]}</p>
              <p><strong>{t.practical}</strong>{recommendation.evidence.practical[lang]}</p>
              {recommendation.evidence.preference && <p><strong>{t.preference}</strong>{recommendation.evidence.preference[lang]}</p>}
              <p><strong>{t.reality}</strong>{recommendation.careerReality[lang]}</p>
              <p><strong>{t.learningCurve}</strong>{recommendation.learningCurve[lang]}</p>
              <div className="skill-chip-list"><span className="sr-only">{t.skills}</span>{recommendation.skills.map((skill, skillIndex) => <span className="skill-chip" key={`${recommendation.role}-${skillIndex}`}>{skill[lang]}</span>)}</div>
            </div>}
            <button type="button" className="button button-secondary career-cta" onClick={() => onSelectCareer(recommendation.role)}>
              {isSelected ? <><Check size={16} />{t.selected}</> : <>{t.choose}<ChevronRight size={16} /></>}
            </button>
          </article>
        )
      })}
    </div>
  )
}
