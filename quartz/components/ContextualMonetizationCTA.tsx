import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { resolveContextualCta } from "./contextualCtaModel"
import style from "./styles/contextualMonetizationCTA.scss"

export default (() => {
  const ContextualMonetizationCTA: QuartzComponent = ({
    fileData,
    displayClass,
  }: QuartzComponentProps) => {
    const cta = resolveContextualCta(fileData.slug)
    if (!cta) {
      return null
    }

    const classes = [
      "zt-contextual-cta",
      cta.isCompact ? "zt-contextual-cta--compact" : "",
      displayClass ?? "",
    ]
      .filter(Boolean)
      .join(" ")

    return (
      <aside class={classes} data-cta-route={cta.routeKey} aria-label={cta.badge}>
        <div class="zt-contextual-cta__header">
          <span class="zt-contextual-cta__badge">{cta.badge}</span>
          <h2 class="zt-contextual-cta__title">{cta.title}</h2>
        </div>
        <p class="zt-contextual-cta__desc">{cta.description}</p>
        <div class="zt-contextual-cta__actions">
          <a
            class="zt-contextual-cta__btn zt-contextual-cta__btn--primary"
            href={cta.primaryCta.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {cta.primaryCta.label}
          </a>
          {cta.secondaryCta && (
            <a
              class="zt-contextual-cta__btn zt-contextual-cta__btn--secondary"
              href={cta.secondaryCta.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {cta.secondaryCta.label}
            </a>
          )}
        </div>
      </aside>
    )
  }

  ContextualMonetizationCTA.css = style
  return ContextualMonetizationCTA
}) satisfies QuartzComponentConstructor
