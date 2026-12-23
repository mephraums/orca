import React from 'react'
import { describe, expect, it } from 'vitest'
import type { CardTemplateNode } from '../../../../../../shared/workspace-cards/card-template-schema'
import { compileCardTemplate, type CardElementRegistry } from './card-template-compiler'
import { DEFAULT_WORKSPACE_CARD_TEMPLATE } from './default-workspace-card'

type Drawn = { el: string; props: Readonly<Record<string, unknown>>; ancestors: Drawn[] }
type DrawnElementProps = {
  el: string
  drawnProps: Readonly<Record<string, unknown>>
  children?: React.ReactNode
}

function recordingRegistry(): CardElementRegistry<null> {
  const props = new Map<string, Set<string>>()
  const visit = (node: CardTemplateNode): void => {
    const names = props.get(node.el) ?? new Set<string>()
    Object.keys(node.props ?? {}).forEach((name) => names.add(name))
    props.set(node.el, names)
    node.children?.forEach(visit)
  }
  Object.values(DEFAULT_WORKSPACE_CARD_TEMPLATE.defs ?? {}).forEach(visit)
  visit(DEFAULT_WORKSPACE_CARD_TEMPLATE.root)
  return Object.fromEntries(
    [...props].map(([el, names]) => [
      el,
      {
        kind: 'inline' as const,
        props: [...names],
        render: (resolved: Readonly<Record<string, unknown>>, children: React.ReactNode[]) =>
          React.createElement('drawn-element', { el, drawnProps: resolved }, ...children)
      }
    ])
  )
}

function flatten(node: unknown, ancestors: Drawn[] = []): Drawn[] {
  if (!React.isValidElement<DrawnElementProps>(node) || node.type !== 'drawn-element') {
    return []
  }
  const drawn: Drawn = { el: node.props.el, props: node.props.drawnProps, ancestors }
  return [
    drawn,
    ...React.Children.toArray(node.props.children).flatMap((child) =>
      flatten(child, [...ancestors, drawn])
    )
  ]
}

const compiled = compileCardTemplate(DEFAULT_WORKSPACE_CARD_TEMPLATE, recordingRegistry())
const isMetaRow = (node: Drawn): boolean => node.props.marker === 'meta-row'

function drawCard(options: {
  style: 'classic' | 'compact' | 'new' | 'v2'
  detailsRow: boolean
  sync: { ahead: number; behind: number } | null
}): Drawn[] {
  const facts = {
    // Why: a branch equal to the name keeps the compact meta row empty apart from the badge.
    ws: { title: 'feature', name: 'feature', branch: 'feature', identity: null, kind: 'git' },
    git: { sync: options.sync },
    options: { style: options.style, show: { status: true }, detailsRow: options.detailsRow },
    links: { count: 0 },
    ports: { count: 0 },
    place: {},
    host: { kind: 'local' }
  }
  return flatten(compiled.render(facts, null).content)
}

describe('default workspace card sync badge', () => {
  // Regression: the meta row's presence check ignored the sync badge, so in styles where
  // nothing else fills the row the ahead/behind counts never showed.
  it('mounts the meta row for the sync badge alone in every card style', () => {
    for (const style of ['classic', 'compact', 'new', 'v2'] as const) {
      for (const detailsRow of [true, false]) {
        const where = `${style}, details row ${detailsRow}`
        const badge = drawCard({ style, detailsRow, sync: { ahead: 2, behind: 3 } }).find(
          (node) => node.el === 'SyncBadge'
        )
        expect(badge, where).toBeDefined()
        expect(badge?.ancestors.some(isMetaRow), where).toBe(true)
      }
    }
  })

  it('draws no badge and no extra meta row when the branch is in sync', () => {
    const drawn = drawCard({ style: 'new', detailsRow: true, sync: null })
    expect(drawn.some((node) => node.el === 'SyncBadge')).toBe(false)
    expect(drawn.some(isMetaRow)).toBe(false)
  })
})
