import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

it('reminds instead of auto-updating agent CLIs until the user opts in (personal fork)', async () => {
  vi.stubEnv('VITEST', undefined)
  vi.resetModules()
  const { isAgentCliAutoUpdateByDefault, resolveAgentCliUpdateMode } =
    await import('./agent-cli-update-mode')
  const defaultedOn = { agentCliAutoUpdateDefault: 'on' }
  expect(isAgentCliAutoUpdateByDefault(defaultedOn)).toBe(false)
  expect(resolveAgentCliUpdateMode(defaultedOn)).toBe('remind')
  expect(resolveAgentCliUpdateMode({ agentCliUpdateMode: 'auto' })).toBe('auto')
  expect(resolveAgentCliUpdateMode({ agentCliUpdateMode: 'off' })).toBe('off')
})
