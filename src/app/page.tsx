import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Navbar } from "@/components/Navbar"
import { BookOpenCheckIcon, FileSlidersIcon, Brain } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-background via-background/70 to-muted/30">
      {/* Ambient gradient blobs */}
      <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-primary/25 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-24 h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-3xl" />
      {/* Soft grid noise overlay */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,theme(colors.muted.DEFAULT/.3)_1px,transparent_0)] [background-size:14px_14px]" />

      <Navbar />

      <Hero />
      <Features />
      <Stats />
      <Testimonials />
      <DetailedFeatures />
      <Cta />
      <Footer />
    </div>
  )
}

function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden py-24 sm:py-36 scroll-mt-24">
      <div className="container">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary backdrop-blur">
            <Brain className="h-4 w-4" />
            AI Career Copilot
          </span>

          <h1 className="mt-6 text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-foreground">
            Land your dream job with{" "}
            <span className="bg-gradient-to-r from-primary via-primary/70 to-primary/40 bg-clip-text text-transparent">
              AI-powered
            </span>{" "}
            resume preparation
          </h1>

          <p className="mt-5 text-lg sm:text-xl text-muted-foreground leading-relaxed">
            Skip the guesswork and accelerate your job search with actionable, role-aware feedback and interview practice that compounds into offers faster.
          </p>

          <div className="mt-10 flex items-center justify-center gap-3">
            <Button size="lg" className="h-12 px-6 text-base" asChild>
              <Link href="/app">Get Started for Free</Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-6 text-base" asChild>
              <Link href="/#features">Explore Features</Link>
            </Button>
          </div>

          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-3 text-sm">
            <Metric label="Resume Score" value="87%" />
            <Metric label="Keyword Match" value="92%" />
            <Metric label="Questions" value="1000+" />
          </div>
        </div>
      </div>
    </section>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-card/50 px-3 py-2 text-center backdrop-blur">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold text-foreground">{value}</div>
    </div>
  )
}

