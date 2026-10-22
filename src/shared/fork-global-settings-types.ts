import type { BackgroundGitFetchSettings } from './background-git-fetch-schedule'

/** Personal-fork settings, kept out of GlobalSettings' body so upstream merges stay conflict-free. */
export type ForkGlobalSettings = {
  /** Hide draft PRs in the Tasks GitHub PR list (toolbar toggle). Client-side so it survives preset/query changes. */
  hideDraftPRsInTaskList?: boolean
  /** Prompt prefilled when a workspace launches from a PR/MR. Undefined uses the
   *  built-in `/review {{pr_number}}`; blank restores the bare-URL prefill. */
  prWorkspacePromptTemplate?: string
  /** Periodic `git fetch` that keeps sidebar ahead/behind counts truthful.
   *  Undefined uses the default (enabled, every 5 minutes). */
  backgroundGitFetch?: BackgroundGitFetchSettings
}
