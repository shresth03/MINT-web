import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HomePage from '../../pages/home/HomePage'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../../hooks/core/useTheme', () => ({
  useTheme: () => ({ theme: 'dark', toggleTheme: vi.fn() }),
}))

const mockSignIn = vi.fn()
// Signed out by default; overridden per test when needed
const mockUseAuth = vi.fn(() => ({ user: null, signIn: mockSignIn }))
vi.mock('../../hooks/core/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}))

const renderPage = () => render(<MemoryRouter><HomePage /></MemoryRouter>)

describe('HomePage: signed out', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({ user: null, signIn: mockSignIn })
  })

  it('shows the MINT logo', () => {
    renderPage()
    expect(screen.getAllByRole('img', { name: 'MINT' }).length).toBeGreaterThan(0)
  })

  it('shows the sign-in form with email and password', () => {
    renderPage()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create new account' })).toBeInTheDocument()
  })

  it('asks for both fields before signing in', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your email and password')
    expect(mockSignIn).not.toHaveBeenCalled()
  })

  it('signs in and goes to the feed', async () => {
    mockSignIn.mockResolvedValue({ data: { session: { id: 's' } }, error: null })
    renderPage()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alice@test.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/feed'))
    expect(mockSignIn).toHaveBeenCalledWith('alice@test.com', 'secret123')
  })

  it('shows the error when sign-in fails', async () => {
    mockSignIn.mockResolvedValue({ data: null, error: { message: 'Invalid login credentials' } })
    renderPage()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alice@test.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid login credentials')
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('Show reveals the password', () => {
    renderPage()
    const pw = screen.getByLabelText('Password')
    expect(pw).toHaveAttribute('type', 'password')
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(pw).toHaveAttribute('type', 'text')
  })

  it('Create new account goes to /register', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Create new account' }))
    expect(mockNavigate).toHaveBeenCalledWith('/register')
  })

  it('Forgot password goes to /login', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Forgot password?' }))
    expect(mockNavigate).toHaveBeenCalledWith('/login')
  })

  it('shows the intro and the section headings', () => {
    renderPage()
    expect(screen.getByText(/Social media meets verified news\. Share your moments/)).toBeInTheDocument()
    expect(screen.getByText('A social app first')).toBeInTheDocument()
    expect(screen.getByText('And a news app too')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Intelligence that moves faster than the news.' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Not just another social app.' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Up and running in a minute.' })).toBeInTheDocument()
  })

  it('names every feature', () => {
    renderPage()
    for (const name of ['Community notes', 'Verified sources with a score', 'Reactions that mean something', 'Your compass', 'Private messages', "Intel: the map of what's happening", 'One-tap repost']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    }
  })

  it('reaction chips can be switched', () => {
    renderPage()
    const breaking = screen.getByRole('button', { name: /^Breaking/ })
    expect(breaking).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(breaking)
    expect(breaking).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /^Verified/ })).toHaveAttribute('aria-pressed', 'false')
  })

  it('footer links point at real pages', () => {
    renderPage()
    expect(screen.getByRole('link', { name: 'Send feedback' })).toHaveAttribute('href', '/feedback')
    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('href', '/feed')
  })
})

describe('HomePage: signed in', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAuth.mockReturnValue({ user: { id: 'user-1', email: 'alice@test.com' }, signIn: mockSignIn })
  })

  it('offers the feed instead of the sign-in form', () => {
    renderPage()
    expect(screen.queryByLabelText('Email')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Create new account' })).not.toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Go to your feed' })[0])
    expect(mockNavigate).toHaveBeenCalledWith('/feed')
  })
})