function Features() {
  const features = [
    {
      title: "Tailored Resume Suggestions",
      Icon: FileSlidersIcon,
      description:
        "Transform your resume into an ATS-friendly, recruiter-approved document that gets more callbacks.",
    },
    {
      title: "Technical Question Practice",
      Icon: BookOpenCheckIcon,
      description:
        "Solve coding problems with guided hints and explanations to master interview patterns.",
    },
    {
      title: "Role-Aware Coaching",
      Icon: Brain,
      description:
        "Get feedback tuned to the target role and seniority, from SWE internships to staff-level roles.",
    },
  ]
  return (
    <section id="features" className="py-20 scroll-mt-24">
      <div className="container">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Modern capabilities</h2>
          <p className="mt-3 text-muted-foreground">
            Clean surfaces, meaningful motion, and clear hierarchy help scan faster and act sooner.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/60 shadow-sm backdrop-blur transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-primary/40 via-primary to-primary/40 opacity-75" />
              <CardHeader className="pb-3">
                <div className="w-14 h-14 mb-4 rounded-xl bg-primary/10 ring-1 ring-primary/15 flex items-center justify-center">
                  <feature.Icon className="w-7 h-7 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold text-card-foreground">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
              <div className="pointer-events-none absolute -right-24 -bottom-24 h-48 w-48 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function Stats() {
  const stats = [
    { value: "10k+", label: "Candidates coached" },
    { value: "85%", label: "Interview pass rate" },
    { value: "3.2×", label: "Faster placement" },
    { value: "4.8/5", label: "Average rating" },
  ]
  return (
    <section id="stats" className="py-16 scroll-mt-24">
      <div className="container">
        <div className="mx-auto max-w-5xl rounded-2xl border border-border/60 bg-card/60 p-8 sm:p-10 backdrop-blur">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-extrabold text-foreground">{s.value}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  const items = [
    {
      name: "Sarah Chen",
      role: "Software Engineer @ Google",
      quote:
        "The resume analysis and interview drills were laser‑focused on my target role. Went from silence to 3 offers in under a month.",
      initials: "SC",
      rating: 5,
    },
    {
      name: "Marcus Johnson",
      role: "PM @ Microsoft",
      quote:
        "Clear, actionable ATS fixes plus role‑aware phrasing. Recruiter responses jumped immediately.",
      initials: "MJ",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "Data Scientist @ Netflix",
      quote:
        "The hints mirrored real interviews. The practice loop built confidence fast.",
      initials: "ER",
      rating: 5,
    },
  ]
  return (
    <section id="testimonials" className="py-20 scroll-mt-24">
      <div className="container">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">What candidates say</h2>
          <p className="mt-3 text-muted-foreground">
            Proof that thoughtful iterations beat keyword stuffing every time.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((t) => (
            <Card key={t.name} className="border border-border/60 bg-card/60 shadow-sm backdrop-blur">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/15 ring-1 ring-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
                    {t.initials}
                  </div>
                  <div>
                    <CardTitle className="text-base text-card-foreground">{t.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="mb-3 flex">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <svg key={i} viewBox="0 0 20 20" className="h-4 w-4 fill-primary/80">
                      <path d="M10 15l-5.878 3.09 1.122-6.545L.488 6.91l6.562-.954L10 0l2.95 5.955 6.562.954-4.756 4.635 1.122 6.545z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">“{t.quote}”</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function DetailedFeatures() {
  return (
    <section id="how-it-works" className="py-20 scroll-mt-24">
      <div className="container">
        <div className="mx-auto max-w-3xl text-center mb-16">
          <h3 className="text-3xl sm:text-4xl font-bold text-foreground">
            Everything to <span className="text-primary">ace applications</span>
          </h3>
          <p className="mt-3 text-muted-foreground">
            Get hands-on with role-aware analysis, ATS optimization, and guided interview practice.
          </p>
        </div>

        <div className="space-y-24">
          {/* Resume Optimization */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            {/* Left: copy */}
            <div className="order-2 lg:order-1">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 bg-primary/10 rounded-xl ring-1 ring-primary/15 flex items-center justify-center">
                  <FileSlidersIcon className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-2xl font-bold text-foreground">Smart Resume Analysis</h4>
              </div>

              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Optimize for ATS parsing and recruiter scanning with targeted, actionable suggestions aligned to the job description and industry language.
              </p>

              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  ATS compatibility scoring and optimization
                </li>
                <li className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  Job description matching analysis
                </li>
                <li className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  Industry-specific keyword suggestions
                </li>
              </ul>
            </div>

            {/* Right: metric card */}
            <div className="order-1 lg:order-2 rounded-2xl border border-border/60 bg-card/60 p-6 shadow-lg backdrop-blur">
              <div className="mb-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-foreground">Resume Score</span>
                  <span className="text-2xl font-bold text-primary">87%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: "87%" }} />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg border border-border/60 bg-muted/50">
                  <span className="text-sm text-foreground">ATS Compatibility</span>
                  <span className="text-sm font-medium text-primary">Excellent</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border border-border/60 bg-muted/50">
                  <span className="text-sm text-foreground">Keyword Match</span>
                  <span className="text-sm font-medium text-primary">92%</span>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-lg border border-primary/20 bg-primary/10">
                <p className="text-xs text-primary font-medium mb-1">💡 Suggestion</p>
                <p className="text-xs text-muted-foreground">
                  Add 2 more quantified achievements to increase impact score
                </p>
              </div>
            </div>
          </div>

          {/* Technical Questions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            {/* Left: example prompt */}
            <div className="rounded-2xl border border-border/60 bg-card/60 p-6 shadow-lg backdrop-blur">
              <div className="rounded-lg border border-border/60 bg-muted/50 p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">Two Sum</span>
                  <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">Easy</span>
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  Given an array of integers, return indices of two numbers that add up to target.
                </p>
                <pre className="bg-background rounded p-3 font-mono text-xs leading-relaxed overflow-x-auto">
                  <code>{`def twoSum(nums, target):
    # hash map: value -> index
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`}</code>
                </pre>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Hint available</span>
                <Button size="sm" variant="outline">Reveal</Button>
              </div>
            </div>

            {/* Right: selling points */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl ring-1 ring-primary/15 flex items-center justify-center">
                  <BookOpenCheckIcon className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-2xl font-bold text-foreground">Technical Interview Prep</h4>
              </div>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Follow stepwise guidance, surface patterns, and receive targeted hints to build repeatable solutions across data structures and algorithms.
              </p>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  1000+ curated coding problems
                </li>
                <li className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  AI-powered hints and explanations
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}


function Cta() {
  return (
    <section id="cta" className="py-20 scroll-mt-24">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card/60 p-10 text-center backdrop-blur">
          <div className="pointer-events-none absolute inset-x-0 -top-1 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          <h3 className="text-2xl sm:text-3xl font-bold text-foreground">
            Ready to upgrade the application workflow?
          </h3>
          <p className="mt-3 text-muted-foreground">
            Start free and unlock compounding improvements with each iteration.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/app">Create Free Account</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/#features">See Features</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="py-8">
      <div className="container">
        <div className="rounded-2xl border border-border/60 bg-card/60 p-6 text-center backdrop-blur">
          <p className="text-muted-foreground">
            Empowering your career journey with AI-powered resume preparation tools.
          </p>
        </div>
      </div>
    </footer>
  )
}
