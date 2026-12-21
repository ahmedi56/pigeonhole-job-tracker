// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('Pigeonhole', () => {
  it('shows the five columns and a follow-up nudge', () => {
    render(<App />)
    for (const c of ['To apply', 'Applied', 'Interview', 'Offer', 'Closed']) expect(screen.getAllByText(c).length).toBeGreaterThan(0)
    expect(screen.getByText(/It's been a week since you applied/)).toBeTruthy()
  })
  it('adds an application', () => {
    render(<App />)
    fireEvent.click(screen.getByText('+ New application'))
    fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'Data intern' } })
    fireEvent.change(screen.getByLabelText('Organisation'), { target: { value: 'UN agency' } })
    fireEvent.click(screen.getByText('Save'))
    expect(screen.getByText('Data intern')).toBeTruthy()
  })
})
