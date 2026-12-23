import React from 'react'
import { useTranslate } from '@/i18n/use-translate'
import { MultiPrModeToggle } from './MultiPrModeToggle'
import type { NewWorkspaceComposerCardProps } from '../composer/new-workspace-composer-card-props'

/** Replaces the name section while multi-PR mode is on; the checklist comes from the modal. */
export function NewWorkspaceComposerMultiPrSection({
  multiPrMode = false,
  onMultiPrModeChange,
  multiPrList
}: Pick<
  NewWorkspaceComposerCardProps,
  'multiPrMode' | 'onMultiPrModeChange' | 'multiPrList'
>): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="min-w-0 space-y-1" data-contextual-tour-target="workspace-creation-name">
      <div className="flex items-center justify-between gap-2">
        <label className="min-w-0 truncate text-xs font-medium text-muted-foreground">
          {t('auto.components.NewWorkspaceComposerCard.multiPrLabel', 'Pull requests')}
        </label>
        <MultiPrModeToggle checked={multiPrMode} onCheckedChange={onMultiPrModeChange} />
      </div>
      {multiPrList}
    </div>
  )
}
