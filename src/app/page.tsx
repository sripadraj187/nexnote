import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, Sparkles, Zap, Shield, Brain, Users, Star } from "lucide-react";
import { StudyPreview } from "./landing-interactions";
import { StudyBook } from "./study-book";
import { LandingEffects, StatsSection, TestimonialsSection, FeaturesGrid, CTASection } from "./landing-client";
import styles from "./landing.module.css";

export const metadata: Metadata = {
  title: "Your AI study notebook",
  description: "Turn questions into notebook pages with worked equations, clear explanations and revision cards.",
};

function Brand() {
  return <Link href="/" className={styles.brand} aria-label="NexNote.ai home"><BookOpen size={26} strokeWidth={1.6}/>NexNote.ai</Link>;
}

const steps = [
  ["Bring a question", "Type it out or take a photo of the exercise in front of you."],
  ["Follow the working", "Read each step on the page, with equations and diagrams where they help."],
  ["Make it stick", "Return to your saved pages and test your recall with flashcards."],
];

function StudySteps() {
  return <section id="how" className={styles.workflow}>
    <div className={styles.container}>
      <div className={styles.sectionHeading}><h2>A question, <em>unfolded.</em></h2><p>One problem, from the first scribble<br/>to your next revision session.</p></div>
      <div className={styles.steps}>
        {steps.map(([title, description], i) => <article key={title} className={styles.reveal}>
          <div aria-hidden="true" className={styles.stepArt}>
            {i === 0 ? <div className={styles.scan}><span>Solve for x</span><b>3x + 6 = 18</b></div> :
             i === 1 ? <div className={styles.derivation}><span>3x = 18 − 6</span><strong>3x = 12</strong><mark>x = 4 <Check size={16}/></mark></div> :
             <div className={styles.deck}><span>Check your answer</span><b>3(4) + 6 = 18</b></div>}
          </div>
          <h3>{title}</h3><p>{description}</p>
        </article>)}
      </div>
    </div>
  </section>;
}

export default function LandingPage() {
  return <div className={styles.site}>
    <a className={styles.skip} href="#main">Skip to content</a>
    <header className={styles.header}><div className={styles.navWrap}>
      <Brand />
      <nav className={styles.nav} aria-label="Main navigation"><a href="#how">How it works</a><a href="#features">Features</a><a href="#subjects">Sample notes</a><a href="#exam">Exam prep</a></nav>
      <Link href="/app" className={styles.navButton}>Open notebook <ArrowUpRight size={15}/></Link>
    </div></header>
    <main id="main">
      <section className={styles.hero} aria-labelledby="hero-title">
        <LandingEffects />
        <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <p className={styles.kicker}><span/> THE AI STUDY NOTEBOOK</p>
          <h1 id="hero-title">Big questions.<br/><em>Clear notes.</em></h1>
          <p className={styles.lede}>Turn a question into a notebook page you can study. Follow the maths, explore a diagram, and keep the explanation for revision.</p>
          <div className={styles.actions}><Link href="/app" className={styles.primary}>Open notebook <ArrowRight size={17}/></Link><a href="#subjects" className={styles.secondary}>Explore a sample <ArrowDown size={15}/></a></div>
        </div>
        <StudyBook/>
      </div><div className={styles.heroFoot}><a href="#how"><ArrowDown size={15}/> How it works</a><span>Maths · Science · Humanities · Code</span></div></section>

      <StatsSection />
      <StudySteps/>

      <section id="features" className={styles.featuresSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeading}>
            <h2>Built to <em>learn.</em></h2>
            <p>Every feature designed to help you<br/>understand, not just get answers.</p>
          </div>
          <FeaturesGrid />
        </div>
      </section>

      <section id="subjects" className={styles.samples}><div className={`${styles.container} ${styles.sampleGrid}`}>
        <div className={styles.reveal}><p className={styles.eyebrow}>SAMPLE NOTES</p><h2>Inside <em>the notebook.</em></h2><p>Choose a subject and turn the page to see how the working changes.</p><Link href="/app" className={styles.textLink}>Ask your own question <ArrowUpRight size={15}/></Link></div>
        <StudyPreview/>
      </div></section>

      <TestimonialsSection />

      <section id="exam" className={styles.exam}><div className={`${styles.container} ${styles.examGrid}`}>
        <div className={styles.reveal}><p className={styles.eyebrow}>EXAM PREP</p><h2>Write for <em>the marks.</em></h2><p>Choose the depth your question calls for.</p><Link href="/app" className={styles.primary}>Open notebook <ArrowRight size={17}/></Link></div>
        <ul className={`${styles.examModes} ${styles.reveal}`}><li><strong>1 mark</strong><span>Give the key point in one line.</span></li><li><strong>5 marks</strong><span>Build an answer around the main points.</span></li><li><strong>Step by step</strong><span>Show the reasoning from start to finish.</span></li></ul>
      </div></section>

      <CTASection />
    </main>
    <footer className={styles.footer}><div className={styles.container}><Brand/><a href="#main">Back to top ↑</a></div></footer>
  </div>;
}
