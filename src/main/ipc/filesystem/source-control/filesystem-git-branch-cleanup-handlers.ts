import { ipcMain } from 'electron'
import type { IpcHandleRegistrar } from '../../lazy-ipc-handle-group'
import type { BranchReturnState } from '../../../../shared/branch-return-state'
import { getBranchReturnStateViaExec } from '../../../git/worktrees/checkout/branch-return-state'
import { checkoutBranch, deleteLocalBranch } from '../../../git/worktrees/checkout/checkout'
import { gitOptionsForWorktree } from '../../../git/command-runner/git-runtime-options'
import { gitExecFileAsync } from '../../../git/command-runner/git-exec-file'
import { requireReachableGitRoute } from '../../../providers/execution-host-provider-dispatch'
import { getConnectionExecutionHostId } from '../../../../shared/execution-host/execution-host'
import { resolveRegisteredWorktreePath } from '../../worktrees/removal/registered-worktree-roots-cache'
import { getLocalGitOptionsForRegisteredWorktree } from '../../worktrees/local-worktree-runtime-options'
import type { FilesystemHandlerContext } from '../filesystem-handler-context'

// Why (personal fork): backs the sidebar "return to default branch" and merged-PR branch cleanup actions.
export function registerFilesystemGitBranchCleanupHandlers(
  context: FilesystemHandlerContext,
  ipc: IpcHandleRegistrar = ipcMain
): void {
  const { store } = context

  ipc.handle(
    'git:branchReturnState',
    async (
      _event,
      args: { worktreePath: string; connectionId?: string }
    ): Promise<BranchReturnState> => {
      requireReachableGitRoute(getConnectionExecutionHostId(args.connectionId))
      const worktreePath = await resolveRegisteredWorktreePath(args.worktreePath, store)
      const gitOptions = getLocalGitOptionsForRegisteredWorktree(
        store,
        args.worktreePath,
        worktreePath
      )
      return getBranchReturnStateViaExec((argv) =>
        gitExecFileAsync(argv, gitOptionsForWorktree(worktreePath, gitOptions))
      )
    }
  )

  ipc.handle(
    'git:checkoutBranch',
    async (
      _event,
      args: { worktreePath: string; branch: string; connectionId?: string }
    ): Promise<void> => {
      requireReachableGitRoute(getConnectionExecutionHostId(args.connectionId))
      const worktreePath = await resolveRegisteredWorktreePath(args.worktreePath, store)
      const gitOptions = getLocalGitOptionsForRegisteredWorktree(
        store,
        args.worktreePath,
        worktreePath
      )
      await checkoutBranch(worktreePath, args.branch, gitOptions)
    }
  )

  ipc.handle(
    'git:deleteBranch',
    async (
      _event,
      args: { worktreePath: string; branch: string; connectionId?: string; force?: boolean }
    ): Promise<void> => {
      requireReachableGitRoute(getConnectionExecutionHostId(args.connectionId))
      const worktreePath = await resolveRegisteredWorktreePath(args.worktreePath, store)
      const gitOptions = getLocalGitOptionsForRegisteredWorktree(
        store,
        args.worktreePath,
        worktreePath
      )
      await deleteLocalBranch(worktreePath, args.branch, gitOptions, { force: args.force ?? false })
    }
  )
}
