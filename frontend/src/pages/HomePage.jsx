import { ArrowDown, ArrowRight, BookOpen, Check, Sparkles, Target } from 'lucide-react'
import { Link } from 'react-router-dom'

const features = [
  { icon: BookOpen, title: 'Your lectures, understood', text: 'Bring your course materials together and make every lesson easier to follow.' },
  { icon: Target, title: 'See what needs attention', text: 'Get a clearer picture of the topics you know and the ones to revisit.' },
  { icon: Sparkles, title: 'A study plan that fits', text: 'Turn learning gaps into focused next steps, at your own pace.' },
]

export function HomePage() {
  return <>
    <section className="hero section-wrap">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot" /> A clearer way to learn</div>
        <h1>Understand what<br />you <span className="serif-accent">understand.</span></h1>
        <p className="hero-description">LearnGap helps you make sense of your lecture content, spot the topics that need more attention, and move forward with confidence.</p>
        <div className="hero-actions"><Link to="/register" className="button button-dark">Start learning <ArrowRight size={17} /></Link><a href="#how-it-works" className="text-link">See how it works <ArrowDown size={15} /></a></div>
        <div className="social-proof"><div className="avatar-stack"><span>A</span><span>M</span><span>J</span><span>+</span></div><span>Built for curious minds<br /><b>and lifelong learners</b></span></div>
      </div>
      <div className="hero-art" aria-label="Illustration of a learning progress dashboard">
        <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
        <div className="floating-note note-top"><span className="note-icon green"><Check size={15} /></span><span><b>Progress feels good</b><small>One topic at a time</small></span></div>
        <div className="dashboard-card">
          <div className="dash-top"><span className="dash-label">YOUR LEARNING PATH</span><span className="dash-menu">···</span></div>
          <div className="dash-heading">A little progress<br />goes a long way.</div>
          <div className="progress-label"><span>This week</span><b>68%</b></div>
          <div className="progress-track"><i /></div>
          <div className="topic-list"><div><span className="topic-dot dot-violet" />Cell Biology<span className="topic-state">On track</span></div><div><span className="topic-dot dot-amber" />Genetics<span className="topic-state needs-work">Review</span></div><div><span className="topic-dot dot-green" />Ecology<span className="topic-state">On track</span></div></div>
          <div className="dash-bottom"><span className="sparkle">✳</span><span><b>Keep your rhythm</b><small>You're building a great habit.</small></span><ArrowRight size={16} /></div>
        </div>
        <div className="floating-note note-bottom"><div className="mini-chart"><i /><i /><i /><i /><i /><i /></div><span><b>Small steps add up</b><small>You're finding your flow</small></span></div>
        <div className="art-spark spark-one">✳</div><div className="art-spark spark-two">✦</div>
      </div>
      <a href="#how-it-works" className="scroll-cue"><span /> Scroll to explore</a>
    </section>
    <section id="how-it-works" className="features-section">
      <div className="section-wrap"><div className="section-intro"><div className="eyebrow">A better study rhythm</div><h2>Make learning feel<br /><span className="serif-accent">a little lighter.</span></h2><p>It's easier to keep going when you know where you stand.</p></div>
        <div className="feature-grid">{features.map(({ icon: Icon, title, text }, index) => <article className="feature-card" key={title}><div className={`feature-icon feature-${index}`}><Icon size={20} /></div><span className="feature-number">0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div>
    </section>
    <section className="closing-cta section-wrap"><div><div className="eyebrow">Your next chapter starts here</div><h2>Ready to find your<br /><span className="serif-accent">learning flow?</span></h2></div><Link to="/register" className="button button-dark">Create your account <ArrowRight size={17} /></Link></section>
  </>
}
