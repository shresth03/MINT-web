// The public homepage. Signed out: the app's Feed playing in a phone, and a
// sign-in card next to it; then what MINT is (social first, news too), what
// makes it different and how it works. Signed in: the card offers the feed.
import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Lock, Image, ChartColumn, MapPin, Smile, Heart, MessageSquare, Repeat2 } from 'lucide-react'
import { useAuth } from '../../hooks/core/useAuth'
import HomePhone from './HomePhone'
import { MiniPost, MintLogo } from './homeParts'
import { FEED } from './homeFeed'
import './home.css'

/** Adds `on` to the element once it scrolls into view. */
function useReveal(threshold = 0.18) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || on) return undefined
    if (typeof IntersectionObserver === 'undefined') { setOn(true); return undefined }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [on, threshold])
  return [ref, on]
}

function Reveal({ as: Tag = 'div', className = '', delay = 0, style, children, ...rest }) {
  const [ref, on] = useReveal()
  return (
    <Tag ref={ref} className={`mh-rv${on ? ' on' : ''} ${className}`} style={{ '--d': `${delay}s`, ...style }} {...rest}>
      {children}
    </Tag>
  )
}

function SignInCard({ cardRef }) {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!email || !password) { setError('Enter your email and password'); return }
    setLoading(true)
    setError('')
    const { data, error: err } = await signIn(email, password)
    if (err) { setError(err.message); setLoading(false) }
    else if (data?.session) navigate('/feed')
    else { setError('Sign-in failed, please try again'); setLoading(false) }
  }

  return (
    <div className="mh-card" ref={cardRef}>
      <MintLogo pulse />
      {user ? (
        <div className="mh-signed">
          <p>You're signed in.</p>
          <button type="button" className="mh-btn red" onClick={() => navigate('/feed')}>Go to your feed</button>
        </div>
      ) : (
        <form className="mh-form" onSubmit={submit} noValidate>
          <label className="mh-fld">
            <input type="email" placeholder=" " autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
            <span>Email</span>
          </label>
          <label className="mh-fld">
            <input type={show ? 'text' : 'password'} placeholder=" " autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
            <span>Password</span>
            <button type="button" className="mh-show" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? 'Hide' : 'Show'}
            </button>
          </label>
          {error && <p className="mh-error" role="alert">{error}</p>}
          <button type="submit" className="mh-btn red" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
          <button type="button" className="mh-forgot" onClick={() => navigate('/login')}>Forgot password?</button>
          <div className="mh-or">or</div>
          <button type="button" className="mh-btn line" onClick={() => navigate('/register')}>Create new account</button>
        </form>
      )}
    </div>
  )
}

/** Sign in | Create account, pinned to the top once the card scrolls away. */
function TopBar({ show }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const tab = show ? 0 : -1
  return (
    <header className={`mh-topbar${show ? ' show' : ''}`} aria-hidden={!show}>
      <span onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} role="presentation">
        <MintLogo title="" />
      </span>
      <nav className="mh-auth" aria-label="Account">
        {user ? (
          <button type="button" className="mh-btn red small" tabIndex={tab} onClick={() => navigate('/feed')}>Go to your feed</button>
        ) : (
          <>
            <button type="button" className="mh-btn ghost" tabIndex={tab} onClick={() => navigate('/login')}>Sign in</button>
            <span className="div" aria-hidden="true" />
            <button type="button" className="mh-btn red small" tabIndex={tab} onClick={() => navigate('/register')}>Create account</button>
          </>
        )}
      </nav>
    </header>
  )
}

const USES = [
  { post: FEED[0], title: "Know what's on near you", text: 'Markets, gigs and movie nights, posted by the people who are there.' },
  { post: FEED[5], title: 'Share your moments', text: 'Post photos and videos, add a place, and see who likes them.' },
  { post: FEED[4], title: 'Laugh with friends', text: 'Memes, opinions and reposts. Comment, react and repost with one tap.' },
]

