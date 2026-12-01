import { describe, expect, it } from 'vitest'
import { getWorkspaceIntentName } from './workspace-name'

describe('getWorkspaceIntentName', () => {
  it('keeps explicit review and fix intents for PR and MR work', () => {
    expect(
      getWorkspaceIntentName({
        sourceText: 'https://github.com/acme/app/pull/1234 and check whether this is safe',
        workItem: {
          type: 'pr',
          number: 1234,
          title: 'Refactor account settings panel'
        }
      })
    ).toEqual({
      displayName: 'Review PR 1234',
      seedName: 'review-pr-1234'
    })
    expect(
      getWorkspaceIntentName({
        sourceText: 'fix https://gitlab.com/acme/app/-/merge_requests/77',
        workItem: {
          type: 'mr',
          provider: 'gitlab',
          number: 77,
          title: 'Resolve sync race'
        }
      })
    ).toEqual({
      displayName: 'Fix MR 77',
      seedName: 'fix-mr-77'
    })
  })

  it('names PR work from the number and title subject when no intent is expressed', () => {
    // Batch PR launches pass no sourceText at all.
    expect(
      getWorkspaceIntentName({
        workItem: {
          type: 'pr',
          number: 8761,
          title: 'feat(status-bar): consolidate agent usage into a single roster popover'
        }
      })
    ).toEqual({
      displayName: 'PR 8761 Consolidate Agent Usage',
      seedName: 'pr-8761-consolidate-agent-usage'
    })
    expect(
      getWorkspaceIntentName({
        sourceText: 'https://github.com/acme/app/pull/1234',
        workItem: {
          type: 'pr',
          number: 1234,
          title: 'Agent roster popover'
        }
      })
    ).toEqual({
      displayName: 'PR 1234 Agent Roster Popover',
      seedName: 'pr-1234-agent-roster-popover'
    })
  })
})
