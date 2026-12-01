import { ipcRenderer } from 'electron'
import type { BranchReturnState } from '../../../shared/branch-return-state'

// Why (personal fork): primary-workspace "return to default branch" and merged-branch cleanup IPC.
export const gitBranchCleanupApi = {
  branchReturnState: (args: {
    worktreePath: string
    connectionId?: string
  }): Promise<BranchReturnState> => ipcRenderer.invoke('git:branchReturnState', args),
  checkoutBranch: (args: {
    worktreePath: string
    branch: string
    connectionId?: string
  }): Promise<void> => ipcRenderer.invoke('git:checkoutBranch', args),
  deleteBranch: (args: {
    worktreePath: string
    branch: string
    connectionId?: string
    force?: boolean
  }): Promise<void> => ipcRenderer.invoke('git:deleteBranch', args)
}
