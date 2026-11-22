import type {
  AssessmentBundle, CareerAssessmentQuestion, CareerAssessmentResults,
  ExperienceLevel, ExtractedSkill, RoadmapStage, SkillAssessment,
} from "./career-assessment-types"

interface QuestionTemplate {
  skill: string
  prompt: string
  options?: string[]
  correctOption?: number
  rubric: string[]
}

interface SkillSignal {
  name: string
  terms: string[]
}

interface RoleProfile {
  essentials: string[]
  skillSignals: SkillSignal[]
  multipleChoice: [QuestionTemplate, QuestionTemplate]
  scenario: string
  scenarioFollowup: string
  scenarioRubric: string[]
  problem: QuestionTemplate
  fundamentals: QuestionTemplate
  tools: string[]
  project: string
  resources: { label: string; url: string }[]
}

const profiles: Record<string, RoleProfile> = {
  "Data Engineer": {
    essentials: ["SQL", "Python", "Data modeling", "Pipeline reliability", "Orchestration", "Cloud data storage"],
    skillSignals: [
      { name: "SQL", terms: ["sql", "postgresql", "mysql", "bigquery", "snowflake"] },
      { name: "Python", terms: ["python", "pandas"] },
      { name: "Apache Airflow", terms: ["airflow"] },
      { name: "Apache Spark", terms: ["spark", "pyspark"] },
      { name: "AWS", terms: ["aws", "s3", "glue", "redshift"] },
      { name: "Docker", terms: ["docker", "container"] },
      { name: "Kafka", terms: ["kafka"] },
      { name: "dbt", terms: ["dbt"] },
      { name: "ETL", terms: ["etl", "elt", "data pipeline"] },
      { name: "Data modeling", terms: ["data modeling", "dimensional model", "star schema"] },
    ],
    multipleChoice: [
      { skill: "SQL", prompt: "A fact table is joined to a dimension that unexpectedly contains two rows per key. What is the most likely cause of the doubled totals?", options: ["The join is multiplying fact rows because the dimension key is not unique", "The database rounded the numeric values", "The SELECT clause needs DISTINCT on every column", "The table needs a larger storage partition"], correctOption: 0, rubric: ["join", "key", "duplicate"] },
      { skill: "Pipeline reliability", prompt: "A batch may be retried after a timeout, even when its first attempt actually wrote some rows. Which design best prevents duplicate output?", options: ["Append the full batch on every retry", "Use a stable batch key and an idempotent upsert or merge", "Disable all retries", "Increase the job memory limit"], correctOption: 1, rubric: ["idempotent", "upsert", "merge"] },
    ],
    scenario: "A scheduled data pipeline starts missing late-arriving records after daily volume doubles. Describe the first checks you would make, the failure mode you are testing, and how you would validate a safe rerun.",
    scenarioFollowup: "A corrected pipeline must reprocess last week’s partition, but the destination may already contain some of those rows. Describe a safe recovery plan and the checks you would run before publishing the refreshed data.",
    scenarioRubric: ["late", "partition", "backfill", "idempotent", "checkpoint", "reprocess", "duplicate"],
    problem: { skill: "Data quality", prompt: "Two source feeds disagree about a customer status, and a downstream report must remain explainable. Propose a reconciliation approach, the data you would preserve, and a check that would catch regressions.", rubric: ["source", "rule", "history", "reconcile", "test", "lineage"] },
    fundamentals: { skill: "Data modeling", prompt: "A fact table is growing quickly. Explain what partitioning can improve, one cost it introduces, and how you would choose a partition key.", rubric: ["partition", "query", "prune", "skew", "cost", "key"] },
    tools: ["Apache Airflow", "dbt", "Apache Spark", "Cloud object storage"],
    project: "Build a small, restartable ELT pipeline that ingests a public dataset, handles a late batch, and exposes a tested analytical model.",
    resources: [
      { label: "Python tutorial", url: "https://docs.python.org/3/tutorial/" },
      { label: "PostgreSQL tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html" },
      { label: "Apache Airflow tutorial", url: "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/" },
      { label: "Docker getting started", url: "https://docs.docker.com/get-started/" },
    ],
  },
  "Data Analyst": {
    essentials: ["SQL", "Data interpretation", "Statistics", "Data visualization", "Metric definition", "Data quality"],
    skillSignals: [
      { name: "SQL", terms: ["sql", "postgresql", "mysql", "bigquery"] },
      { name: "Excel", terms: ["excel", "spreadsheet", "pivot table"] },
      { name: "Python", terms: ["python", "pandas"] },
      { name: "Tableau", terms: ["tableau"] },
      { name: "Power BI", terms: ["power bi", "dax"] },
      { name: "Statistics", terms: ["statistics", "statistical", "regression", "hypothesis test"] },
      { name: "Data visualization", terms: ["dashboard", "visualization", "data visualization"] },
      { name: "Looker", terms: ["looker", "lookml"] },
    ],
    multipleChoice: [
      { skill: "Statistics", prompt: "Two groups have very different sample sizes and one contains extreme values. Which summary is usually the safest first comparison?", options: ["Compare the medians and inspect the distributions", "Compare only the largest group's mean", "Add the two group totals together", "Remove the extreme values without checking them"], correctOption: 0, rubric: ["median", "distribution", "outlier"] },
      { skill: "SQL", prompt: "You need customers whose total spend is over a threshold. Which SQL clause filters after the aggregation?", options: ["WHERE", "HAVING", "ORDER BY", "LIMIT"], correctOption: 1, rubric: ["having", "aggregate", "group"] },
    ],
    scenario: "A dashboard shows a sudden conversion drop after a reporting change. Explain how you would separate a real behavior change from an instrumentation, denominator, or filter issue before presenting the result.",
    scenarioFollowup: "A stakeholder requests a year-over-year comparison, but the population and tracking rules changed halfway through the period. Explain how you would make the comparison useful without hiding the limitation.",
    scenarioRubric: ["denominator", "instrument", "filter", "segment", "cohort", "source", "definition"],
    problem: { skill: "Metric design", prompt: "A stakeholder asks for one number called 'active users.' Define a defensible metric, specify its time window and exclusions, and describe one way to test whether it answers the business question.", rubric: ["definition", "window", "event", "exclusion", "validate", "stakeholder"] },
    fundamentals: { skill: "Statistical reasoning", prompt: "A campaign group has a higher conversion rate than a comparison group. Explain why this alone does not establish causation and what evidence you would seek next.", rubric: ["selection", "confound", "random", "sample", "causation", "experiment"] },
    tools: ["SQL", "Python / pandas", "Tableau", "Power BI"],
    project: "Create a reproducible analysis of a public dataset with a documented metric definition, a quality check, and a concise decision-ready dashboard.",
    resources: [
      { label: "SQLBolt interactive lessons", url: "https://sqlbolt.com/" },
      { label: "pandas user guide", url: "https://pandas.pydata.org/docs/user_guide/" },
      { label: "Tableau learning", url: "https://www.tableau.com/learn/training" },
      { label: "Statistics foundations", url: "https://www.khanacademy.org/math/statistics-probability" },
    ],
  },
  "Backend Developer": {
    essentials: ["HTTP and APIs", "SQL and data integrity", "Error handling", "Testing", "Performance", "Security fundamentals"],
    skillSignals: [
      { name: "Node.js", terms: ["node.js", "nodejs", "express"] },
      { name: "TypeScript", terms: ["typescript"] },
      { name: "Java", terms: ["java", "spring"] },
      { name: "Python", terms: ["python", "django", "fastapi"] },
      { name: "PostgreSQL", terms: ["postgresql", "postgres", "sql"] },
      { name: "REST APIs", terms: ["rest api", "restful", "http api"] },
      { name: "Docker", terms: ["docker", "container"] },
      { name: "AWS", terms: ["aws", "lambda", "ec2"] },
      { name: "Redis", terms: ["redis", "cache"] },
      { name: "GraphQL", terms: ["graphql"] },
    ],
    multipleChoice: [
      { skill: "Data integrity", prompt: "Two requests can reserve the last item at nearly the same time. Which approach best protects the inventory invariant?", options: ["Read the quantity, then update it in a separate unguarded request", "Use an atomic conditional update or transaction and verify the affected row", "Cache the quantity for a longer time", "Return success before writing"], correctOption: 1, rubric: ["atomic", "transaction", "condition", "invariant"] },
      { skill: "HTTP and APIs", prompt: "A client retries a request after losing the response. Which design most directly makes a create operation safe to retry?", options: ["Use an idempotency key and deduplicate the operation", "Increase the response timeout", "Return a different status code each time", "Disable request logging"], correctOption: 0, rubric: ["idempotency", "key", "deduplicate"] },
    ],
    scenario: "A service endpoint becomes slow at peak traffic after a release. Describe the evidence you would gather, the dependency or query failure you would isolate first, and how you would verify a rollback or fix.",
    scenarioFollowup: "A downstream dependency times out only for one request path, while retrying increases load. Explain how you would limit the impact, find the cause, and protect data consistency during recovery.",
    scenarioRubric: ["trace", "profile", "query", "timeout", "log", "rollback", "latency"],
    problem: { skill: "API design", prompt: "Design pagination for a changing collection where new records arrive during browsing. Explain how you would keep pages stable and what trade-off your choice makes.", rubric: ["cursor", "stable", "order", "offset", "duplicate", "trade"] },
    fundamentals: { skill: "Transactions", prompt: "A workflow writes to two tables and can fail after the first write. Explain how a transaction or compensating action can preserve consistency, and one limitation to consider.", rubric: ["transaction", "atomic", "rollback", "consistency", "compensate", "isolation"] },
    tools: ["PostgreSQL", "Docker", "Redis", "OpenTelemetry"],
    project: "Build a small API with validation, pagination, an idempotent write path, automated tests, and observable failure handling.",
    resources: [
      { label: "Node.js guides", url: "https://nodejs.org/en/learn" },
      { label: "MDN HTTP overview", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview" },
      { label: "PostgreSQL tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html" },
      { label: "Docker getting started", url: "https://docs.docker.com/get-started/" },
    ],
  },
  "AI / ML Engineer": {
    essentials: ["Python", "Data preparation", "Model evaluation", "Experiment design", "Serving and monitoring", "Responsible model use"],
    skillSignals: [
      { name: "Python", terms: ["python"] },
      { name: "PyTorch", terms: ["pytorch", "torch"] },
      { name: "TensorFlow", terms: ["tensorflow", "keras"] },
      { name: "scikit-learn", terms: ["scikit-learn", "sklearn"] },
      { name: "pandas", terms: ["pandas"] },
      { name: "SQL", terms: ["sql", "postgresql", "bigquery"] },
      { name: "Hugging Face", terms: ["hugging face", "transformers"] },
      { name: "Model evaluation", terms: ["model evaluation", "precision", "recall", "f1 score"] },
      { name: "LLMs", terms: ["llm", "large language model", "embedding"] },
    ],
    multipleChoice: [
      { skill: "Data preparation", prompt: "A preprocessing step learns means and standard deviations from all rows before the train/test split. What is the main concern?", options: ["The feature names will change", "Information can leak from the test set into training", "The model will always underfit", "The dataset becomes too small to load"], correctOption: 1, rubric: ["leak", "test", "split", "train"] },
      { skill: "Model evaluation", prompt: "A rare positive class is important to catch. Which first report is more informative than accuracy alone?", options: ["Precision and recall, with the decision threshold stated", "Only the training loss", "The number of model parameters", "The average feature value"], correctOption: 0, rubric: ["precision", "recall", "threshold", "class"] },
    ],
    scenario: "A model performs well in offline validation but its results become less reliable after deployment. Explain how you would inspect the data, metrics, and serving path before deciding to retrain.",
    scenarioFollowup: "A model endpoint’s latency rises after inputs become longer and traffic grows. Compare one serving-side change with one model-side change, and explain how you would measure quality and cost.",
    scenarioRubric: ["drift", "slice", "data", "metric", "baseline", "latency", "monitor"],
    problem: { skill: "Experiment design", prompt: "You are comparing two model versions with limited labeled data. Propose a validation strategy, a baseline, and a check that would reveal an overly optimistic result.", rubric: ["baseline", "split", "cross", "leak", "confidence", "holdout"] },
    fundamentals: { skill: "Model generalization", prompt: "A model's training score rises while validation performance falls. Explain what this pattern suggests and name two changes you would test.", rubric: ["overfit", "regularization", "data", "complexity", "validation", "early stopping"] },
    tools: ["scikit-learn", "PyTorch", "Hugging Face", "Model evaluation and monitoring"],
    project: "Train and evaluate a small model with a reproducible split, an explicit baseline, an error analysis, and a simple monitored inference endpoint.",
    resources: [
      { label: "Python tutorial", url: "https://docs.python.org/3/tutorial/" },
      { label: "scikit-learn tutorials", url: "https://scikit-learn.org/stable/tutorial/index.html" },
      { label: "PyTorch tutorials", url: "https://pytorch.org/tutorials/" },
      { label: "Hugging Face course", url: "https://huggingface.co/learn" },
    ],
  },
  "Cybersecurity Analyst": {
    essentials: ["Networking fundamentals", "Log analysis", "Incident triage", "Identity and access", "Vulnerability prioritization", "Evidence handling"],
    skillSignals: [
      { name: "SIEM", terms: ["siem", "splunk", "sentinel", "elastic security"] },
      { name: "Linux", terms: ["linux", "bash", "shell"] },
      { name: "Networking", terms: ["tcp/ip", "networking", "dns", "firewall"] },
      { name: "OWASP", terms: ["owasp", "web security", "vulnerability assessment"] },
      { name: "Incident response", terms: ["incident response", "incident handling", "triage"] },
      { name: "Python", terms: ["python"] },
      { name: "AWS security", terms: ["aws security", "iam", "cloud security"] },
      { name: "MITRE ATT&CK", terms: ["mitre att&ck", "att&ck"] },
      { name: "Identity and access", terms: ["iam", "identity and access", "multi-factor"] },
    ],
    multipleChoice: [
      { skill: "Incident triage", prompt: "Several alerts appear on one endpoint, but the event times differ across data sources. What is the safest first step?", options: ["Delete the alerts to stop duplicate noise", "Preserve relevant logs, normalize the timeline, and validate the scope", "Immediately block every address in the events", "Assume the earliest displayed timestamp is correct"], correctOption: 1, rubric: ["preserve", "timeline", "scope", "validate"] },
      { skill: "Vulnerability prioritization", prompt: "Two findings have similar severity labels. Which additional context is most useful for prioritizing defensive remediation?", options: ["Whether the affected asset is reachable and the finding is exploitable in its real context", "Which finding has the shorter title", "The order in which the scanner printed them", "The number of colors in the report"], correctOption: 0, rubric: ["asset", "exposure", "context", "exploit"] },
    ],
    scenario: "An authorized monitoring alert on a critical host suggests unusual account activity. Describe how you would validate the alert, preserve evidence, assess scope, and decide whether containment is needed.",
    scenarioFollowup: "The same account alert continues after a password reset. Explain how you would check the timeline, related identities and hosts, and the need for containment while preserving evidence.",
    scenarioRubric: ["authorized", "log", "preserve", "scope", "contain", "identity", "timeline"],
    problem: { skill: "Defensive analysis", prompt: "A vulnerability scanner reports several issues on a business-critical service. Propose a safe prioritization process, the owner you would involve, and how you would verify remediation without disrupting the service.", rubric: ["scope", "asset", "owner", "risk", "verify", "remediation"] },
    fundamentals: { skill: "Networking", prompt: "Explain how DNS resolution and a network connection contribute to a client reaching a service, and name one log or observation that could distinguish a DNS issue from a blocked connection.", rubric: ["dns", "resolve", "connection", "port", "firewall", "log"] },
    tools: ["SIEM log analysis", "OWASP guidance", "NIST Cybersecurity Framework", "Endpoint detection workflows"],
    project: "Create a defensive incident-triage playbook using a small synthetic log set, a documented timeline, and clear evidence-preservation steps.",
    resources: [
      { label: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/" },
      { label: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security" },
      { label: "NIST Cybersecurity Framework", url: "https://www.nist.gov/cyberframework" },
      { label: "OWASP testing guide", url: "https://owasp.org/www-project-web-security-testing-guide/" },
    ],
  },
}

function profileFor(role: string) {
  return profiles[role] ?? profiles["Data Engineer"]
}

function findResumeEvidence(text: string, terms: string[]) {
  const normalized = text.toLocaleLowerCase()
  const term = terms.find((candidate) => normalized.includes(candidate.toLocaleLowerCase()))
  if (!term) return null
  const index = normalized.indexOf(term.toLocaleLowerCase())
  const start = Math.max(0, text.lastIndexOf("\n", index) + 1, index - 65)
  const endOfLine = text.indexOf("\n", index + term.length)
  const end = Math.min(text.length, endOfLine === -1 ? index + term.length + 100 : endOfLine, start + 180)
  return text.slice(start, end).trim() || term
}

function levelPrompt(level: ExperienceLevel) {
  if (level === "intern") return "Walk through your first check and name one concept you would verify."
  if (level === "junior") return "Compare two approaches, explain a trade-off, and include how you would validate or monitor the result."
  return "Explain your approach, the likely failure mode, and how you would verify the result."
}

function buildQuestions(role: string, level: ExperienceLevel, extractedSkills: ExtractedSkill[]): CareerAssessmentQuestion[] {
  const profile = profileFor(role)
  const levelCue = levelPrompt(level)
  const scenarioSkills = [extractedSkills[0]?.name ?? profile.essentials[2], extractedSkills[1]?.name ?? profile.essentials[3]]
  const questionFromTemplate = (id: string, type: CareerAssessmentQuestion["type"], template: QuestionTemplate): CareerAssessmentQuestion => ({
    id,
    type,
    skill: template.skill,
    prompt: template.prompt,
    options: template.options ?? [],
    cvConnection: "",
  })
  const scenario = (id: string, skillName: string): CareerAssessmentQuestion => {
    const claimed = extractedSkills.find((skill) => skill.name.toLocaleLowerCase() === skillName.toLocaleLowerCase())
    return {
      id,
      type: "scenario",
      skill: skillName,
      prompt: `${claimed ? `Use ${claimed.name} as one of the technologies or concepts in your reasoning. ` : ""}${id === "q3" ? profile.scenario : profile.scenarioFollowup} ${levelCue}`,
      options: [],
      cvConnection: claimed ? `Your CV includes ${claimed.name}; this scenario checks how you apply it beyond naming the tool.` : "",
    }
  }

  return [
    questionFromTemplate("q1", "multiple-choice", profile.multipleChoice[0]),
    questionFromTemplate("q2", "multiple-choice", profile.multipleChoice[1]),
    scenario("q3", scenarioSkills[0]),
    scenario("q4", scenarioSkills[1]),
    { id: "q5", type: "problem-solving", skill: profile.problem.skill, prompt: `${profile.problem.prompt} ${levelCue}`, options: [], cvConnection: "" },
    { id: "q6", type: "technical", skill: profile.fundamentals.skill, prompt: `${profile.fundamentals.prompt} ${levelCue}`, options: [], cvConnection: "" },
  ]
}

export function createPrototypeAssessment(role: string, level: ExperienceLevel, resumeText: string): AssessmentBundle {
  const profile = profileFor(role)
  const extractedSkills = profile.skillSignals
    .map((signal): ExtractedSkill | null => {
      const evidence = findResumeEvidence(resumeText, signal.terms)
      return evidence ? { name: signal.name, evidence, confidence: "explicit" } : null
    })
    .filter((skill): skill is ExtractedSkill => skill !== null)
    .slice(0, 8)

  return {
    mode: "prototype",
    extractedSkills,
    roleEssentials: profile.essentials,
    questions: buildQuestions(role, level, extractedSkills),
  }
}

function normalize(value: string) {
  return value.toLocaleLowerCase().replace(/[^a-z0-9+#. ]/g, " ").replace(/\s+/g, " ").trim()
}

function signalsFound(value: string, signals: string[]) {
  const answer = normalize(value)
  return signals.filter((signal) => answer.includes(normalize(signal))).length
}

function targetFor(level: ExperienceLevel) {
  return level === "intern" ? 58 : level === "junior" ? 82 : 70
}

export function evaluatePrototypeAssessment(input: {
  role: string
  level: ExperienceLevel
  extractedSkills: ExtractedSkill[]
  roleEssentials: string[]
  questions: CareerAssessmentQuestion[]
  answers: { questionId: string; value: string }[]
}): CareerAssessmentResults {
  const profile = profileFor(input.role)
  const templates = [profile.multipleChoice[0], profile.multipleChoice[1], null, null, profile.problem, profile.fundamentals]
  const scoreForQuestion = (question: CareerAssessmentQuestion, index: number) => {
    const value = input.answers.find((answer) => answer.questionId === question.id)?.value ?? ""
    const template = templates[index]
    if (index < 2 && template) return value === template.options?.[template.correctOption ?? 0] ? 100 : 20
    const signals = index === 2 || index === 3 ? profile.scenarioRubric : template?.rubric ?? []
    if (!signals.length) return null
    return Math.min(100, Math.round((signalsFound(value, signals) / signals.length) * 100))
  }

  const scoredQuestions = input.questions.map((question, index) => ({ question, score: scoreForQuestion(question, index) }))
  const skillNames = [...new Set([...input.extractedSkills.map((skill) => skill.name), ...input.roleEssentials, ...input.questions.map((question) => question.skill)])]
  const skills: SkillAssessment[] = skillNames.map((name) => {
    const matchedQuestions = scoredQuestions.filter(({ question }) => normalize(question.skill) === normalize(name))
    const evidence = input.extractedSkills.find((skill) => normalize(skill.name) === normalize(name))?.evidence ?? null
    const scores = matchedQuestions.map(({ score }) => score).filter((score): score is number => score !== null)
    const score = scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null
    const status = score === null ? "validate" : score >= 78 ? "strong" : score >= 55 ? "intermediate" : "improve"
    const category = score === null ? "validate" : score >= 78 ? "possessed" : evidence ? "improve" : input.roleEssentials.some((skill) => normalize(skill) === normalize(name)) ? "missing" : "advantage"
    const relatedQuestion = matchedQuestions[0]?.question
    const answer = relatedQuestion ? input.answers.find((item) => item.questionId === relatedQuestion.id)?.value ?? "" : ""
    const responseDetail = relatedQuestion && score !== null
      ? relatedQuestion.type === "multiple-choice"
        ? score >= 78 ? "Selected the role-aligned option." : "The selected option missed the core reliability or data-integrity principle."
        : `Included ${signalsFound(answer, relatedQuestion.id === "q3" || relatedQuestion.id === "q4" ? profile.scenarioRubric : (templates[Number(relatedQuestion.id.slice(1)) - 1]?.rubric ?? []))} of the prototype rubric signals.`
      : "This skill was not directly tested in the short assessment."
    const recommendation = score === null
      ? "Try a focused practical exercise to establish a proficiency baseline."
      : score >= 78
        ? `Extend your ${name} knowledge by applying it to the roadmap project and documenting the trade-offs.`
        : `Revisit the ${name} fundamentals, then apply them in a small, observable project before moving to advanced patterns.`
    return { name, score, targetScore: targetFor(input.level), status, category, cvEvidence: evidence, assessmentEvidence: responseDetail, recommendation }
  })

  const scoredSkills = skills.filter((skill) => skill.score !== null)
  const overallScore = scoredSkills.length ? Math.round(scoredSkills.reduce((sum, skill) => sum + (skill.score ?? 0), 0) / scoredSkills.length) : 0
  const meetingTarget = scoredSkills.filter((skill) => (skill.score ?? 0) >= skill.targetScore).length
  const readiness = scoredSkills.length ? Math.round(overallScore * 0.68 + (meetingTarget / scoredSkills.length) * 32) : 0
  const ranked = [...scoredSkills].sort((left, right) => (right.score ?? 0) - (left.score ?? 0))
  const topStrengths = ranked.slice(0, 3)
  const priorityGaps = [...scoredSkills].sort((left, right) => (left.score ?? 0) - (right.score ?? 0)).slice(0, 3)
  const levelLabel = input.level === "intern" ? "Intern" : input.level === "junior" ? "Junior" : "Entry-level"
  const assessedLevel = `${levelLabel} · ${overallScore >= 78 ? "strong evidence" : overallScore >= 55 ? "developing" : "building foundations"}`
  const summary = topStrengths.length
    ? `Across this role-based prototype check, your clearest evidence is in ${topStrengths.slice(0, 2).map((skill) => skill.name).join(" and ")}. Your next practice priorities are ${priorityGaps.slice(0, 2).map((skill) => skill.name).join(" and ")}; the scores reflect short-answer rubric matches, not a hiring prediction.`
    : "This role-based prototype check provides a starting point. Try the applied questions and use the roadmap to build observable evidence in the role fundamentals."
  const strengths = topStrengths.length
    ? topStrengths.slice(0, 3).map((skill) => `${skill.name} scored ${skill.score}/100 in the short prototype rubric. ${skill.assessmentEvidence}`)
    : ["No answer evidence was available to score yet.", "The role fundamentals are ready to explore through the roadmap."]
  const weaknesses = priorityGaps.length
    ? priorityGaps.map((skill) => `${skill.name} scored ${skill.score}/100 against a ${skill.targetScore}/100 learning reference. ${skill.recommendation}`)
    : ["No skill was directly scored. Complete the assessment to identify practice priorities.", "Use a small project to establish a starting baseline."]

  const essentialsWithCategory = profile.essentials.map((name, index) => ({
    name,
    type: index < 4 ? "core" as const : index === 4 ? "supporting" as const : "differentiator" as const,
    rationale: index < 4 ? "A general foundation for common tasks in this role." : "A complementary capability to strengthen the role profile.",
    currentScore: skills.find((skill) => normalize(skill.name) === normalize(name))?.score ?? null,
  }))
  const focusSkills = priorityGaps.map((skill) => skill.name)
  const mainFocus = focusSkills[0] ?? profile.essentials[0]
  const secondFocus = focusSkills[1] ?? profile.essentials[1]
  const roadmap: RoadmapStage[] = [
    {
      title: `Strengthen ${mainFocus}`,
      duration: input.level === "intern" ? "1–2 weeks" : "2 weeks",
      focus: `Build a reliable baseline in ${mainFocus} using short, verifiable exercises.`,
      topics: [mainFocus, "Core terminology", "Common failure cases"],
      project: `Complete a focused ${mainFocus} exercise with a small test dataset and record what changed when an edge case appeared.`,
      outcome: `Explain the main ${mainFocus} workflow and demonstrate it with a passing check or concise example.`,
      resources: [profile.resources[0], profile.resources[1]],
    },
    {
      title: `Apply ${secondFocus} in context`,
      duration: "2–3 weeks",
      focus: `Connect ${secondFocus} to an end-to-end task and practice the reasoning shown in the assessment.`,
      topics: [secondFocus, "Debugging workflow", "Trade-offs and validation"],
      project: profile.project,
      outcome: "Share a working project with a short README, a validation step, and evidence of one decision you made.",
      resources: [profile.resources[1], profile.resources[2]],
    },
    {
      title: "Create interview-ready evidence",
      duration: "1–2 weeks",
      focus: "Combine the strongest skills with one role-essential gap and explain your decisions clearly.",
      topics: [mainFocus, secondFocus, "Testing and communication"],
      project: profile.project,
      outcome: "Present a concise project walkthrough with a result, a limitation, and one next improvement.",
      resources: [profile.resources[2], profile.resources[3]],
    },
  ]

  return {
    mode: "prototype",
    role: input.role,
    level: input.level,
    overallScore,
    readiness,
    assessedLevel,
    summary,
    strengths,
    weaknesses,
    skills,
    roleSkillGuidance: essentialsWithCategory,
    toolsToExplore: profile.tools,
    roadmap,
  }
}

export function isGatewayBillingUnavailable(error: unknown) {
  const message = error instanceof Error ? error.message.toLocaleLowerCase() : ""
  return message.includes("valid credit card") || message.includes("add a card") || message.includes("billing required")
}
