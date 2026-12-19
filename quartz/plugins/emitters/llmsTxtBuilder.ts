export interface LlmsEntry {
  slug: string
  title: string
  description?: string
  tags?: string[]
  date?: Date | string
}

export interface LlmsBuildOptions {
  baseUrl?: string
  siteTitle?: string
  brandUrl?: string
  maxEntriesPerSection?: number
}

export const DEFAULT_ROBOTS_TXT = `# robots.txt for https://notes.zturnsgo.com/
# Explicitly allow major search engines and AI citation/search crawlers.

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Googlebot
Allow: /

User-agent: *
Allow: /

Sitemap: https://notes.zturnsgo.com/sitemap.xml
LLMs: https://notes.zturnsgo.com/llms.txt
`

const SECTION_ORDER = [
  "数学",
  "学科",
  "AI与技术",
  "计算机科学",
  "中文教学",
  "投资商业",
  "人物思想",
  "Projects",
]

const SECTION_DESCRIPTIONS: Record<string, string> = {
  数学: "高中数学与数学学习方法笔记",
  学科: "高考与大学数学、计算机学科系统整理",
  AI与技术: "LLM、Agent、Claude Code、MCP 与工程实践",
  计算机科学: "斯坦福 CS 与机器学习核心课程笔记",
  中文教学: "6,000+ 小时一线对外汉语教学沉淀与金句",
  投资商业: "独立开发、一人企业与产品商业化思考",
  人物思想: "科技与商业思想者访谈与方法论摘录",
  Projects: "开源项目与产品说明",
}

function normalizeOrigin(baseUrl?: string): string {
  const cleaned = (baseUrl ?? "notes.zturnsgo.com")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/g, "")
  return `https://${cleaned || "notes.zturnsgo.com"}`
}

function decodeSafe(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function buildEntryUrl(origin: string, rawSlug: string): string {
  const trimmed = rawSlug.trim().replace(/^\/+|\/+$/g, "")
  if (!trimmed || trimmed === "index") {
    return `${origin}/`
  }
  const isFolder = trimmed.endsWith("/index")
  const base = isFolder ? trimmed.slice(0, -"/index".length) : trimmed
  const encoded = base
    .split("/")
    .map((seg) => encodeURIComponent(decodeSafe(seg)))
    .join("/")
  return isFolder ? `${origin}/${encoded}/` : `${origin}/${encoded}`
}

function sanitizeMdText(value: string): string {
  return value
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .replaceAll("[", "(")
    .replaceAll("]", ")")
    .trim()
}

function toTimestamp(value?: Date | string): number {
  if (!value) {
    return 0
  }
  const date = value instanceof Date ? value : new Date(value)
  const time = date.getTime()
  return Number.isNaN(time) ? 0 : time
}

function resolveSectionName(slug: string): string {
  const decoded = decodeSafe(slug)
    .trim()
    .replace(/^\/+|\/+$/g, "")
  if (!decoded || decoded === "index" || !decoded.includes("/")) {
    return "核心入口"
  }
  return decoded.split("/")[0]
}

export function buildLlmsTxt(entries: LlmsEntry[], options: LlmsBuildOptions = {}): string {
  const origin = normalizeOrigin(options.baseUrl)
  const siteTitle = options.siteTitle?.trim() || "Tony's Knowledge Garden"
  const brandUrl = options.brandUrl?.trim() || "https://zturnsgo.com"
  const maxPerSection = options.maxEntriesPerSection ?? Number.POSITIVE_INFINITY

  const filtered = entries.filter((entry) => {
    const slug = entry.slug?.trim()
    return Boolean(slug) && slug !== "404"
  })

  const grouped = new Map<string, LlmsEntry[]>()
  for (const entry of filtered) {
    const section = resolveSectionName(entry.slug)
    const list = grouped.get(section) ?? []
    list.push(entry)
    grouped.set(section, list)
  }

  const orderedSections = Array.from(grouped.keys()).sort((a, b) => {
    if (a === "核心入口") return -1
    if (b === "核心入口") return 1
    const idxA = SECTION_ORDER.indexOf(a)
    const idxB = SECTION_ORDER.indexOf(b)
    if (idxA !== -1 && idxB !== -1) return idxA - idxB
    if (idxA !== -1) return -1
    if (idxB !== -1) return 1
    return a.localeCompare(b, "zh-CN")
  })

  const lines: string[] = [
    `# ${siteTitle}`,
    "",
    `> Public Chinese & English knowledge garden maintained by Tony Sheng (Z TURNS, ${brandUrl}). Aggregated directory index covering ${filtered.length} published notes across math, AI engineering, computer science, Chinese teaching, and indie business.`,
    "",
    "## Brand & Official Products",
    "",
    `- [Z TURNS Official Platform](${brandUrl}): Chinese language learning platform, tools, and consulting by Tony Sheng.`,
    `- [Z TURNS Chinese Decoder](${brandUrl}/decoder/): Context-aware Chinese expression decoder from 6,000+ teaching hours.`,
    "- [Chinese Lesson Recap](https://recap.zturnsgo.com): Chrome extension for structured Mandarin lesson recaps ($9/mo).",
    "- [PainPin](https://painpin.zturnsgo.com): User pain-point discovery and validation tool for indie builders.",
    `- [Sitemap XML](${origin}/sitemap.xml): Complete machine-readable URL sitemap.`,
    "",
    "## Directory Summary",
    "",
  ]

  for (const section of orderedSections) {
    const items = grouped.get(section) ?? []
    const desc = SECTION_DESCRIPTIONS[section]
    lines.push(`- **${section}** (${items.length} 篇)${desc ? `：${desc}` : ""}`)
  }

  for (const section of orderedSections) {
    const items = [...(grouped.get(section) ?? [])].sort((a, b) => {
      const diff = toTimestamp(b.date) - toTimestamp(a.date)
      if (diff !== 0) return diff
      return (a.title || a.slug).localeCompare(b.title || b.slug, "zh-CN")
    })
    const displayed = items.slice(0, maxPerSection)
    lines.push("", `## ${section} (${items.length})`, "")
    for (const item of displayed) {
      const title = sanitizeMdText(item.title || item.slug)
      const url = buildEntryUrl(origin, item.slug)
      const desc = item.description ? sanitizeMdText(item.description).slice(0, 140) : ""
      lines.push(desc ? `- [${title}](${url}): ${desc}` : `- [${title}](${url})`)
    }
    if (displayed.length < items.length) {
      lines.push(
        `- ... 另有 ${items.length - displayed.length} 篇见完整目录或 [sitemap.xml](${origin}/sitemap.xml)`,
      )
    }
  }

  lines.push(
    "",
    "---",
    `Attribution: Tony Sheng · Z TURNS (${brandUrl}) · Source: ${origin}/llms.txt`,
    "",
  )

  return lines.join("\n")
}
