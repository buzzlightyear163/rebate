import type { ReactNode } from 'react'
import type { IconName } from '../components/Icon'

/**
 * Link target rules: "/path" → router link, "#id" → in-page anchor, "http…" → new tab.
 * Text fields marked "rich" accept `code`, **bold** and [label](/path) or [label](https://…).
 */
export interface LinkSpec {
  label: string
  to: string
  icon?: IconName
}

export interface HeroConfig {
  note: string
  /** One string per line (2 lines, ≤ 12 characters each keeps the reference rhythm). */
  title: string[]
  /** First line is the lead, the rest follows on a new line. */
  intro: string[]
  primary: LinkSpec
  secondary?: LinkSpec
  /** Show the token strip under the hero (needs brand.token.address). */
  showToken: boolean
}

export interface StageConfig {
  ariaLabel: string
  source: {
    caption: string
    icon: IconName
    file: string
    /** Code lines; wrap keywords in **double stars** to bold them. */
    lines: string[]
    ghost: string
  }
  evidence: {
    caption: string
    icon: IconName
    pin: string
    title: string[]
    body: string[]
    action?: LinkSpec
  }
  legend: [string, string, string]
  /** Optional return loop: dots leave the source, pass the lens, reach the evidence and travel back under the stage. */
  returnLoop?: { label: string }
  /** SVG path (420×420 viewBox, centred on 210,210, ~64px wide) drawn in the lens. */
  lensMark: string
}

export type ChapterVisual =
  | { kind: 'evidence'; file: string; code: string; caption: string }
  | { kind: 'repair'; from: string; to: string }
  | { kind: 'tabs'; tabs: [string, string] }

export interface StoryConfig {
  note: string
  title: string[]
  footnote: string
  /** Exactly three chapters (the dial turns 270° across them). `word` is shown in the dial. */
  chapters: { word: string; icon: IconName; title: string[]; body: string; visual: ChapterVisual; link?: LinkSpec }[]
}

export interface SpecimenConfig {
  note: string
  title: string[]
  body: string
  toggle: [string, string]
  file: string
  badge: string
  before: { code: string; note: string; to?: string }
  after: { code: string; note: string; to?: string }
  ctaLabel: string
}

export interface ScopeConfig {
  note: string
  title: string[]
  body: string
  cta?: LinkSpec
  /** Three short notes. */
  notes: { title: string; body: string }[]
}

export interface ClosingConfig {
  title: string[]
  cta: LinkSpec
}

export type HomeSection = 'hero' | 'story' | 'specimen' | 'scope' | 'closing'

export interface NavConfig {
  primary: LinkSpec[]
  groups: { label: string; links: LinkSpec[] }[]
  /** Header button: Phantom wallet button, a link button, or nothing. */
  cta: { kind: 'wallet' } | { kind: 'link'; link: LinkSpec } | { kind: 'none' }
}

export interface FooterConfig {
  purpose: string
  cta?: LinkSpec
  columns: { title: string; links: LinkSpec[] }[]
  assurance?: { icon: IconName; text: string }
  bottom: string
  /** Giant wordmark (brand name) on the home page. */
  wordmark: boolean
}

// ── Interior page types ──────────────────────────────────────────────────────

interface PageBase {
  path: string
  /** Tab title: "Name | title". */
  title: string
}

export interface StepsPage extends PageBase {
  type: 'steps'
  heading: { label: string; title: string; lede: string }
  steps: { label: string; title: string; body: string }[]
  bottom?: { title: string; body: string; cta?: LinkSpec }
}

export type DocBlock = string | { code: string } | { dl: [string, string][] } | { link: LinkSpec }

export interface DocsPage extends PageBase {
  type: 'docs'
  heading: { title: string; lede: string }
  sections: { id: string; nav: string; title: string; body: DocBlock[] }[]
}

export interface PathPage extends PageBase {
  type: 'path'
  heading: { label: string; title: string; lede: string }
  cards: { label: string; title: string; body: string }[]
  panel?: { title: string; paragraphs: string[]; cta?: LinkSpec }
}

export interface CardsPage extends PageBase {
  type: 'cards'
  heading: { title: string; lede: string }
  aside: { kicker: string; title: string[]; body: string; cta?: LinkSpec }
  cards: { id: string; pill: string; tone?: 'high' | 'medium' | 'review' | ''; code?: string; title: string; body: string; subtitle?: string; subbody?: string; limit?: string }[]
}

export interface ExamplesPage extends PageBase {
  type: 'examples'
  heading: { label: string; title: string; lede: string }
  items: { label: string; title: string; note: string; file: string; before: string; after: string; beforeTo?: string; afterTo?: string }[]
  /** Code head captions, e.g. "Before / inspect the pattern". */
  beforeLabel: string
  afterLabel: string
  /** Button labels (shown when beforeTo/afterTo are set). */
  beforeButton: string
  afterButton: string
  footnote: string
}

export interface StatusReading {
  name: string
  /** Return label/value rows; throw to show "Reading unavailable". */
  read: () => Promise<[string, string][]>
}

export interface StatusPage extends PageBase {
  type: 'status'
  heading: { label: string; title: string; lede: string }
  readings: StatusReading[]
  note?: { label: string; title: string; body: string; link?: LinkSpec }
}

/** A page with fully custom React content (still inside the site layout). */
export interface CustomPage extends PageBase {
  type: 'custom'
  element: ReactNode
}

export type PageConfig = StepsPage | DocsPage | PathPage | CardsPage | ExamplesPage | StatusPage | CustomPage

export interface SiteConfig {
  nav: NavConfig
  home: {
    sections: HomeSection[]
    hero: HeroConfig
    stage?: StageConfig
    story?: StoryConfig
    specimen?: SpecimenConfig
    scope?: ScopeConfig
    closing?: ClosingConfig
  }
  pages: PageConfig[]
  footer: FooterConfig
  notFound: { message: string; cta: LinkSpec }
}
