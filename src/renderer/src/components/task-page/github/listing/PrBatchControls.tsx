import { ArrowRight, GitPullRequestDraft, ListChecks, LoaderCircle } from 'lucide-react'
import type { TaskPageGitHubPrBatchSelection } from './use-task-page-github-pr-batch-selection'
import type { Translate } from '@/i18n/use-translate'
import { useTranslate } from '@/i18n/use-translate'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'

/** PR-tab toolbar toggles (personal fork): hide drafts and multi-select mode. */
export function TaskPageGitHubPrToolbarToggles({
  batch
}: {
  batch: TaskPageGitHubPrBatchSelection
}): React.JSX.Element {
  const t = useTranslate()
  const { hideDraftPRs, prMultiSelectActive } = batch
  const draftLabel = hideDraftPRs
    ? t('auto.components.TaskPage.showDraftPrs', 'Show draft PRs')
    : t('auto.components.TaskPage.hideDraftPrs', 'Hide draft PRs')
  const multiSelectLabel = prMultiSelectActive
    ? t('auto.components.TaskPage.multiSelectDone', 'Done selecting')
    : t('auto.components.TaskPage.multiSelectStart', 'Select multiple pull requests')
  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="muted-field-icon"
            size="icon-toolbar"
            onClick={batch.handleToggleHideDraftPRs}
            aria-pressed={hideDraftPRs}
            aria-label={draftLabel}
          >
            <span className="relative inline-flex items-center justify-center">
              <GitPullRequestDraft className="size-4" />
              {hideDraftPRs ? (
                // Why: lucide has no crossed-out draft glyph; a slash overlay reads as "drafts hidden".
                <span
                  aria-hidden="true"
                  className="absolute h-px w-5 -rotate-45 rounded bg-current"
                />
              ) : null}
            </span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={6}>
          {draftLabel}
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="muted-field-icon"
            size="icon-toolbar"
            onClick={batch.handleTogglePrMultiSelectMode}
            aria-pressed={prMultiSelectActive}
            aria-label={multiSelectLabel}
          >
            <ListChecks className="size-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={6}>
          {multiSelectLabel}
        </TooltipContent>
      </Tooltip>
    </>
  )
}

function startLabel(count: number, t: Translate): string {
  if (count === 1) {
    return t('auto.components.TaskPage.startOneWorkspace', 'Start 1 workspace')
  }
  if (count > 1) {
    return t('auto.components.TaskPage.startWorkspacesCount', 'Start {{value0}} workspaces', {
      value0: count
    })
  }
  return t('auto.components.TaskPage.startWorkspaces', 'Start workspaces')
}

/** Selection summary + batch start bar shown while PR multi-select is on. */
export function TaskPageGitHubPrBatchBar({
  batch
}: {
  batch: TaskPageGitHubPrBatchSelection
}): React.JSX.Element | null {
  const t = useTranslate()
  const { selectedBatchPrs, readyVisiblePrs, batchPrStarting, prMultiSelectShowClearAll } = batch
  if (!batch.prMultiSelectColumnsActive) {
    return null
  }
  return (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
      <span className="text-xs text-muted-foreground">
        {selectedBatchPrs.length > 0
          ? t('auto.components.TaskPage.multiSelectCount', '{{count}} selected', {
              count: selectedBatchPrs.length
            })
          : t(
              'auto.components.TaskPage.multiSelectHint',
              'Select pull requests to start workspaces'
            )}
      </span>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={batch.handleSelectAllReadyPrs}
          disabled={readyVisiblePrs.length === 0 && selectedBatchPrs.length === 0}
        >
          {prMultiSelectShowClearAll
            ? t('auto.components.TaskPage.multiSelectClear', 'Clear all')
            : t('auto.components.TaskPage.multiSelectAllReady', 'Select all ready')}
        </Button>
        <Button
          type="button"
          size="xs"
          className="gap-1 font-semibold"
          disabled={selectedBatchPrs.length === 0 || batchPrStarting}
          onClick={() => void batch.handleStartSelectedPrWorkspaces()}
        >
          {batchPrStarting ? (
            <LoaderCircle className="size-3 animate-spin" />
          ) : (
            <ArrowRight className="size-3" />
          )}
          {startLabel(selectedBatchPrs.length, t)}
        </Button>
      </div>
    </div>
  )
}
