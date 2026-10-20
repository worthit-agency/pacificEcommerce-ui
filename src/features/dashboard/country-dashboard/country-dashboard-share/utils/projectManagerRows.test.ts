import { describe, expect, it } from 'vitest'
import type { JoinRequest } from '@/features/country-join-requests/types'
import { buildProjectManagerRows } from './projectManagerRows'

const request = (over: Partial<JoinRequest>): JoinRequest => ({
  id: 1,
  country_id: 10,
  requester_user_role_id: 100,
  status: 'pending',
  created_at: '',
  updated_at: '',
  ...over,
})

describe('buildProjectManagerRows', () => {
  it('lists every project manager from the endpoint and attaches the matching join request', () => {
    const rows = buildProjectManagerRows(
      [
        { id: 100, user: { id: 1, name: 'Ana', email: 'a@x.test' } },
        { id: 101, user: { id: 2, name: 'Beto', email: 'b@x.test' } },
      ],
      [request({ id: 7, requester_user_role_id: 100, status: 'approved' })],
      10,
    )

    expect(rows).toEqual([
      { userRoleId: 100, name: 'Ana', request: { id: 7, status: 'approved' } },
      { userRoleId: 101, name: 'Beto', request: undefined },
    ])
  })

  it('ignores join requests from other countries', () => {
    const rows = buildProjectManagerRows(
      [{ id: 100, user: { id: 1, name: 'Ana', email: 'a@x.test' } }],
      [request({ id: 9, country_id: 99, requester_user_role_id: 100 })],
      10,
    )

    expect(rows[0].request).toBeUndefined()
  })
})
