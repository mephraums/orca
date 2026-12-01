import type { BranchReturnState } from '../../../../shared/branch-return-state'
import { getBranchReturnStateViaExec } from '../../../git/worktrees/checkout/branch-return-state'
import { deleteLocalBranch } from '../../../git/worktrees/checkout/checkout'
import {
  localGitOptionsForTarget,
  requireLocalRuntimeGitRoute,
  requireRuntimeGitProvider,
  type RuntimeGitCommandHost
} from './runtime-git-command-target'

// Why (personal fork): runtime twins of the primary-workspace "return to default branch" cleanup IPC.
export class RuntimeGitBranchCleanupCommands {
  constructor(private readonly host: RuntimeGitCommandHost) {}

  async getRuntimeGitBranchReturnState(worktreeSelector: string): Promise<BranchReturnState> {
    const target = await this.host.resolveRuntimeGitTarget(worktreeSelector)
    const provider = requireRuntimeGitProvider(target)
    return getBranchReturnStateViaExec((argv) => provider.exec(argv, target.worktree.path))
  }

  async deleteRuntimeGitBranch(
    worktreeSelector: string,
    branch: string,
    force = false
  ): Promise<{ ok: true; branch: string }> {
    const target = await this.host.resolveRuntimeGitTarget(worktreeSelector)
    requireLocalRuntimeGitRoute(target)
    await deleteLocalBranch(target.worktree.path, branch, localGitOptionsForTarget(target), {
      force
    })
    return { ok: true, branch }
  }
}
