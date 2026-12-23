import { useCallback } from 'react'
import { ArrowDownToLine, RefreshCw } from 'lucide-react'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { appStoreActions } from '@/store/actions'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import { useTranslate } from '@/i18n/use-translate'
import type { WorktreeContextMenuModel } from './use-worktree-context-menu-model'
import { isGitRepoKind } from '../../../../../../shared/repository/repo-kind'

// Why (personal fork): act on the background-fetched ahead/behind counts straight from the card.
export function WorktreeContextMenuGitSyncItems({
  model
}: {
  model: Pick<WorktreeContextMenuModel, 'worktree' | 'repo' | 'folderWorkspaceId' | 'isDeleting'>
}) {
  const t = useTranslate()
  const { worktree, repo, folderWorkspaceId, isDeleting } = model
  const { pullBranch, fetchBranch } = appStoreActions
  // Why: only mounted while the menu is open, so this subscription can't churn closed rows.
  const isRemoteOperationActive = useAppStoreKey('isRemoteOperationActive')
  const connectionId = repo?.connectionId ?? undefined

  // Why: pullBranch/fetchBranch already toast their failures; swallow the rethrow
  // so a failed remote op doesn't surface as an unhandled rejection.
  const handlePullBranch = useCallback(() => {
    void pullBranch(worktree.id, worktree.path, connectionId, worktree.pushTarget).catch(
      () => undefined
    )
  }, [pullBranch, connectionId, worktree.id, worktree.path, worktree.pushTarget])

  const handleFetchBranch = useCallback(() => {
    void fetchBranch(worktree.id, worktree.path, connectionId, worktree.pushTarget).catch(
      () => undefined
    )
  }, [fetchBranch, connectionId, worktree.id, worktree.path, worktree.pushTarget])

  if (!repo || !isGitRepoKind(repo) || folderWorkspaceId) {
    return null
  }
  const disabled = isDeleting || isRemoteOperationActive
  return (
    <>
      <DropdownMenuSeparator />
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuItem onSelect={handlePullBranch} disabled={disabled}>
            <ArrowDownToLine className="size-3.5" />
            {t('auto.components.sidebar.WorktreeContextMenu.gitPull', 'Pull')}
          </DropdownMenuItem>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={8} className="max-w-[200px] text-pretty">
          {t(
            'auto.components.sidebar.WorktreeContextMenu.gitPullTooltip',
            'Pull the latest commits from the remote into this branch.'
          )}
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuItem onSelect={handleFetchBranch} disabled={disabled}>
            <RefreshCw className="size-3.5" />
            {t('auto.components.sidebar.WorktreeContextMenu.gitFetch', 'Fetch')}
          </DropdownMenuItem>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={8} className="max-w-[200px] text-pretty">
          {t(
            'auto.components.sidebar.WorktreeContextMenu.gitFetchTooltip',
            'Fetch from the remote without merging and refresh the ahead/behind counts.'
          )}
        </TooltipContent>
      </Tooltip>
    </>
  )
}
