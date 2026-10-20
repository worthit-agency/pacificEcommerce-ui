import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '@/shared/lib/axios'
import { countryUserRoleService } from './countryUserRole.service'

vi.mock('@/shared/lib/axios', () => ({ apiClient: { get: vi.fn() } }))

describe('countryUserRoleService.getProjectManagers', () => {
  beforeEach(() => vi.mocked(apiClient.get).mockReset())

  it('calls the country project-managers endpoint and returns the unwrapped list', async () => {
    const list = [{ id: 5, user: { id: 1, name: 'Ana', email: 'a@x.test' } }]
    vi.mocked(apiClient.get).mockResolvedValue({ data: { success: true, message: 'ok', data: list } })

    await expect(countryUserRoleService.getProjectManagers(42)).resolves.toEqual(list)
    expect(apiClient.get).toHaveBeenCalledWith('/country_user_roles/country/42/project-managers')
  })
})