function SocialSection() {
  return (
    <section className="mh-sec">
      <div className="mh-wrap">
        <Reveal className="mh-kick">A social app first</Reveal>
        <Reveal as="h2">Your city, your friends, your feed.</Reveal>
        <Reveal as="p" className="mh-lead">Share photos, plans and memes. See what's on near you and what your friends are up to.</Reveal>
        <div className="mh-uses mh-mini">
          {USES.map((u, i) => (
            <Reveal key={u.title} className="mh-use" delay={i * 0.12}>
              <div className="mh-mcard"><MiniPost post={u.post} imgRatio={u.post.art === 'meme' ? '16 / 10' : undefined} /></div>
              <h3>{u.title}</h3>
              <p>{u.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function CountUp({ to, ms, on, suffix = '' }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!on) return undefined
    let raf
    const start = performance.now() + 300
    const step = now => {
      const k = Math.max(0, Math.min(1, (now - start) / ms))
      setN(Math.round(to * k))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [on, to, ms])
  return <>{n}{n === to ? suffix : ''} min</>
}

const TIMELINE = [
  { t: '2 min', post: { user: 'arjun.k', role: 'Individual', body: 'Big smoke over the port right now, you can see it from the bridge.' } },
  { t: '6 min', post: { user: 'harbour_watch', role: 'Organization', news: true, body: 'Confirmed: fire at the fuel depot by the east gate. Crews are on site.' } },
]

function NewsSection() {
  const [raceRef, raceOn] = useReveal(0.4)
  return (
    <section className="mh-sec alt">
      <div className="mh-wrap">
        <Reveal className="mh-kick">And a news app too</Reveal>
        <Reveal as="h2" style={{ maxWidth: '17ch' }}>Intelligence that moves faster than the news.</Reveal>
        <Reveal as="p" className="mh-lead">When something happens, the people who are there post it first. Verified sources confirm it, and the community checks it. All in the same feed as your friends.</Reveal>
        <div className="mh-news-grid mh-mini">
          <div ref={raceRef} className={`mh-race mh-rv${raceOn ? ' on' : ''}`}>
            <div className="rt">How fast you hear about it <span>· example</span></div>
            <div className="mh-rrow">
              <div><b>On MINT</b><small>posted, confirmed and checked</small></div>
              <div className="mh-rbar"><span className="fast" /></div>
              <div className="mh-rtime mh-red"><CountUp to={9} ms={1100} on={raceOn} /></div>
            </div>
            <div className="mh-rrow">
              <div><b>Usual news</b><small>first article goes up</small></div>
              <div className="mh-rbar"><span className="slow" /></div>
              <div className="mh-rtime"><CountUp to={45} ms={4500} on={raceOn} suffix="+" /></div>
            </div>
          </div>
          <div className="mh-tl">
            {TIMELINE.map((x, i) => (
              <Reveal key={x.t} className="mh-tli" delay={0.1 + i * 0.15}>
                <span className="tt">{x.t}</span>
                <div className="mh-mcard"><MiniPost post={x.post} /></div>
              </Reveal>
            ))}
            <Reveal className="mh-tli" delay={0.4}>
              <span className="tt">9 min</span>
              <div className="mh-mcard" style={{ padding: '12px 14px' }}>
                <div className="mh-note" style={{ margin: 0, border: 0, padding: 0, background: 'none' }}>
                  <div className="h" style={{ color: 'var(--m-verified)' }}>Supports <span>· @meera_osint · weight 7</span></div>
                  <p>Matches videos from two other angles and this morning's satellite image.</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

const REACTIONS = [
  { name: 'Verified', color: 'var(--m-verified)', count: 128 },
  { name: 'Confirmed', color: '#3b6fd8', count: 64 },
  { name: 'Disputed', color: 'var(--m-warn)', count: 9 },
  { name: 'Breaking', color: 'var(--m-accent)', count: 211 },
]

function Reactions() {
  const [mine, setMine] = useState('Verified')
  return (
    <div className="mh-reacts">
      {REACTIONS.map(r => (
        <button
          key={r.name}
          type="button"
          className={`mh-react${mine === r.name ? ' on' : ''}`}
          style={{ color: r.color }}
          aria-pressed={mine === r.name}
          onClick={() => setMine(m => (m === r.name ? null : r.name))}
        >
          {r.name} <em>{r.count + (mine === r.name ? 1 : 0)}</em>
        </button>
      ))}
    </div>
  )
}

function FeaturesSection() {
  const [credRef, credOn] = useReveal()
  const [rp, setRp] = useState(false)
  return (
    <section className="mh-sec">
      <div className="mh-wrap">
        <Reveal className="mh-kick">What makes it different</Reveal>
        <Reveal as="h2">Not just another social app.</Reveal>
        <Reveal as="p" className="mh-lead">Everything here is built so you can trust what you see, and keep it private when you want to.</Reveal>
        <div className="mh-bento mh-mini">
          <Reveal className="mh-tile w3">
            <h3>Community notes</h3>
            <p>Anyone can add a note that supports or challenges a post, with a source. Good notes rise to the top.</p>
            <div className="mh-note"><div className="h" style={{ color: 'var(--m-warn)' }}>Challenges <span>· @arjun.k · weight 4</span></div><p>This video is from 2023, not today. Original upload linked here.</p></div>
            <div className="mh-note"><div className="h" style={{ color: 'var(--m-verified)' }}>Supports <span>· @meera_osint · weight 7</span></div><p>Matches satellite images from this morning.</p></div>
          </Reveal>
          <div ref={credRef} className={`mh-tile w3 mh-rv${credOn ? ' on' : ''}`} style={{ '--d': '.1s' }}>
            <h3>Verified sources with a score</h3>
            <p>Verified sources earn a credibility score from their track record: sources cited, notes, and how claims held up.</p>
            <div className="mh-score">
              <svg className="mh-ring" viewBox="0 0 100 100" role="img" aria-label="Credibility score 94"><circle className="bg" cx="50" cy="50" r="42" /><circle className="fg" cx="50" cy="50" r="42" /><text x="50" y="59">94</text></svg>
              <div className="lines"><div>Sources cited <b>+18</b></div><div>Notes accuracy <b>+9</b></div><div>Claims confirmed <b>+12</b></div></div>
            </div>
          </div>
          <Reveal className="mh-tile">
            <h3>Reactions that mean something</h3>
            <p>Beyond likes: tell people if a post is verified, confirmed, disputed or breaking.</p>
            <Reactions />
          </Reveal>
          <Reveal className="mh-tile" delay={0.1}>
            <h3>Your compass</h3>
            <p>See where your likes put you, and balance your feed if you want more sides of the story.</p>
            <div className="mh-compass" aria-hidden="true"><span className="cap">See where your likes put you</span><div className="axis" /><div className="feed" /><div className="you" /><span className="lbl l">Left</span><span className="lbl r">Right</span></div>
          </Reveal>
          <Reveal className="mh-tile" delay={0.2}>
            <h3>Private messages</h3>
            <p>Chats are end-to-end encrypted. Only you and the person you're talking to can read them.</p>
            <div className="mh-lock"><Lock size={14} />End-to-end encrypted</div>
            <div className="mh-chat"><div className="mh-bub them">Are you at the market?</div><div className="mh-bub me">Yes! By the taco truck 🌮</div></div>
          </Reveal>
          <Reveal className="mh-tile w4">
            <h3>Intel: the map of what's happening</h3>
            <p>Stories built from many sources, placed on the map, with live broadcasts from the people who are there.</p>
            <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="mh-radar" aria-hidden="true">
                <i style={{ left: '30%', top: '28%', color: '#ff6b35', background: '#ff6b35' }} />
                <i style={{ left: '70%', top: '40%', color: '#00a8cc', background: '#00a8cc' }} />
                <i style={{ left: '58%', top: '74%', color: '#e0a800', background: '#e0a800' }} />
              </div>
              <div className="mh-mcard" style={{ flex: 1, minWidth: 220, padding: '14px 16px' }}>
                <span className="mh-live">LIVE</span>
                <div style={{ fontWeight: 700, margin: '10px 0 4px', fontSize: 15 }}>Storm hits the coast road</div>
                <div style={{ fontSize: 13, color: 'var(--m-muted)' }}>6 sources · 1.2k watching</div>
              </div>
            </div>
          </Reveal>
          <Reveal className="mh-tile" delay={0.1}>
            <h3>One-tap repost</h3>
            <p>Repost to your followers, with a comment if you like. Undo any time.</p>
            <div className="mh-mcard" style={{ padding: '6px 6px 6px 4px' }}>
              <div className="mh-acts" style={{ marginLeft: 0 }}>
                <span className="mh-a"><Heart size={20} />96</span>
                <span className="mh-a"><MessageSquare size={20} />12</span>
                <button type="button" className={`mh-a btn${rp ? ' rp' : ''}`} aria-pressed={rp} aria-label="Repost" onClick={() => setRp(v => !v)}>
                  <Repeat2 size={20} />{40 + (rp ? 1 : 0)}
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

const TYPED = ['Free concert in the park on Sunday 🎸', 'Is the metro running again?', 'This sunset though 🌅']

function Composer() {
  const [text, setText] = useState(TYPED[0])
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    let i = 0
    let c = 0
    const t = setInterval(() => {
      const s = TYPED[i]
      c += 1
      setText(s.slice(0, c))
      if (c > s.length + 18) { c = 0; i = (i + 1) % TYPED.length }
    }, 70)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="mh-compose" aria-hidden="true">
      <div className="t">{text}</div>
      <div className="bar"><Image size={20} /><ChartColumn size={20} /><MapPin size={20} /><Smile size={20} /><b>Post</b></div>
    </div>
  )
}

function FollowRow({ initial, user, sub }) {
  const [following, setFollowing] = useState(initial)
  return (
    <div className="mh-who">
      <div className="mh-av" aria-hidden="true">{user[0].toUpperCase()}</div>
      <div><b>{user}</b><small>{sub}</small></div>
      <button type="button" className={`mh-follow${following ? ' done' : ''}`} aria-pressed={following} onClick={() => setFollowing(f => !f)}>
        {following ? 'Following' : 'Follow'}
      </button>
    </div>
  )
}

function HowSection() {
  const [ref, on] = useReveal()
  return (
    <section className="mh-sec alt">
      <div className="mh-wrap">
        <Reveal className="mh-kick">How it works</Reveal>
        <Reveal as="h2">Up and running in a minute.</Reveal>
        <Reveal as="p" className="mh-lead">Three steps, and your feed fills with the people and news you care about.</Reveal>
        <div ref={ref} className={`mh-steps mh-mini mh-rv${on ? ' on' : ''}`}>
          <div className="rail"><span /></div>
          <div className="mh-step">
            <div className="n" style={{ '--d2': '.3s' }}>1</div>
            <h3>Create your account</h3>
            <p>Join as an individual, an organization, or apply to be a verified source.</p>
            <div className="mh-roles" aria-hidden="true"><span className="on">Individual<small>For everyone</small></span><span>Organization<small>Newsrooms, groups</small></span></div>
          </div>
          <div className="mh-step">
            <div className="n" style={{ '--d2': '.85s' }}>2</div>
            <h3>Follow who you like</h3>
            <p>Friends, local voices and the sources you trust. Your Following tab is just them.</p>
            <FollowRow user="citybites" sub="Local food and events" initial={false} />
            <FollowRow user="harbour_watch" sub="Organization" initial />
          </div>
          <div className="mh-step">
            <div className="n" style={{ '--d2': '1.4s' }}>3</div>
            <h3>Post, react and repost</h3>
            <p>Share what you see with photos and polls, and help check what's real with notes.</p>
            <Composer />
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="mh-footer">
      <div className="mh-f-top">
        <div>
          <MintLogo />
          <p>Social media meets verified news.</p>
        </div>
        <nav className="mh-f-cols" aria-label="Footer">
          <div><b>MINT</b><Link to="/feed">Feed</Link><Link to="/articles">Articles</Link><Link to="/live">Live</Link><Link to="/messages">Messages</Link></div>
          <div><b>Help</b><Link to="/feedback">Send feedback</Link><Link to="/login">Sign in</Link><Link to="/register">Create account</Link></div>
        </nav>
      </div>
      <div className="mh-f-bottom">© {new Date().getFullYear()} MINT</div>
    </footer>
  )
}

export default function HomePage() {
  const cardRef = useRef(null)
  const [barShown, setBarShown] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const el = cardRef.current
      if (el) setBarShown(el.getBoundingClientRect().bottom < 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="mh">
      <TopBar show={barShown} />
      <main>
        <div className="mh-hero">
          <HomePhone />
          <div className="mh-divider" aria-hidden="true" />
          <SignInCard cardRef={cardRef} />
        </div>
        <section className="mh-intro">
          <Reveal as="h2">See it. Share it. <span className="mh-red">Live it.</span></Reveal>
          <Reveal as="p" delay={0.1}>Social media meets verified news. Share your moments, follow friends and verified sources, and see what's happening, all in one feed.</Reveal>
        </section>
        <SocialSection />
        <NewsSection />
        <FeaturesSection />
        <HowSection />
      </main>
      <Footer />
    </div>
  )
}
