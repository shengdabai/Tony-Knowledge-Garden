import { i18n } from "../i18n"
import { FullSlug, getFileExtension, joinSegments, pathToRoot } from "../util/path"
import { CSSResourceToStyleElement, JSResourceToScriptElement } from "../util/resources"
import { googleFontHref, googleFontSubsetHref } from "../util/theme"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { unescapeHTML } from "../util/escape"
import { CustomOgImagesEmitterName } from "../plugins/emitters/ogImage"
import { buildCanonicalUrl, buildPageJsonLd, safeJsonLdStringify } from "./headGeoModel"

export default (() => {
  const Head: QuartzComponent = ({
    cfg,
    fileData,
    externalResources,
    ctx,
  }: QuartzComponentProps) => {
    const titleSuffix = cfg.pageTitleSuffix ?? ""
    const rawPageTitle = fileData.frontmatter?.title ?? i18n(cfg.locale).propertyDefaults.title
    const title = rawPageTitle + titleSuffix
    const description =
      fileData.frontmatter?.socialDescription ??
      fileData.frontmatter?.description ??
      unescapeHTML(fileData.description?.trim() ?? i18n(cfg.locale).propertyDefaults.description)

    const { css, js, additionalHead } = externalResources

    const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
    const path = url.pathname as FullSlug
    const baseDir = fileData.slug === "404" ? path : pathToRoot(fileData.slug!)
    const iconPath = joinSegments(baseDir, "static/icon.png")

    const canonicalUrl = cfg.baseUrl ? buildCanonicalUrl(cfg.baseUrl, fileData.slug) : null
    // Url of current page
    const socialUrl =
      canonicalUrl ??
      (fileData.slug === "404" ? url.toString() : joinSegments(url.toString(), fileData.slug!))

    const isArticlePage =
      Boolean(fileData.slug) &&
      fileData.slug !== "index" &&
      fileData.slug !== "404" &&
      fileData.slug !== "about" &&
      !fileData.slug!.endsWith("/index")

    const jsonLdObject = cfg.baseUrl
      ? buildPageJsonLd({
          baseUrl: cfg.baseUrl,
          siteName: cfg.pageTitle,
          slug: fileData.slug,
          title: rawPageTitle,
          description,
          locale: (fileData.frontmatter?.lang as string | undefined) ?? cfg.locale,
          tags: (fileData.frontmatter?.tags as string[] | undefined) ?? [],
          datePublished: fileData.dates?.published ?? fileData.dates?.created,
          dateModified: fileData.dates?.modified,
        })
      : null
    const jsonLdHtml = jsonLdObject ? safeJsonLdStringify(jsonLdObject) : null

    const usesCustomOgImage = ctx.cfg.plugins.emitters.some(
      (e) => e.name === CustomOgImagesEmitterName,
    )
    const ogImageDefaultPath = `https://${cfg.baseUrl}/static/og-image.png`

    return (
      <head>
        <title>{title}</title>
        <meta charSet="utf-8" />
        {cfg.theme.cdnCaching && cfg.theme.fontOrigin === "googleFonts" && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" />
            <link rel="stylesheet" href={googleFontHref(cfg.theme)} />
            {cfg.theme.typography.title && (
              <link rel="stylesheet" href={googleFontSubsetHref(cfg.theme, cfg.pageTitle)} />
            )}
          </>
        )}
        <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossOrigin="anonymous" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

        <meta name="og:site_name" content={cfg.pageTitle}></meta>
        <meta property="og:title" content={title} />
        <meta property="og:type" content={isArticlePage ? "article" : "website"} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta property="og:description" content={description} />
        <meta property="og:image:alt" content={description} />

        {!usesCustomOgImage && (
          <>
            <meta property="og:image" content={ogImageDefaultPath} />
            <meta property="og:image:url" content={ogImageDefaultPath} />
            <meta name="twitter:image" content={ogImageDefaultPath} />
            <meta
              property="og:image:type"
              content={`image/${getFileExtension(ogImageDefaultPath) ?? "png"}`}
            />
          </>
        )}

        {cfg.baseUrl && (
          <>
            <meta property="twitter:domain" content={cfg.baseUrl}></meta>
            <meta property="og:url" content={socialUrl}></meta>
            <meta property="twitter:url" content={socialUrl}></meta>
          </>
        )}

        <link rel="icon" href={iconPath} />
        <meta name="description" content={description} />
        <meta name="generator" content="Quartz" />
        {jsonLdHtml && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: jsonLdHtml,
            }}
          />
        )}

        {css.map((resource) => CSSResourceToStyleElement(resource, true))}
        {js
          .filter((resource) => resource.loadTime === "beforeDOMReady")
          .map((res) => JSResourceToScriptElement(res, true))}
        {additionalHead.map((resource) => {
          if (typeof resource === "function") {
            return resource(fileData)
          } else {
            return resource
          }
        })}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.a7s=window.a7s||function(){(window.a7s.q=window.a7s.q||[]).push(arguments)};",
          }}
        />
        <script
          defer
          data-site="s_761sveqx"
          data-scroll-depth
          data-outbound-links
          src="https://a7s.ai/js/a7s.js"
        />
      </head>
    )
  }

  return Head
}) satisfies QuartzComponentConstructor
