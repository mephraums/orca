import { useMemo } from 'react'
import { useAppStore } from '@/store'
import { tryResolveGitOperationTarget } from '@/store/slices/editor/actions/git-operation-target'
import type { RuntimeClientTarget } from '../../../../shared/runtime-client-target'

/** The worktree owner's git transport, stable across renders; null while the owner is unresolved. */
export function useWorkspaceGitTarget(worktreeId: string): RuntimeClientTarget | null {
  // Why: select a primitive so the resolver's fresh object doesn't re-render every store update.
  const environmentId = useAppStore((s) => {
    const target = tryResolveGitOperationTarget(s, worktreeId)
    return target ? (target.kind === 'local' ? '' : target.environmentId) : null
  })
  return useMemo(
    () =>
      environmentId === null
        ? null
        : environmentId === ''
          ? { kind: 'local' }
          : { kind: 'environment', environmentId },
    [environmentId]
  )
}
