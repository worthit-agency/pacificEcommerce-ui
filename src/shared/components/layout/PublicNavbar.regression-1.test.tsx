// Regression: ISSUE-001 — public header menu button has no accessible name
// Found by /qa on 2026-10-19
// Report: .gstack/qa-reports/run-20261019T202451Z/qa-report-localhost-2026-10-19.md
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import PublicNavbar from './PublicNavbar'

describe('PublicNavbar menu button', () => {
  it('exposes an accessible name', () => {
    render(
      <MemoryRouter>
        <PublicNavbar />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: /menu/i })).toBeInTheDocument()
  })
})
