import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Register from '../../pages/auth/Register'

const mockSignUp = vi.fn()
const mockNavigate = vi.fn()

vi.mock('../../hooks/core/useAuth', () => ({
  useAuth: () => ({ signUp: mockSignUp }),
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

vi.mock('../../hooks/core/useTheme', () => ({
  useTheme: () => ({ theme: 'dark', toggleTheme: vi.fn() }),
}))

const renderRegister = () => render(<MemoryRouter><Register /></MemoryRouter>)

const fillStep1 = ({ username = 'alice', email = 'alice@test.com', password = 'password123' } = {}) => {
  fireEvent.change(screen.getByLabelText('Username'), { target: { value: username } })
  fireEvent.change(screen.getByLabelText(/^(Work )?email$/i), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Password (min 6 characters)'), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
}

const fillIndividual = () => {
  fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Alice Smith' } })
  fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '98765 43210' } })
  fireEvent.change(screen.getByLabelText('Country / region'), { target: { value: 'IN' } })
  fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1998-04-02' } })
}

describe('Create account: step 1', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSignUp.mockResolvedValue({ data: {}, error: null })
  })

  it('shows the MINT logo and both account types, Individual selected', () => {
    renderRegister()
    expect(screen.getByRole('img', { name: 'MINT' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Individual/ })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: /Organization/ })).toHaveAttribute('aria-checked', 'false')
  })

  it('Organization asks for a work email', () => {
    renderRegister()
    fireEvent.click(screen.getByRole('radio', { name: /Organization/ }))
    expect(screen.getByRole('radio', { name: /Organization/ })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByLabelText('Work email')).toBeInTheDocument()
  })

  it('asks for every field', () => {
    renderRegister()
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/fill in all fields/i)
  })

  it('checks the username shape', () => {
    renderRegister()
    fillStep1({ username: 'a b' })
    expect(screen.getByRole('alert')).toHaveTextContent(/3–20 letters/)
  })

  it('checks the password length', () => {
    renderRegister()
    fillStep1({ password: '123' })
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 6 characters/i)
  })

  it('Continue opens step 2 without signing up yet', () => {
    renderRegister()
    fillStep1()
    expect(screen.getByRole('heading', { name: 'About you' })).toBeInTheDocument()
    expect(mockSignUp).not.toHaveBeenCalled()
  })
})

describe('Create account: step 2, Individual', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSignUp.mockResolvedValue({ data: {}, error: null, needsEmailConfirmation: true })
  })

  it('needs every detail, including date of birth', () => {
    renderRegister()
    fillStep1()
    fireEvent.click(screen.getByRole('button', { name: 'Join as individual' }))
    expect(screen.getByText('Enter your full name')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid phone number')).toBeInTheDocument()
    expect(screen.getByText('Choose a country')).toBeInTheDocument()
    expect(screen.getByText('Choose your date of birth')).toBeInTheDocument()
    expect(mockSignUp).not.toHaveBeenCalled()
  })

  it('signs up with the details in the app’s format', async () => {
    renderRegister()
    fillStep1()
    fillIndividual()
    fireEvent.click(screen.getByRole('button', { name: 'Join as individual' }))
    await waitFor(() => expect(mockSignUp).toHaveBeenCalledWith('alice@test.com', 'password123', 'alice', 'public', {
      full_name: 'Alice Smith', phone: '+919876543210', country: 'IN', birth_date: '1998-04-02',
    }))
    expect(mockNavigate).toHaveBeenCalledWith('/verify-email?email=alice%40test.com')
  })

  it('goes straight to the feed when no email check is needed', async () => {
    mockSignUp.mockResolvedValue({ data: {}, error: null, needsEmailConfirmation: false })
    renderRegister()
    fillStep1()
    fillIndividual()
    fireEvent.click(screen.getByRole('button', { name: 'Join as individual' }))
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/feed'))
  })

  it('Back returns to step 1 with the answers kept', () => {
    renderRegister()
    fillStep1()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.queryByRole('heading', { name: 'About you' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Username')).toHaveValue('alice')
  })

  it('shows a sign-up error back on step 1', async () => {
    mockSignUp.mockResolvedValue({ error: { message: 'That username is already taken.' } })
    renderRegister()
    fillStep1()
    fillIndividual()
    fireEvent.click(screen.getByRole('button', { name: 'Join as individual' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('That username is already taken.')
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument()
  })
})

describe('Create account: step 2, Organization', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSignUp.mockResolvedValue({ data: {}, error: null, needsEmailConfirmation: true })
  })

  it('asks for the organization details and sends them', async () => {
    renderRegister()
    fireEvent.click(screen.getByRole('radio', { name: /Organization/ }))
    fillStep1({ username: 'bob', email: 'bob@news.org' })
    expect(screen.getByRole('heading', { name: 'About your organization' })).toBeInTheDocument()
    expect(screen.getByText('You can use MINT as an individual while we review it.')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Organization name'), { target: { value: 'City News' } })
    fireEvent.change(screen.getByLabelText('Organization type'), { target: { value: 'News outlet' } })
    fireEvent.change(screen.getByLabelText('Website'), { target: { value: 'citynews.org' } })
    fireEvent.change(screen.getByLabelText('Country / region'), { target: { value: 'GB' } })
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Bob Lee' } })
    fireEvent.change(screen.getByLabelText('Your role (e.g. Editor)'), { target: { value: 'Editor' } })
    fireEvent.change(screen.getByLabelText(/^Country code/), { target: { value: 'GB' } })
    fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '7700 900123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Request organization access' }))

    await waitFor(() => expect(mockSignUp).toHaveBeenCalledWith('bob@news.org', 'password123', 'bob', 'reporter', {
      org_name: 'City News', org_type: 'News outlet', website: 'citynews.org', country: 'GB', contact_name: 'Bob Lee', contact_role: 'Editor', phone: '+447700900123',
    }))
  })

  it('needs the contact phone number', () => {
    renderRegister()
    fireEvent.click(screen.getByRole('radio', { name: /Organization/ }))
    fillStep1({ username: 'bob', email: 'bob@news.org' })
    expect(screen.getByLabelText('Phone number')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Request organization access' }))
    expect(screen.getByText('Enter a valid phone number')).toBeInTheDocument()
    expect(mockSignUp).not.toHaveBeenCalled()
  })

  it('checks the website looks like a website', () => {
    renderRegister()
    fireEvent.click(screen.getByRole('radio', { name: /Organization/ }))
    fillStep1({ username: 'bob', email: 'bob@news.org' })
    fireEvent.change(screen.getByLabelText('Website'), { target: { value: 'not a site' } })
    fireEvent.click(screen.getByRole('button', { name: 'Request organization access' }))
    expect(screen.getByText('Enter the website, e.g. example.org')).toBeInTheDocument()
  })
})
