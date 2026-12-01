import React, { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { translate } from '@/i18n/i18n'
import { prSelectionKey, togglePrSelection } from '@/lib/pr-batch-selection'
import { createWorktreesFromPRs, getBatchPrWorktreeSummary } from '@/lib/create-worktrees-from-prs'
import MultiPrSelectList from './MultiPrSelectList'
import type { NewWorkspaceComposerCardProps } from '../composer/new-workspace-composer-card-props'
import type { GitHubWorkItem } from '../../../../../shared/github/work-items/work-item-types'
import type { TuiAgent } from '../../../../../shared/agent-launch/catalog/tui-agent'
import type { WorkspaceSource as WorkspaceCreateTelemetrySource } from '../../../../../shared/workspace/creation/workspace-source'

type MultiPrBatchCreateArgs = {
  cardProps: Pick<
    NewWorkspaceComposerCardProps,
    'repoId' | 'eligibleRepos' | 'selectedRepoIsGit' | 'creating'
  >
  /** False for targets that can't take a PR checklist (folder workspaces). */
  enabled: boolean
  agent: TuiAgent | null
  telemetrySource?: WorkspaceCreateTelemetrySource
  onCreated: () => void
  /** The composer's own single-workspace create, used whenever multi-PR mode is off. */
  single: {
    createDisabled: boolean
    primaryActionLabel: string
    onCreate: () => Promise<void>
  }
}

type MultiPrCardOverrides = Pick<
  NewWorkspaceComposerCardProps,
  | 'createDisabled'
  | 'creating'
  | 'primaryActionLabel'
  | 'showMultiPrToggle'
  | 'multiPrMode'
  | 'onMultiPrModeChange'
  | 'multiPrList'
>

export type MultiPrBatchCreate = {
  submitDisabled: boolean
  handleCreate: () => Promise<void>
  /** Spread onto the composer card after its own props so batch state wins. */
  cardOverrides: MultiPrCardOverrides
}

// Why: multi-PR batch state lives outside useComposerState — the composer hook models a
// single linked work item throughout, so a parallel path keeps the single-select flow untouched.
export function useMultiPrBatchCreate({
  cardProps,
  enabled: targetEnabled,
  agent,
  telemetrySource,
  onCreated,
  single
}: MultiPrBatchCreateArgs): MultiPrBatchCreate {
  const { repoId } = cardProps
  const repoPath = cardProps.eligibleRepos.find((repo) => repo.id === repoId)?.path ?? null
  const enabled = targetEnabled && cardProps.selectedRepoIsGit
  const [modeOn, setModeOn] = useState(false)
  const [selectedPrs, setSelectedPrs] = useState<GitHubWorkItem[]>([])
  const [batchCreating, setBatchCreating] = useState(false)
  const multiPrMode = enabled && modeOn
  const selectedKeys = useMemo(
    () => new Set(selectedPrs.map((item) => prSelectionKey(item))),
    [selectedPrs]
  )
  const handleToggle = useCallback((item: GitHubWorkItem): void => {
    setSelectedPrs((prev) => togglePrSelection(prev, item))
  }, [])
  const onMultiPrModeChange = useCallback((next: boolean): void => {
    setModeOn(next)
    if (!next) {
      setSelectedPrs([])
    }
  }, [])

  const createBatch = useCallback(async (): Promise<void> => {
    if (selectedPrs.length === 0 || batchCreating) {
      return
    }
    setBatchCreating(true)
    try {
      const result = await createWorktreesFromPRs({
        items: selectedPrs,
        repoId,
        agent,
        ...(telemetrySource ? { telemetrySource } : {})
      })
      if (result.created > 0) {
        toast.success(getBatchPrWorktreeSummary(result))
        onCreated()
      } else {
        toast.error(getBatchPrWorktreeSummary(result))
      }
    } finally {
      setBatchCreating(false)
    }
  }, [agent, batchCreating, onCreated, repoId, selectedPrs, telemetrySource])

  const { onCreate: singleCreate } = single
  const handleCreate = useCallback(
    (): Promise<void> => (multiPrMode ? createBatch() : singleCreate()),
    [createBatch, multiPrMode, singleCreate]
  )

  // Why: only the button reflects the batch count — the dialog title stays stable so it doesn't
  // rewrite itself on every checkbox toggle.
  const batchLabel =
    multiPrMode && selectedPrs.length > 0
      ? selectedPrs.length === 1
        ? translate(
            'auto.components.NewWorkspaceComposerModal.createOneWorktree',
            'Create 1 worktree'
          )
        : translate(
            'auto.components.NewWorkspaceComposerModal.createCountWorktrees',
            'Create {{count}} worktrees',
            { count: selectedPrs.length }
          )
      : null

  const multiPrList =
    multiPrMode && repoPath
      ? React.createElement(MultiPrSelectList, {
          repoId,
          repoPath,
          selectedKeys,
          onToggle: handleToggle,
          onReplaceSelection: setSelectedPrs
        })
      : null

  // Why: batch launches resolve their own agent and names, so the single-create form gates don't apply.
  const createDisabled = multiPrMode
    ? selectedPrs.length === 0 || batchCreating
    : single.createDisabled

  return {
    submitDisabled: createDisabled,
    handleCreate,
    cardOverrides: {
      createDisabled,
      creating: cardProps.creating || batchCreating,
      primaryActionLabel: batchLabel ?? single.primaryActionLabel,
      showMultiPrToggle: enabled,
      multiPrMode,
      onMultiPrModeChange,
      multiPrList
    }
  }
}
