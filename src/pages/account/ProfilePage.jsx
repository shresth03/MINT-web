import { useEffect, useState } from 'react'
import { useUser } from '../../hooks/account/useUser'
import { useAuth } from '../../hooks/core/useAuth'
import { useNavigate } from 'react-router-dom'
import { contentDb } from '../../api/supabase'
import { BadgeCheck, ShieldAlert, CircleDot, Bookmark, Check, LogOut } from 'lucide-react'
import { usePosts } from '../../hooks/feed/usePosts'
import PageShell from '../../components/PageShell'
import { roleLabel } from '../../lib/roles'

export default function ProfilePage() {
  const { user, signOut } = useAuth()
  const userId = user?.id
  const { profile, loading, updateProfile } = useUser()
  const { fetchSavedPosts } = usePosts()
  const [savedPosts, setSavedPosts] = useState([])
  const [savesLoading, setSavesLoading] = useState(true)
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [postCount, setPostCount] = useState(0)

  useEffect(() => {
    if (profile) {
      setUsername(profile.username || '')
      contentDb
        .from('posts')
        .select('id', { count: 'exact' })
        .eq('author_id', userId)
        .then(({ count }) => setPostCount(count || 0))
    }
  }, [profile, userId])

  // Waits for login: before, a late login left Saved posts empty until reload
  useEffect(() => {
    if (!userId) return
    async function loadSaved() {
      const { data } = await fetchSavedPosts()
      setSavedPosts(data)
      setSavesLoading(false)
    }
    loadSaved()
  }, [userId, fetchSavedPosts])

  const handleSave = async () => {
    setSaving(true)
    const { error } = await updateProfile({ username })
    if (!error) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
    setSaving(false)
  }

  const card = {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 12, padding: 28, marginBottom: 20,
  }

  const inputStyle = {
    width: '100%', background: 'var(--bg)',
    border: '1px solid var(--border)', borderRadius: 4,
    padding: '9px 12px', color: 'var(--text)',
    fontFamily: 'var(--sans)', fontSize: 13,
    outline: 'none', transition: 'border-color 0.15s',
    boxSizing: 'border-box',
  }

  const sectionLabel = {
    fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: 0.3,
    color: 'var(--muted)',
    marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8,
  }

  if (loading) return (
    <PageShell title="My profile">
      <div style={{ padding: 40, textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)' }}>
        Loading...
      </div>
    </PageShell>
  )

  return (
    <PageShell title="My profile">
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '32px 24px' }}>

        {/* Profile Header Card */}
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, fontWeight: 600, color: 'var(--on-accent)',
              border: '2px solid var(--border)', flexShrink: 0,
              fontFamily: 'var(--mono)',
            }}>
              {profile?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 4, color: 'var(--text)', fontFamily: 'var(--sans)' }}>
                {profile?.username || 'Unknown'}
              </div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
                @{profile?.username || 'unknown'}
              </div>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '3px 10px', borderRadius: 10,
                fontFamily: 'var(--mono)', fontSize: 9, fontWeight: 600, letterSpacing: 1,
                background: profile?.role === 'osint' ? 'rgba(48,216,128,0.1)'
                  : profile?.role === 'admin' ? 'var(--topbar-hover)'
                  : 'rgba(64,72,88,0.2)',
                color: profile?.role === 'osint' ? 'var(--verified)'
                  : profile?.role === 'admin' ? 'var(--accent)'
                  : 'var(--muted)',
                border: `1px solid ${profile?.role === 'osint' ? 'var(--verified)'
                  : profile?.role === 'admin' ? 'var(--accent)'
                  : 'var(--border)'}`,
              }}>
                {profile?.role === 'osint'
                  ? <><BadgeCheck size={10} style={{display:'inline',verticalAlign:'middle',marginRight:4}} />Verified source</>
                  : profile?.role === 'admin'
                  ? <><ShieldAlert size={10} style={{display:'inline',verticalAlign:'middle',marginRight:4}} />ADMIN</>
                  : <><CircleDot size={10} style={{display:'inline',verticalAlign:'middle',marginRight:4}} />{profile?.role === 'reporter' ? 'Organization' : 'Individual'}</>
                }
              </span>
            </div>
          </div>

          {/* OSINT banner */}
          {profile?.role === 'osint' && (
            <div style={{
              background: 'rgba(48,216,128,0.05)',
              border: '1px solid rgba(48,216,128,0.2)',
              borderRadius: 8, padding: '16px 20px',
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              <BadgeCheck size={24} style={{ color: 'var(--verified)' }} />
              <div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--verified)', fontWeight: 600, marginBottom: 3 }}>
                  Verified OSINT channel
                </div>
                <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--sans)' }}>
                  You have access to post in Intel Stories. Credibility score: {profile?.score || 0}/100
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        <div style={card}>
          <div style={sectionLabel}>
            Activity
            <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {[
              { num: postCount, lbl: 'Posts' },
              { num: profile?.score || 0, lbl: 'Score' },
              { num: roleLabel(profile?.role), lbl: 'Role', small: true },
            ].map(s => (
              <div key={s.lbl} style={{
                background: 'var(--surface2)', border: '1px solid var(--border)',
                borderRadius: 8, padding: 14, textAlign: 'center',
              }}>
                <div style={{
                  fontFamily: 'var(--mono)', fontWeight: 600, color: 'var(--accent)',
                  fontSize: s.small ? 14 : 24, paddingTop: s.small ? 4 : 0,
                }}>
                  {s.num}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4, fontFamily: 'var(--mono)', letterSpacing: 0.3 }}>
                  {s.lbl}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Saved Posts */}
        <div style={card}>
          <div style={sectionLabel}>
            Saved Posts
            <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>
          {savesLoading ? (
            <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)' }}>Loading...</div>
          ) : savedPosts.length === 0 ? (
            <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)', padding: '8px 0' }}>
              No saved posts yet. Bookmark posts to see them here.
            </div>
          ) : savedPosts.map(s => (
            <div
              key={s.id}
              onClick={() => navigate(`/feed?highlight=${s.posts?.id}`)}
              style={{
                borderBottom: '1px solid var(--border)',
                padding: '12px 0', cursor: 'pointer',
                transition: 'opacity 0.15s',
              }}
              onMouseOver={e => e.currentTarget.style.opacity = '0.7'}
              onMouseOut={e => e.currentTarget.style.opacity = '1'}
            >
              <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>
                {s.posts?.users?.username || 'Unknown'} · <Bookmark size={9} style={{display:'inline',verticalAlign:'middle',marginRight:2}} />saved
              </div>
              <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.5, fontFamily: 'var(--sans)' }}>
                {s.posts?.body || ''}
              </div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent)', marginTop: 6 }}>
                Tap to view →
              </div>
            </div>
          ))}
        </div>

        {/* Edit Profile */}
        <div style={card}>
          <div style={sectionLabel}>
            Edit Profile
            <span style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: 0.3, color: 'var(--muted)', marginBottom: 6, display: 'block' }}>
              Username
            </label>
            <input
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="your username"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: 0.3, color: 'var(--muted)', marginBottom: 6, display: 'block' }}>
              Email
            </label>
            <input
              value={user?.email || ''}
              disabled
              style={{ ...inputStyle, opacity: 0.5, cursor: 'not-allowed' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: '9px 22px', background: 'var(--accent)',
                color: 'var(--on-accent)', border: 'none', borderRadius: 4,
                fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600,
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.5 : 1, letterSpacing: 0.3,
                transition: 'all 0.15s',
              }}
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
            {saved && (
              <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--verified)' }}>
                <Check size={10} style={{display:'inline',verticalAlign:'middle',marginRight:4}} />Saved!
              </span>
            )}
          </div>
        </div>

        {/* Sign out */}
        <div>
          <button
            onClick={async () => { await signOut(); navigate('/login') }}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'transparent', border: '1px solid var(--accent)',
              borderRadius: 4, padding: '9px 20px', cursor: 'pointer',
              fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: 'var(--accent)',
              letterSpacing: 0.3, transition: 'background 0.15s',
            }}
            onMouseOver={e => { e.currentTarget.style.background = 'var(--topbar-hover)' }}
            onMouseOut={e => { e.currentTarget.style.background = 'transparent' }}
          >
            <LogOut size={13} /> SIGN OUT
          </button>
        </div>
      </div>
    </PageShell>
  )
}