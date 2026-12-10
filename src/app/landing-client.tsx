"use client";

import { Sparkles, Zap, Shield, Brain, BookOpen, Star, ArrowRight, Layers, FileText, BarChart2, Camera, PenTool, Download, Users } from "lucide-react";
import Link from "next/link";
import { ParticleBackground } from "@/components/effects/ParticleBackground";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import { FloatingElement } from "@/components/effects/FloatingElement";
import { TiltCard } from "@/components/effects/TiltCard";
import { CountUp } from "@/components/effects/CountUp";
import { GradientText } from "@/components/effects/GradientText";
import styles from "./landing.module.css";

export function LandingEffects() {
  return <ParticleBackground count={45} />;
}

const stats = [
  { value: 50, suffix: "+", label: "Subjects Supported" },
  { value: 10000, suffix: "+", label: "Questions Solved" },
  { value: 98, suffix: "%", label: "Student Satisfaction" },
  { value: 7, suffix: "", label: "Answer Formats" },
];

export function StatsSection() {
  return (
    <section className={styles.statsSection}>
      <div className={styles.container}>
        <div className={styles.statsGrid}>
          {stats.map((stat, i) => (
            <ScrollReveal key={stat.label} delay={i * 100} direction="up">
              <div className={styles.statCard}>
                <span className={styles.statValue}>
                  <CountUp end={stat.value} suffix={stat.suffix} duration={2000} />
                </span>
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const features = [
  { icon: Brain, title: "AI-Powered Explanations", desc: "Subject-aware AI that adapts its response format — equations for math, diagrams for biology, code for CS.", color: "#4ade80" },
  { icon: BookOpen, title: "Permanent Notebooks", desc: "AI responses become editable notebook pages. Highlight, annotate, reorganize — it's your study material.", color: "#38bdf8" },
  { icon: Layers, title: "7 Answer Modes", desc: "From 1-mark quick answers to detailed step-by-step solutions. Match any exam format perfectly.", color: "#a78bfa" },
  { icon: Star, title: "Auto Flashcards", desc: "Definitions and key points are automatically extracted into study flashcards you can drill.", color: "#fbbf24" },
  { icon: Camera, title: "Photo Questions", desc: "Snap a photo of a textbook problem or handwritten equation. The AI reads and solves it.", color: "#fb923c" },
  { icon: Download, title: "PDF Export", desc: "Export any notebook page as a beautifully formatted PDF for offline studying or sharing.", color: "#f472b6" },
];

export function FeaturesGrid() {
  return (
    <div className={styles.featuresGridInner}>
      {features.map((f, i) => (
        <ScrollReveal key={f.title} delay={i * 80} direction={i % 2 === 0 ? "left" : "right"}>
          <TiltCard className={styles.featureCard} maxTilt={8}>
            <div className={styles.featureIcon} style={{ color: f.color, background: `${f.color}15` }}>
              <f.icon size={24} strokeWidth={1.5} />
            </div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
            <div className={styles.featureGlow} style={{ background: f.color }} aria-hidden="true" />
          </TiltCard>
        </ScrollReveal>
      ))}
    </div>
  );
}

const testimonials = [
  { name: "Aisha K.", role: "12th Grade Student", text: "NexNote changed how I study. The step-by-step math solutions are clearer than any textbook I've used.", avatar: "A" },
  { name: "Rahul M.", role: "Engineering Freshman", text: "I used to juggle 5 different apps for studying. Now everything lives in one beautiful notebook.", avatar: "R" },
  { name: "Sophie L.", role: "Biology Major", text: "The AI-generated diagrams for cell biology are incredible. It's like having a personal tutor 24/7.", avatar: "S" },
];

export function TestimonialsSection() {
  return (
    <section className={styles.testimonials}>
      <div className={styles.container}>
        <ScrollReveal direction="up">
          <div className={styles.sectionHeading}>
            <h2>Loved by <em>students.</em></h2>
            <p>See what learners are saying<br />about their NexNote experience.</p>
          </div>
        </ScrollReveal>
        <div className={styles.testimonialGrid}>
          {testimonials.map((t, i) => (
            <ScrollReveal key={t.name} delay={i * 150} direction="up">
              <TiltCard className={styles.testimonialCard} maxTilt={6}>
                <div className={styles.testimonialStars}>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} size={14} fill="#fbbf24" stroke="#fbbf24" />
                  ))}
                </div>
                <p className={styles.testimonialText}>&ldquo;{t.text}&rdquo;</p>
                <div className={styles.testimonialAuthor}>
                  <div className={styles.testimonialAvatar}>{t.avatar}</div>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CTASection() {
  return (
    <section className={styles.cta}>
      <div className={styles.container}>
        <ScrollReveal direction="scale">
          <div className={styles.ctaInner}>
            <div className={styles.ctaGlow} aria-hidden="true" />
            <FloatingElement amplitude={8} speed={4000}>
              <Sparkles size={40} className={styles.ctaIcon} />
            </FloatingElement>
            <h2>Ready to transform<br/>how you <GradientText as="span" from="#4ade80" via="#2dd4bf" to="#818cf8">study?</GradientText></h2>
            <p>Start for free. No sign-up required. Just open the notebook and ask.</p>
            <Link href="/app" className={styles.ctaButton}>
              Open your notebook <ArrowRight size={18} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
