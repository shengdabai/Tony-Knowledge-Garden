export interface PageGeoInput {
  baseUrl?: string
  siteName: string
  slug?: string
  title: string
  description: string
  locale?: string
  tags?: string[]
  datePublished?: Date | string
  dateModified?: Date | string
  authorName?: string
  authorUrl?: string
  publisherName?: string
  publisherUrl?: string
}

const TECH_TOP_DIRS = new Set(["AI与技术", "计算机科学", "Projects"])
const TECH_TAG_KEYWORDS = new Set([
  "ai",
  "llm",
  "agent",
  "claude",
  "mcp",
  "typescript",
  "python",
  "programming",
  "engineering",
  "seo",
  "geo",
])

function normalizeBaseOrigin(baseUrl?: string): string {
  const cleaned = (baseUrl ?? "notes.zturnsgo.com")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/g, "")
  return `https://${cleaned || "notes.zturnsgo.com"}`
}

function decodeSafe(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

export function simplifySlugPath(rawSlug?: string): string {
  if (!rawSlug) {
    return ""
  }
  const trimmed = rawSlug.trim().replace(/^\/+|\/+$/g, "")
  if (!trimmed || trimmed === "index") {
    return ""
  }
  if (trimmed.endsWith("/index")) {
    return `${trimmed.slice(0, -"/index".length)}/`
  }
  return trimmed
}

export function buildCanonicalUrl(
  baseUrl: string | undefined,
  slug: string | undefined,
): string | null {
  if (!slug || slug === "404") {
    return null
  }
  const origin = normalizeBaseOrigin(baseUrl)
  const simplified = simplifySlugPath(slug)
  if (!simplified) {
    return `${origin}/`
  }
  const trailingSlash = simplified.endsWith("/") ? "/" : ""
  const encodedPath = simplified
    .replace(/\/+$/g, "")
    .split("/")
    .map((segment) => encodeURIComponent(decodeSafe(segment)))
    .join("/")
  return `${origin}/${encodedPath}${trailingSlash}`
}

export function detectSchemaArticleType(
  slug: string,
  tags: string[] = [],
): "TechArticle" | "Article" {
  const decodedSlug = decodeSafe(slug).replace(/^\/+|\/+$/g, "")
  const topDir = decodedSlug.split("/")[0] ?? ""
  if (TECH_TOP_DIRS.has(topDir)) {
    return "TechArticle"
  }
  for (const tag of tags) {
    const normalizedTag = tag.trim().toLowerCase()
    if (TECH_TAG_KEYWORDS.has(normalizedTag)) {
      return "TechArticle"
    }
  }
  return "Article"
}

function toIsoDate(value?: Date | string): string | undefined {
  if (!value) {
    return undefined
  }
  const parsed = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return undefined
  }
  return parsed.toISOString()
}

export function buildBreadcrumbList(
  baseUrl: string | undefined,
  siteName: string,
  slug: string,
  pageTitle: string,
): Record<string, unknown> {
  const origin = normalizeBaseOrigin(baseUrl)
  const items: Array<Record<string, unknown>> = [
    {
      "@type": "ListItem",
      position: 1,
      name: siteName,
      item: `${origin}/`,
    },
  ]

  const simplified = simplifySlugPath(slug)
  if (!simplified) {
    return {
      "@type": "BreadcrumbList",
      itemListElement: items,
    }
  }

  const isFolder = simplified.endsWith("/")
  const segments = simplified.replace(/\/+$/g, "").split("/").filter(Boolean)
  const acc: string[] = []

  for (let i = 0; i < segments.length; i += 1) {
    const rawSeg = decodeSafe(segments[i])
    acc.push(encodeURIComponent(rawSeg))
    const isLast = i === segments.length - 1
    const itemUrl =
      isLast && !isFolder ? `${origin}/${acc.join("/")}` : `${origin}/${acc.join("/")}/`
    const itemName = isLast ? pageTitle : rawSeg.replaceAll("-", " ")
    items.push({
      "@type": "ListItem",
      position: items.length + 1,
      name: itemName,
      item: itemUrl,
    })
  }

  return {
    "@type": "BreadcrumbList",
    itemListElement: items,
  }
}

export function buildPageJsonLd(input: PageGeoInput): Record<string, unknown> | null {
  if (!input.slug || input.slug === "404") {
    return null
  }
  const canonicalUrl = buildCanonicalUrl(input.baseUrl, input.slug)
  if (!canonicalUrl) {
    return null
  }

  const author = {
    "@type": "Person",
    name: input.authorName ?? "Tony Sheng",
    url: input.authorUrl ?? "https://zturnsgo.com",
  }
  const publisher = {
    "@type": "Organization",
    name: input.publisherName ?? "Z TURNS",
    url: input.publisherUrl ?? "https://zturnsgo.com",
  }
  const breadcrumb = buildBreadcrumbList(input.baseUrl, input.siteName, input.slug, input.title)

  // index.md embeds WebSite JSON-LD and about.md embeds Person JSON-LD; emit BreadcrumbList without duplicating Article.
  if (input.slug === "index" || input.slug === "about") {
    return {
      "@context": "https://schema.org",
      "@graph": [breadcrumb],
    }
  }

  const isFolder = input.slug.endsWith("/index")
  const inLanguage = input.locale ?? "zh-CN"
  const datePublished = toIsoDate(input.datePublished)
  const dateModified = toIsoDate(input.dateModified)

  const pageNode: Record<string, unknown> = isFolder
    ? {
        "@type": "CollectionPage",
        name: input.title,
        description: input.description,
        url: canonicalUrl,
        inLanguage,
        isPartOf: {
          "@type": "WebSite",
          name: input.siteName,
          url: `${normalizeBaseOrigin(input.baseUrl)}/`,
        },
        author,
        publisher,
      }
    : {
        "@type": detectSchemaArticleType(input.slug, input.tags),
        headline: input.title,
        description: input.description,
        url: canonicalUrl,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        inLanguage,
        author,
        publisher,
      }

  if (datePublished) {
    pageNode.datePublished = datePublished
  }
  if (dateModified) {
    pageNode.dateModified = dateModified
  }
  if (input.tags && input.tags.length > 0 && !isFolder) {
    pageNode.keywords = input.tags.join(", ")
  }

  return {
    "@context": "https://schema.org",
    "@graph": [pageNode, breadcrumb],
  }
}

export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029")
}
