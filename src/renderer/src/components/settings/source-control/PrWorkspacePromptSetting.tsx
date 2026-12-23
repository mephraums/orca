import { useState } from 'react'
import type { GlobalSettings } from '../../../../../shared/settings/global-settings-types'
import {
  DEFAULT_PR_WORKSPACE_PROMPT_TEMPLATE,
  PR_WORKSPACE_PROMPT_TOKENS,
  renderPrWorkspacePromptTemplate,
  resolvePrWorkspacePromptTemplate
} from '../../../../../shared/pr-workspace-prompt'
import { Label } from '../../ui/label'
import { SearchableSetting } from '../section-layout/SearchableSetting'
import type { SettingsSearchEntry } from '../search/settings-search'
import { translateSearchKeyword } from '../search/settings-search-keywords'
import { translate } from '@/i18n/i18n'
import { useTranslate } from '@/i18n/use-translate'

type PrWorkspacePromptSettingProps = {
  settings: GlobalSettings
  updateSettings: (updates: Partial<GlobalSettings>) => void | Promise<void>
  forceVisible?: boolean
}

const PREVIEW_URL = 'https://github.com/acme/orca/pull/7835'
const PREVIEW_TITLE = 'Show setup-needed hosts in workspace run picker'

export function buildPrWorkspacePromptPreview(template: string): string {
  const trimmed = template.trim()
  if (!trimmed) {
    return PREVIEW_URL
  }
  return renderPrWorkspacePromptTemplate(trimmed, {
    prNumber: 7835,
    artifactUrl: PREVIEW_URL,
    prTitle: PREVIEW_TITLE
  })
}

export function getPrWorkspacePromptSearchEntry(): SettingsSearchEntry {
  return {
    title: translate(
      'auto.components.settings.PrWorkspacePromptSetting.title',
      'Pull request workspace prompt'
    ),
    description: translate(
      'auto.components.settings.PrWorkspacePromptSetting.description',
      'Prompt prefilled when a workspace is created from a pull request.'
    ),
    keywords: [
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
        'auto.components.settings.PrWorkspacePromptSetting.keywords.workspace',
        'workspace'
      ),
      ...translateSearchKeyword(
        'auto.components.settings.PrWorkspacePromptSetting.keywords.prefill',
        'prefill'
      )
    ]
  }
}

export function PrWorkspacePromptSetting({
  settings,
  updateSettings,
  forceVisible = false
}: PrWorkspacePromptSettingProps): React.JSX.Element {
  const t = useTranslate()
  const persisted = resolvePrWorkspacePromptTemplate({
    globalTemplate: settings.prWorkspacePromptTemplate
  })
  // Why: null means "not edited", so the field follows the persisted value without an effect.
  const [edit, setEdit] = useState<string | null>(null)
  const draft = edit ?? persisted

  const commit = (): void => {
    if (draft === persisted) {
      return
    }
    void updateSettings({ prWorkspacePromptTemplate: draft.trim() })
  }

  return (
    <SearchableSetting
      {...getPrWorkspacePromptSearchEntry()}
      forceVisible={forceVisible}
      className="space-y-3 py-2"
    >
      <div className="space-y-2">
        <Label htmlFor="pr-workspace-prompt-template">
          {t('auto.components.settings.PrWorkspacePromptSetting.label', 'Prompt template')}
        </Label>
        <textarea
          id="pr-workspace-prompt-template"
          rows={2}
          value={draft}
          onChange={(event) => setEdit(event.target.value)}
          onBlur={commit}
          spellCheck={false}
          placeholder={DEFAULT_PR_WORKSPACE_PROMPT_TEMPLATE}
          className="w-full resize-y rounded-md border border-border bg-background px-2 py-1.5 font-mono text-xs text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:ring-1 focus-visible:ring-ring"
        />
        <div className="flex flex-wrap gap-1.5">
          {PR_WORKSPACE_PROMPT_TOKENS.map((token) => (
            <button
              key={token.token}
              type="button"
              title={token.description}
              onClick={() =>
                setEdit(`${draft}${draft && !draft.endsWith(' ') ? ' ' : ''}${token.token}`)
              }
              className="rounded border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground hover:text-foreground"
            >
              {token.token}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground">
          {t('auto.components.settings.PrWorkspacePromptSetting.preview', 'Preview:')}{' '}
          <code className="rounded bg-muted px-1 py-0.5 font-mono">
            {buildPrWorkspacePromptPreview(draft)}
          </code>
        </p>
        <p className="text-[11px] text-muted-foreground">
          {t(
            'auto.components.settings.PrWorkspacePromptSetting.hint',
            'Leave blank to prefill just the pull request URL. Individual projects can override this in Repository settings.'
          )}
        </p>
      </div>
    </SearchableSetting>
  )
}
