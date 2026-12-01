// @vitest-environment happy-dom
import type { ReactNode } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DropdownMenu, DropdownMenuContent } from '@/components/ui/dropdown-menu'
import type { Repo } from '../../../../../../shared/repository/repo-types'
import type { Worktree } from '../../../../../../shared/worktree/types'
import type { BranchReturnState } from '../../../../../../shared/branch-return-state'

const getRuntimeGitBranchReturnState = vi.fn()

vi.mock('@/runtime/source-control/git/runtime-git-sync-client', () => ({
  fetchRuntimeGit: vi.fn()
}))
vi.mock('@/runtime/runtime-git-branch-cleanup-client', () => ({
  getRuntimeGitBranchReturnState: (...args: unknown[]) => getRuntimeGitBranchReturnState(...args),
  checkoutRuntimeGitBranch: vi.fn(),
  deleteRuntimeGitBranch: vi.fn()
}))
vi.mock('../primary-branch/use-workspace-git-target', () => ({
  useWorkspaceGitTarget: () => ({ kind: 'local' })
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('@/components/ui/tooltip', () => ({
  Tooltip: ({ children }: { children: ReactNode }) => <>{children}</>,
  TooltipContent: ({ children }: { children: ReactNode }) => <>{children}</>,
  TooltipTrigger: ({ children }: { children: ReactNode }) => <>{children}</>
}))

const { WorktreeContextMenuPrimaryBranchItems, isPrimaryBranchCleanupRow } =
  await import('./WorktreeContextMenuPrimaryBranchItems')

const worktree: Pick<Worktree, 'id' | 'path'> = { id: 'repo-1::/repo', path: '/repo' }

function branchState(overrides: Partial<BranchReturnState> = {}): BranchReturnState {
  return {
    currentBranch: 'feat/x',
    defaultBranch: 'main',
    defaultCompareRef: 'origin/main',
    isDirty: false,
    isMergedIntoDefault: true,
    isSquashMergedIntoDefault: false,
    unmergedCommits: 0,
    ...overrides
  }
}

function openMenu(): void {
  render(
    <DropdownMenu open modal={false}>
      <DropdownMenuContent>
        <WorktreeContextMenuPrimaryBranchItems worktree={worktree} connectionId={null} enabled />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('primary workspace branch actions in the context menu', () => {
  it('renders both branch actions for the primary worktree once state loads', async () => {
    getRuntimeGitBranchReturnState.mockResolvedValue(branchState())
    openMenu()
    expect(await screen.findByText('Return to main')).toBeTruthy()
    expect(await screen.findByText("Delete 'feat/x' & return to main")).toBeTruthy()
    expect(getRuntimeGitBranchReturnState).toHaveBeenCalledWith(
      expect.objectContaining({ worktreeId: 'repo-1::/repo', worktreePath: '/repo' })
    )
  })

  it('hides the group when the primary is already on the default branch', async () => {
    getRuntimeGitBranchReturnState.mockResolvedValue(branchState({ currentBranch: 'main' }))
    openMenu()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(screen.queryByText('Return to main')).toBeNull()
  })

  it('keeps Remove Project for folder projects, which have no branch to clean up', () => {
    const gitRepo: Pick<Repo, 'kind'> = { kind: 'git' }
    const folderRepo: Pick<Repo, 'kind'> = { kind: 'folder' }
    expect(
      isPrimaryBranchCleanupRow({ removesProject: true, repo: gitRepo, folderWorkspaceId: null })
    ).toBe(true)
    expect(
      isPrimaryBranchCleanupRow({ removesProject: true, repo: folderRepo, folderWorkspaceId: null })
    ).toBe(false)
  })
})
