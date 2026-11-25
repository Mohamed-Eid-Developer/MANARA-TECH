import Image from "next/image"
import {
  ArrowUpRight, Award, BookOpenCheck, Check, ChevronRight,
  CirclePlay, Code2, Flame, Flag, Lightbulb, Sparkles, Target, Trophy,
} from "lucide-react"
import type { Language } from "./types"

export function DashboardView({ lang, name, xp, streak, onNavigate, onChallenge }: {
  lang: Language
  name: string
  xp: number
  streak: number
  onNavigate: (section: "discover" | "analyze" | "roadmap" | "leaderboard") => void
  onChallenge: () => void
}) {
  const ar = lang === "ar"
  const week = ar ? ["س", "ح", "ن", "ث", "ر", "خ", "ج"] : ["M", "T", "W", "T", "F", "S", "S"]
  const days = ar ? ["٢", "٣", "٤", "٥", "٦", "٧", "٨"] : ["12", "13", "14", "15", "16", "17", "18"]

  return (
    <div className="view-stack">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">{ar ? "الأربعاء، ١٨ يونيو ٢٠٢٥" : "WEDNESDAY, JUNE 18, 2025"}</p>
          <h1>{ar ? `أهلاً بعودتك، ${name}` : `Welcome back, ${name}`}<span className="wave-mark">✦</span></h1>
          <p className="welcome-copy">{ar ? "خطوة صغيرة اليوم، فرق كبير في مستقبلك." : "A small step today makes a big difference in your future."}</p>
        </div>
        <button className="button button-primary" onClick={() => onNavigate("roadmap")}>
          <BookOpenCheck size={17} />{ar ? "تابع خطتك" : "Continue learning"}<ArrowUpRight size={16} />
        </button>
      </section>

      <section className="stats-grid" aria-label={ar ? "إحصائيات التقدم" : "Progress stats"}>
        <article className="stat-card"><div className="stat-icon violet"><Sparkles size={18} /></div><div className="stat-label">{ar ? "إجمالي النقاط" : "Total XP"}</div><div className="stat-number">{xp.toLocaleString()} <span>{ar ? "نقطة" : "XP"}</span></div><div className="stat-foot"><span className="positive">+180</span> {ar ? "هذا الأسبوع" : "this week"}</div></article>
        <article className="stat-card"><div className="stat-icon orange"><Flame size={18} /></div><div className="stat-label">{ar ? "سلسلة التعلّم" : "Learning streak"}</div><div className="stat-number">{streak} <span>{ar ? "أيام" : "days"}</span></div><div className="stat-foot">{ar ? "يوم واحد للمحطة التالية" : "1 day to your next milestone"}</div></article>
        <article className="stat-card"><div className="stat-icon blue"><Target size={18} /></div><div className="stat-label">{ar ? "الهدف الأسبوعي" : "Weekly goal"}</div><div className="stat-number">3.5 <span>/ 5 {ar ? "ساعات" : "hrs"}</span></div><div className="goal-track"><span style={{ width: "70%" }} /></div></article>
        <article className="stat-card level-card"><div className="stat-icon mint"><Award size={18} /></div><div className="stat-label">{ar ? "المستوى الحالي" : "Current level"}</div><div className="stat-number">04 <span>{ar ? "المستكشف" : "Explorer"}</span></div><div className="level-progress"><span>{ar ? "760 نقطة للمستوى التالي" : "760 XP to next level"}</span><div className="goal-track"><span style={{ width: "58%" }} /></div></div></article>
      </section>

      <section className="path-grid" aria-label={ar ? "ابدأ رحلتك" : "Choose your next step"}>
        <button className="path-card discover-card" onClick={() => onNavigate("discover")}>
          <span className="path-card-image" aria-hidden="true"><Image src="/discover-career-photo.png" alt="" fill sizes="(max-width: 760px) 40vw, 20vw" /></span>
          <span className="path-arrow"><ArrowUpRight size={18} /></span>
          <span className="path-kicker">{ar ? "استكشاف المسار" : "CAREER DISCOVERY"}</span>
          <strong>{ar ? "اكتشف المسار المناسب لك" : "Find your next direction"}</strong>
          <span className="path-description">{ar ? "تعرّف على المجالات التي تتوافق مع اهتماماتك ونقاط قوتك." : "Explore roles that fit your strengths, interests, and way of thinking."}</span>
          <span className="path-cta">{ar ? "ابدأ التقييم" : "Start your assessment"}<ChevronRight size={16} /></span>
        </button>
        <button className="path-card analyze-card" onClick={() => onNavigate("analyze")}>
          <span className="path-card-image" aria-hidden="true"><Image src="/analyze-career-photo.png" alt="" fill sizes="(max-width: 760px) 40vw, 20vw" /></span>
          <span className="path-arrow"><ArrowUpRight size={18} /></span>
          <span className="path-kicker">{ar ? "تحليل المسار المهني" : "CAREER ANALYSIS"}</span>
          <strong>{ar ? "حلّل سيرتك الذاتية" : "Make your next move count"}</strong>
          <span className="path-description">{ar ? "قارن مهاراتك بمتطلبات السوق وابنِ خطة تطوير واضحة." : "Compare your skills with market expectations and build a focused plan."}</span>
          <span className="path-cta">{ar ? "ابدأ التحليل" : "Analyze my CV"}<ChevronRight size={16} /></span>
        </button>
      </section>

      <div className="content-grid dashboard-lower">
        <section className="panel roadmap-panel">
          <div className="panel-heading"><div><p className="eyebrow">{ar ? "مسارك الحالي" : "YOUR CURRENT PATH"}</p><h2>{ar ? "هندسة البيانات" : "Data Engineering"}</h2></div><button className="text-button" onClick={() => onNavigate("roadmap")}>{ar ? "عرض الخطة" : "View roadmap"}<ArrowUpRight size={15} /></button></div>
          <p className="muted small-copy">{ar ? "المرحلة الأولى · أساسيات Python" : "Stage 1 · Python foundations"}</p>
          <div className="roadmap-progress"><div><strong>{ar ? "٤٢٪" : "42%"}</strong><span>{ar ? "مكتمل" : "completed"}</span></div><div className="goal-track"><span style={{ width: "42%" }} /></div></div>
          <div className="module-row"><span className="module-check"><Check size={14} /></span><div><strong>{ar ? "المتغيرات وأنواع البيانات" : "Variables & data types"}</strong><span>{ar ? "٤ دروس · ٣٥ دقيقة" : "4 lessons · 35 min"}</span></div><span className="done-label">{ar ? "مكتمل" : "Done"}</span></div>
          <div className="module-row active-module"><span className="module-play"><CirclePlay size={16} /></span><div><strong>{ar ? "الشروط والحلقات" : "Conditions & loops"}</strong><span>{ar ? "الدرس التالي · ١٢ دقيقة" : "Up next · 12 min"}</span></div><button className="icon-button" aria-label={ar ? "افتح الدرس" : "Open lesson"} onClick={() => onNavigate("roadmap")}><ChevronRight size={17} /></button></div>
        </section>

        <section className="panel streak-panel">
          <div className="panel-heading"><div><p className="eyebrow">{ar ? "حافظ على الاستمرارية" : "KEEP YOUR MOMENTUM"}</p><h2>{ar ? "أيام نشاطك" : "Your learning rhythm"}</h2></div><span className="streak-pill"><Flame size={15} /> {streak} {ar ? "أيام" : "days"}</span></div>
          <div className="week-calendar">{week.map((day, i) => <div className="calendar-day" key={`${day}-${i}`}><span>{day}</span><span className={`day-dot ${i < 4 ? "is-active" : i === 4 ? "is-today" : ""}`}>{i < 4 ? <Check size={12} /> : days[i]}</span></div>)}</div>
          <div className="gentle-note"><span className="note-icon"><Lightbulb size={16} /></span><span>{ar ? "جلسة قصيرة اليوم تحافظ على سلسلتك وتقرّبك من شارة الأسبوع." : "A short session today keeps your streak alive and brings you closer to your weekly badge."}</span></div>
        </section>
      </div>

      <div className="content-grid bottom-grid">
        <section className="panel challenge-panel">
          <div className="challenge-art"><span><Code2 size={23} /></span><div className="art-lines"><i /><i /><i /></div></div>
          <div className="challenge-copy"><p className="eyebrow">{ar ? "تحدّي اليوم · ٥ دقائق" : "TODAY’S CHALLENGE · 5 MIN"}</p><h2>{ar ? "رتّب خط أنابيب البيانات" : "Debug the data pipeline"}</h2><p className="muted">{ar ? "لغز SQL صغير يختبر مهاراتك في ترتيب البيانات." : "A tiny SQL puzzle to sharpen your data ordering skills."}</p><button className="button button-secondary" onClick={onChallenge}>{ar ? "ابدأ التحدي" : "Start challenge"}<ChevronRight size={16} /></button></div>
          <span className="demo-tag"><Sparkles size={12} />{ar ? "تجريبي" : "DEMO"}</span>
        </section>
        <section className="panel achievement-panel">
          <div className="panel-heading"><div><p className="eyebrow">{ar ? "إنجازاتك" : "YOUR ACHIEVEMENTS"}</p><h2>{ar ? "خطوات تستحق الاحتفال" : "Little wins, big momentum"}</h2></div><button className="icon-button" aria-label={ar ? "عرض لوحة المتصدرين" : "View leaderboard"} onClick={() => onNavigate("leaderboard")}><ArrowUpRight size={17} /></button></div>
          <div className="achievement-list"><div className="achievement-item"><span className="badge-art badge-blue"><BookOpenCheck size={18} /></span><div><strong>{ar ? "أول خطوة" : "First steps"}</strong><span>{ar ? "أكملت أول وحدة تعليمية" : "Completed your first module"}</span></div><span className="achievement-date">{ar ? "اليوم" : "Today"}</span></div><div className="achievement-item"><span className="badge-art badge-amber"><Flame size={18} /></span><div><strong>{ar ? "٣ أيام من التعلّم" : "3-day streak"}</strong><span>{ar ? "استمرارية رائعة، تابع!" : "A lovely learning rhythm"}</span></div><span className="achievement-date">{ar ? "أمس" : "Yesterday"}</span></div></div>
        </section>
      </div>

      <section className="leaderboard-peek">
        <div className="leaderboard-copy"><span className="leader-icon"><Trophy size={19} /></span><div><p className="eyebrow">{ar ? "مجتمع MANARA TECH" : "MANARA TECH COMMUNITY"}</p><h2>{ar ? "أنت في المركز ١٢ هذا الأسبوع" : "You’re #12 on this week’s board"}</h2><p>{ar ? "تحتاج إلى ١٢٠ نقطة فقط لتصل إلى المركز التالي. التعلّم هو الفوز الحقيقي." : "Only 120 XP to the next spot. Learning is the real win."}</p></div></div>
        <button className="button button-outline" onClick={() => onNavigate("leaderboard")}>{ar ? "لوحة المتصدرين" : "Open leaderboard"}<ArrowUpRight size={16} /></button>
      </section>
    </div>
  )
}
