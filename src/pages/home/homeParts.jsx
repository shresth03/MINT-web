// Building blocks for the homepage: the MINT logo, a post drawn like the
// app's PostCard, and the two pictures that aren't photos (a meme and a
// market chart). Photos come from /public/home.
import { Heart, MessageSquare, Repeat2, Share, Bookmark, Ellipsis, MapPin } from 'lucide-react'

export function MintLogo({ className = '', pulse = false, title = 'MINT', style }) {
  return (
    <svg
      className={`mh-logo${pulse ? ' pulse' : ''} ${className}`}
      style={style}
      viewBox="0 0 617 309"
      role="img"
      aria-label={title}
    >
      <g fill="var(--accent)">
        <path d="M1 309 L1 134 L51 134 L99.5 254 L148 134 L198 134 L198 309 L156 309 L156 218 L120 309 L79 309 L42 218 L42 309 Z" />
        <rect x="230" y="134" width="42" height="175" />
        <path d="M303 309 L303 134 L346 134 L417 243 L417 134 L459 134 L459 309 L417 309 L345 200 L345 309 Z" />
        <path d="M482 134 L617 134 L617 176 L570 176 L570 309 L528 309 L528 176 L482 176 Z" />
        <path fillRule="evenodd" d="M203 50 a48 48 0 1 0 96 0 a48 48 0 1 0 -96 0 Z M227 50 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 Z M237.5 50 a13.5 13.5 0 1 0 27 0 a13.5 13.5 0 1 0 -27 0 Z" />
      </g>
      <g fill="none" stroke="var(--accent)" strokeWidth="9" strokeLinecap="round">
        <path className="arc1" d="M192.19 80.96 A66 66 0 0 1 192.19 21.04 M309.81 21.04 A66 66 0 0 1 309.81 80.96" />
        <path className="arc2" strokeOpacity="0.46" d="M173.66 92.99 A88 88 0 0 1 173.66 9.01 M328.34 9.01 A88 88 0 0 1 328.34 92.99" />
      </g>
    </svg>
  )
}

function MemeArt() {
  const t = { fontFamily: 'Inter, sans-serif', fontWeight: 900, textAnchor: 'middle', fill: '#111' }
  const s = { fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 13, textAnchor: 'middle', fill: '#555' }
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label="Meme: believing every forwarded message versus checking the community note">
      <rect width="150" height="300" fill="#ffe3e3" />
      <rect x="150" width="150" height="300" fill="#e3f6ea" />
      <line x1="150" y1="0" x2="150" y2="300" stroke="#111" strokeWidth="3" />
      <text x="75" y="38" fontSize="15" style={t}>believing every</text>
      <text x="75" y="58" fontSize="15" style={t}>forwarded msg</text>
      <text x="225" y="38" fontSize="15" style={t}>checking the</text>
      <text x="225" y="58" fontSize="15" style={t}>community note</text>
      <text x="75" y="190" fontSize="96" textAnchor="middle">😱</text>
      <text x="225" y="190" fontSize="96" textAnchor="middle">😎</text>
      <text x="75" y="262" style={s}>2019 me</text>
      <text x="225" y="262" style={s}>MINT me</text>
    </svg>
  )
}

function ChartArt() {
  const line = 'M16 92 L40 98 L58 88 L80 106 L100 100 L122 120 L140 114 L160 140 L178 132 L196 158 L214 152 L234 180 L252 174 L270 194 L284 202'
  const muted = { fontFamily: 'Inter, sans-serif', fontSize: 10, fill: '#7a6a60' }
  return (
    <svg viewBox="0 0 300 225" role="img" aria-label="Chart: world markets down 2.4% today">
      <rect width="300" height="225" fill="#fff" />
      <text x="16" y="28" style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 700, fill: '#1a1614' }}>World markets</text>
      <text x="16" y="45" style={muted}>Today</text>
      <text x="284" y="30" textAnchor="end" style={{ fontFamily: 'Inter, sans-serif', fontSize: 17, fontWeight: 800, fill: '#c0404a' }}>−2.4%</text>
      <g stroke="#e0dbd4"><line x1="16" y1="100" x2="284" y2="100" /><line x1="16" y1="150" x2="284" y2="150" /><line x1="16" y1="200" x2="284" y2="200" /></g>
      <defs><linearGradient id="mh-cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c0404a" stopOpacity=".22" /><stop offset="1" stopColor="#c0404a" stopOpacity="0" /></linearGradient></defs>
      <path d={`${line} L284 210 L16 210Z`} fill="url(#mh-cg)" />
      <path d={line} fill="none" stroke="#c0404a" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="284" cy="202" r="5" fill="#c0404a" />
    </svg>
  )
}

const ART = { meme: MemeArt, chart: ChartArt }

/** A post as the app's PostCard draws it. */
export function MiniPost({ post, liked = false, reposted = false, imgRatio, className = '' }) {
  const Art = post.art ? ART[post.art] : null
  const meta = [post.region && post.region, post.tag && `#${post.tag}`].filter(Boolean)
  return (
    <div className={`mh-post ${className}`}>
      <div className="mh-av" aria-hidden="true">{post.user[0].toUpperCase()}</div>
      <div>
        <div className="mh-hd">
          <b>{post.user}</b>
          {post.news && <span className="mh-news">NEWS</span>}
          {post.role && <span className="role">{post.role}</span>}
          {post.time && <span className="tm">{post.time}</span>}
          <span className="more" aria-hidden="true"><Ellipsis size={20} /></span>
        </div>
        <p className="mh-body">{post.body}</p>
        {(post.img || Art) && (
          <div className="mh-img" style={imgRatio || post.art === 'meme' ? { aspectRatio: imgRatio || '1' } : undefined}>
            {post.img ? <img src={post.img} alt={post.alt || ''} loading="lazy" /> : <Art />}
          </div>
        )}
        {post.likes !== undefined && (
          <>
            <div className="mh-meta">
              {post.region && <MapPin size={13} aria-hidden="true" />}
              {meta.join(' · ')}
            </div>
            <div className="mh-acts" aria-hidden="true">
              <span className={`mh-a${liked ? ' liked' : ''}`}><Heart size={20} />{post.likes + (liked ? 1 : 0)}</span>
              <span className="mh-a"><MessageSquare size={20} />{post.comments}</span>
              <span className={`mh-a${reposted ? ' rp' : ''}`}><Repeat2 size={20} />{post.reposts + (reposted ? 1 : 0)}</span>
              <span className="sp" />
              <span className="mh-a sm"><Share size={20} /></span>
              <span className="mh-a sm" style={{ marginRight: 6 }}><Bookmark size={20} /></span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
