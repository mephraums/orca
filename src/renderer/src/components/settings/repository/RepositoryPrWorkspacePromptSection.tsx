import { useState } from 'react'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import type { Repo } from '../../../../../shared/repository/repo-types'
import {
  PR_WORKSPACE_PROMPT_TOKENS,
  resolvePrWorkspacePromptTemplate
} from '../../../../../shared/pr-workspace-prompt'
import { Label } from '../../ui/label'
import { SearchableSetting } from '../section-layout/SearchableSetting'
import { buildPrWorkspacePromptPreview } from '../source-control/PrWorkspacePromptSetting'
import { useTranslate } from '@/i18n/use-translate'
import { searchKeywordTranslator } from '../search/settings-search-keywords'

type RepositoryPrWorkspacePromptSectionProps = {
  repo: Repo
  updateRepo: (repoId: string, updates: Pick<Repo, 'prWorkspacePromptTemplate'>) => void
  forceVisible: boolean
}

export function RepositoryPrWorkspacePromptSection({
  repo,
  updateRepo,
  forceVisible
}: RepositoryPrWorkspacePromptSectionProps): React.JSX.Element {
  const t = useTranslate()
  const translateSearchKeyword = searchKeywordTranslator(t)
  const persisted = repo.prWorkspacePromptTemplate ?? ''
  // Why: keyed by repo so switching projects drops the previous project's unsaved edit.
  const [edit, setEdit] = useState<{ repoId: string; text: string } | null>(null)
  const draft = edit?.repoId === repo.id ? edit.text : persisted
  const globalTemplate = useAppStoreKey(
    'settings',
    (settings) => settings?.prWorkspacePromptTemplate
  )

  const inheritedTemplate = resolvePrWorkspacePromptTemplate({
    globalTemplate
  })
  const effectiveTemplate = draft.trim() || inheritedTemplate

  const commit = (): void => {
    if (draft.trim() === persisted.trim()) {
      return
    }
    updateRepo(repo.id, { prWorkspacePromptTemplate: draft.trim() })
  }

  return (
    <SearchableSetting
      title={t(
        'auto.components.settings.RepositoryPrWorkspacePromptSection.title',
        'Pull Request Workspace Prompt'
      )}
      description={t(
        'auto.components.settings.RepositoryPrWorkspacePromptSection.description',
        'Project override for the prompt prefilled from a pull request.'
      )}
      keywords={[
        repo.displayName,
        ...translateSearchKeyword(
          'auto.components.settings.PrWorkspacePromptSetting.keywords.pullRequest',
          'pull request'
        ),
        ...translateSearchKeyword(
          'auto.components.settings.PrWorkspacePromptSetting.keywords.pr',
          'pr'
        ),
        ...translateSearchKeyword(
          'auto.components.settings.PrWorkspacePromptSetting.keywords.review',
          'review'
        ),
        ...translateSearchKeyword(
          'auto.components.settings.PrWorkspacePromptSetting.keywords.prompt',
          'prompt'
        ),
        ...translateSearchKeyword(
          'auto.components.settings.PrWorkspacePromptSetting.keywords.template',
          'template'
        ),
        ...translateSearchKeyword(
          'auto.components.settings.PrWorkspacePromptSetting.keywords.prefill',
          'prefill'
        )
      ]}
      className="space-y-3"
      forceVisible={forceVisible}
    >
      <Label className="text-sm font-semibold" htmlFor={`pr-workspace-prompt-${repo.id}`}>
        {t(
          'auto.components.settings.RepositoryPrWorkspacePromptSection.title',
          'Pull Request Workspace Prompt'
        )}
      </Label>
      <textarea
        id={`pr-workspace-prompt-${repo.id}`}
        rows={2}
        value={draft}
        onChange={(event) => setEdit({ repoId: repo.id, text: event.target.value })}
        onBlur={commit}
        spellCheck={false}
        placeholder={inheritedTemplate}
        className="w-full resize-y rounded-md border border-border bg-background px-2 py-1.5 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:ring-1 focus-visible:ring-ring"
      />
      <div className="flex flex-wrap gap-1.5">
        {PR_WORKSPACE_PROMPT_TOKENS.map((token) => (
          <button
            key={token.token}
            type="button"
            title={token.description}
            onClick={() =>
              setEdit({
                repoId: repo.id,
                text: `${draft}${draft && !draft.endsWith(' ') ? ' ' : ''}${token.token}`
              })
            }
            className="rounded border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground hover:text-foreground"
          >
            {token.token}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">
        {t('auto.components.settings.RepositoryPrWorkspacePromptSection.preview', 'Preview:')}{' '}
        <code className="rounded bg-muted px-1 py-0.5 font-mono">
          {buildPrWorkspacePromptPreview(effectiveTemplate)}
        </code>
      </p>
      <p className="text-[11px] text-muted-foreground">
        {draft.trim()
          ? t(
              'auto.components.settings.RepositoryPrWorkspacePromptSection.overridden',
              'Overriding the global template for this project.'
            )
          : t(
              'auto.components.settings.RepositoryPrWorkspacePromptSection.inherited',
              'Leave blank to inherit the global template from Settings.'
            )}
      </p>
    </SearchableSetting>
  )
}
