// The app's Feed screen inside a phone, playing by itself: it scrolls through
// the sample posts, likes and reposts some, and every so often shows the
// "new posts" pill and slides a new post in at the top. Holds still when the
// visitor prefers reduced motion. Purely decorative, so hidden from screen
// readers.
import { useEffect, useRef, useState } from 'react'
import { Compass, Search, Pencil, House, Radar, MessageSquareText, CircleUserRound, Signal, Wifi, BatteryFull } from 'lucide-react'
import { MiniPost, MintLogo } from './homeParts'
import { FEED, NEW_POSTS } from './homeFeed'

const STEP_MS = 4000
const MAX_POSTS = 8

function prefersStill() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export default function HomePhone() {
  const [posts, setPosts] = useState(FEED)
  const [liked, setLiked] = useState(() => new Set())
  const [reposted, setReposted] = useState(() => new Set())
  const [offset, setOffset] = useState(0)
  const [pill, setPill] = useState(false)
  const [entering, setEntering] = useState(null)
  const trackRef = useRef(null)

  useEffect(() => {
    if (prefersStill()) return undefined
    const timers = []
    const later = (fn, ms) => timers.push(setTimeout(fn, ms))
    const like = (id) => setLiked(s => new Set(s).add(id))
    const repost = (id) => setReposted(s => new Set(s).add(id))
    let step = 0
    let added = 0

    later(() => like(FEED[0].id), 2400)
    const tick = setInterval(() => {
      step += 1
      const track = trackRef.current
      if (!track) return
      if (step % FEED.length === 0) {
        // Back to the top, then the "new posts" pill and a new post sliding in.
        setOffset(0)
        later(() => setPill(true), 900)
        later(() => {
          setPill(false)
          const next = { ...NEW_POSTS[added % NEW_POSTS.length], id: `new-${added}` }
          added += 1
          setEntering(next.id)
          setPosts(p => [next, ...p].slice(0, MAX_POSTS))
          later(() => like(next.id), 1100)
        }, 2300)
        return
      }
      const el = track.children[step % FEED.length]
      if (!el) return
      setOffset(el.offsetTop)
      const id = el.dataset.id
      later(() => (step % 2 ? like(id) : repost(id)), 1300)
    }, STEP_MS)

    return () => { clearInterval(tick); timers.forEach(clearTimeout) }
  }, [])

  return (
    <div className="mh-stage" aria-hidden="true">
      <div className="mh-phone-wrap">
        <div className="mh-phone">
          <div className="mh-island" />
          <div className="mh-status">
            <span>9:41</span>
            <span className="r"><Signal size={17} /><Wifi size={17} /><BatteryFull size={17} /></span>
          </div>
          <div className="mh-m-head">
            <div className="mh-m-bar">
              <span className="ib l"><Compass size={24} /></span>
              <MintLogo title="" />
              <span className="ib r"><Search size={24} /></span>
            </div>
            <div className="mh-m-chips"><span className="on">All</span><span>Following</span><span>News</span></div>
          </div>
          <div className={`mh-m-pill${pill ? ' show' : ''}`}>
            <span className="avs"><span>M</span><span>A</span></span>New posts
          </div>
          <div className="mh-m-feed">
            <div className="mh-m-track" ref={trackRef} style={{ transform: `translateY(${-offset}px)` }}>
              {posts.map(p => (
                <div key={p.id} data-id={p.id}>
                  <MiniPost
                    post={p}
                    liked={liked.has(p.id)}
                    reposted={reposted.has(p.id)}
                    className={entering === p.id ? 'enter' : ''}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mh-m-fab"><Pencil size={24} /></div>
          <div className="mh-m-nav">
            <span className="on"><span className="ind"><House size={24} strokeWidth={2} /></span>Feed</span>
            <span><span className="ind"><Radar size={24} strokeWidth={1.55} /></span>Intel</span>
            <span><span className="ind"><MessageSquareText size={24} strokeWidth={1.55} /><span className="badge">3</span></span>Messages</span>
            <span><span className="ind"><CircleUserRound size={24} strokeWidth={1.55} /></span>Profile</span>
          </div>
          <div className="mh-home-ind" />
        </div>
      </div>
    </div>
  )
}
