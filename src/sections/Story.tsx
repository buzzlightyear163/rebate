import { Icon } from '../components/Icon'
import { CodeLine, Lines } from '../components/Rich'
import { SmartLink } from '../components/SmartLink'
import type { ChapterVisual, StoryConfig } from '../config/types'

function Visual({ v }: { v: ChapterVisual }) {
  if (v.kind === 'evidence')
    return (
      <div className="inline-evidence">
        <span>{v.file}</span>
        <code>
          {v.code.split(/(\*[^*]+\*)/g).filter(Boolean).map((p, i) => (p.startsWith('*') ? <em key={i}>{p.slice(1, -1)}</em> : <CodeLine key={i} line={p} />))}
        </code>
        <small>{v.caption}</small>
      </div>
    )
  if (v.kind === 'repair')
    return (
      <div className="repair-strip">
        <span>{v.from}</span>
        <Icon name="arrow" />
        <strong>{v.to}</strong>
      </div>
    )
  return (
    <div className="revision-tabs">
      <span>{v.tabs[0]}</span>
      <span>{v.tabs[1]}</span>
    </div>
  )
}

export function Story({ story }: { story: StoryConfig }) {
  return (
    <section className="review-story wrap" id="review-story">
      <div className="story-sticky">
        <p className="section-note">{story.note}</p>
        <h2>
          <Lines lines={story.title} />
        </h2>
        <div className="story-visual motion" aria-hidden="true">
          <div className="story-orbits">
            <i></i>
            <i></i>
            <i></i>
          </div>
          <div className="story-pointer"></div>
          <div className="story-center">
            <span className="story-word">{story.chapters[0]?.word}</span>
            <svg viewBox="0 0 24 24">
              <path d="M4 12h16m-6-6 6 6-6 6" />
            </svg>
          </div>
          <div className="story-axis"></div>
        </div>
        <p className="story-footnote">{story.footnote}</p>
      </div>
      <div className="story-chapters">
        {story.chapters.map((c) => (
          <article data-chapter={c.word} key={c.word}>
            <span className="chapter-symbol">
              <Icon name={c.icon} />
            </span>
            <h3>
              <Lines lines={c.title} />
            </h3>
            <p>{c.body}</p>
            <Visual v={c.visual} />
            {c.link && (
              <SmartLink to={c.link.to} className="quiet">
                {c.link.label}
              </SmartLink>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
