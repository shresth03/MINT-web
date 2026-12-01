import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import SettingsPage from '../../pages/account/SettingsPage'

const mockNavigate    = vi.fn()
const mockSignOut     = vi.fn()
const mockResetPw     = vi.fn()
const mockUpdateProf  = vi.fn()

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../../hooks/core/useTheme', () => ({
  useTheme: () => ({ theme: 'dark', toggleTheme: vi.fn() }),
}))

vi.mock('../../hooks/core/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'u1', email: 'alice@test.com' },
    signOut: mockSignOut,
    resetPassword: mockResetPw,
  }),
}))

// Stable reference so useEffect([profile]) doesn't re-run on every render
const MOCK_PROFILE = { username: 'alice', role: 'osint', score: 88 }
vi.mock('../../hooks/account/useUser', () => ({
  useUser: () => ({
    profile: MOCK_PROFILE,
    updateProfile: mockUpdateProf,
    loading: false,
  }),
}))

const renderPage = () => render(<MemoryRouter><SettingsPage /></MemoryRouter>)

describe('SettingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUpdateProf.mockResolvedValue({ error: null })
    mockResetPw.mockResolvedValue({ error: null })
    mockSignOut.mockResolvedValue({})
    localStorage.clear()
  })

  // ── Layout ───────────────────────────────────────────────────────────────

  it('renders the SETTINGS page title in the shell', () => {
    renderPage()
    expect(screen.getAllByText('Settings').length).toBeGreaterThan(0)
  })

  it('renders all section headings', () => {
    renderPage()
    // Use exact string to avoid matching "DELETE ACCOUNT" with /Account/i
    expect(screen.getByText('Account')).toBeInTheDocument()
    expect(screen.getByText('Security')).toBeInTheDocument()
    expect(screen.getByText('Appearance')).toBeInTheDocument()
    expect(screen.getByText('Notifications')).toBeInTheDocument()
    expect(screen.getByText('Danger Zone')).toBeInTheDocument()
  })

  // ── Account card ─────────────────────────────────────────────────────────

  it('pre-fills username input from profile', () => {
    renderPage()
    expect(screen.getByPlaceholderText('your username').value).toBe('alice')
  })

  it('shows read-only email field', () => {
    renderPage()
    const emailInput = screen.getByDisplayValue('alice@test.com')
    expect(emailInput).toBeDisabled()
  })

  it('shows role badge for osint user', () => {
    renderPage()
    expect(screen.getByText(/Verified source/i)).toBeInTheDocument()
  })

  it('calls updateProfile with new username on Save', async () => {
    const user = userEvent.setup()
    renderPage()
    const input = screen.getByPlaceholderText('your username')
    await user.clear(input)
    await user.type(input, 'alice_v2')
    await user.click(screen.getByText('Save changes'))
    await waitFor(() => {
      expect(mockUpdateProf).toHaveBeenCalledWith({ username: 'alice_v2' })
    })
  })

  it('shows Saved! confirmation after successful save', async () => {
    renderPage()
    fireEvent.click(screen.getByText('Save changes'))
    await waitFor(() => {
      expect(screen.getByText(/Saved!/i)).toBeInTheDocument()
    })
  })

  // ── Security card ─────────────────────────────────────────────────────────

  it('renders the SEND RESET LINK button', () => {
    renderPage()
    expect(screen.getByText('Send reset link')).toBeInTheDocument()
  })

  it('calls resetPassword with user email when reset link clicked', async () => {
    renderPage()
    fireEvent.click(screen.getByText('Send reset link'))
    await waitFor(() => {
      expect(mockResetPw).toHaveBeenCalledWith('alice@test.com')
    })
  })

  it('shows success message after reset link sent', async () => {
    renderPage()
    fireEvent.click(screen.getByText('Send reset link'))
    await waitFor(() => {
      expect(screen.getByText(/Reset link sent to your inbox/i)).toBeInTheDocument()
    })
  })

  it('shows error message when reset link fails', async () => {
    mockResetPw.mockResolvedValue({ error: { message: 'User not found' } })
    renderPage()
    fireEvent.click(screen.getByText('Send reset link'))
    await waitFor(() => {
      expect(screen.getByText('User not found')).toBeInTheDocument()
    })
  })

  // ── Notifications card ────────────────────────────────────────────────────

  it('renders all three notification rows', () => {
    renderPage()
    expect(screen.getByText('Mentions')).toBeInTheDocument()
    expect(screen.getByText('Follows')).toBeInTheDocument()
    expect(screen.getByText('Breaking events')).toBeInTheDocument()
  })

  it('toggles are enabled by default (ToggleRight icon)', () => {
    renderPage()
    // Each enabled toggle renders with title="Click to disable"; there should be 3
    const enabled = screen.getAllByTitle('Click to disable')
    expect(enabled.length).toBeGreaterThanOrEqual(3)
  })

  it('clicking a toggle flips it to disabled (○)', () => {
    renderPage()
    // All 3 toggles start enabled; target the first one (Mentions)
    fireEvent.click(screen.getAllByTitle('Click to disable')[0])
    expect(screen.getAllByTitle('Click to enable').length).toBeGreaterThan(0)
  })

  it('saves notification prefs to localStorage on toggle', () => {
    renderPage()
    const firstToggle = screen.getAllByTitle('Click to disable')[0]
    fireEvent.click(firstToggle)
    const stored = JSON.parse(localStorage.getItem('mint_notif_prefs'))
    expect(stored).toBeTruthy()
    // One of the prefs should now be false
    const values = Object.values(stored)
    expect(values).toContain(false)
  })

  it('loads saved notification prefs from localStorage on mount', () => {
    localStorage.setItem('mint_notif_prefs', JSON.stringify({
      mentions: false, follows: true, breaking: true,
    }))
    renderPage()
    // One toggle should be disabled (○), two enabled (●)
    expect(screen.getAllByTitle('Click to enable').length).toBe(1)
    expect(screen.getAllByTitle('Click to disable').length).toBe(2)
  })

  // ── Danger zone ───────────────────────────────────────────────────────────

  it('renders SIGN OUT and DELETE ACCOUNT buttons', () => {
    renderPage()
    expect(screen.getByText('Sign out')).toBeInTheDocument()
    expect(screen.getByText('Delete account')).toBeInTheDocument()
  })

  it('sign out calls signOut and navigates to /login', async () => {
    renderPage()
    fireEvent.click(screen.getByText('Sign out'))
    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalled()
      expect(mockNavigate).toHaveBeenCalledWith('/login')
    })
  })

  it('clicking DELETE ACCOUNT reveals confirmation panel', () => {
    renderPage()
    fireEvent.click(screen.getByText('Delete account'))
    expect(screen.getByText(/This will permanently delete your account/i)).toBeInTheDocument()
  })

  it('CANCEL in confirmation panel hides it again', () => {
    renderPage()
    fireEvent.click(screen.getByText('Delete account'))
    fireEvent.click(screen.getByText('Cancel'))
    expect(screen.queryByText(/This will permanently delete your account/i))
      .not.toBeInTheDocument()
  })

  it('final delete button is disabled (requires server-side action)', () => {
    renderPage()
    fireEvent.click(screen.getByText('Delete account'))
    const confirmBtn = screen.getByText(/YES, DELETE MY ACCOUNT/i)
    expect(confirmBtn).toBeDisabled()
  })

  // ── Stable rows (sub-components defined outside the page) ────────────────

  it('keeps the same toggle element (and keyboard focus) after flipping it', () => {
    renderPage()
    const [first] = screen.getAllByTitle('Click to disable')
    first.focus()
    fireEvent.click(first)
    // The row isn't rebuilt: the clicked button is still in the page, still
    // focused, and now shows the "off" state
    expect(document.body.contains(first)).toBe(true)
    expect(document.activeElement).toBe(first)
    expect(first).toHaveAttribute('title', 'Click to enable')
  })

  it('does not rebuild notification rows while typing a username', () => {
    renderPage()
    const [toggle] = screen.getAllByTitle('Click to disable')
    fireEvent.change(screen.getByDisplayValue('alice'), { target: { value: 'alice2' } })
    expect(document.body.contains(toggle)).toBe(true)
  })
})
