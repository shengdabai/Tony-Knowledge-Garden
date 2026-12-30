export type CtaRouteKey =
  "math-offline-pack" | "chinese-teaching" | "ai-business-geo" | "brand-attribution"

export interface CtaAction {
  label: string
  href: string
}

export interface ContextualCtaSpec {
  routeKey: CtaRouteKey
  badge: string
  title: string
  description: string
  primaryCta: CtaAction
  secondaryCta?: CtaAction
  isCompact?: boolean
}

const MATH_PREFIXES = ["学科", "数学"]
const CHINESE_TEACHING_PREFIXES = ["中文教学"]
const TECH_BUSINESS_PREFIXES = ["AI与技术", "投资商业", "计算机科学"]

export function normalizeSlug(rawSlug?: string): string {
  if (!rawSlug) {
    return ""
  }
  const trimmed = rawSlug.trim().replace(/^\/+|\/+$/g, "")
  if (!trimmed) {
    return ""
  }
  try {
    return decodeURI(trimmed)
  } catch {
    return trimmed
  }
}

function getTopSegment(normalizedSlug: string): string {
  if (!normalizedSlug) {
    return ""
  }
  const idx = normalizedSlug.indexOf("/")
  return idx === -1 ? normalizedSlug : normalizedSlug.slice(0, idx)
}

export function resolveContextualCta(rawSlug?: string): ContextualCtaSpec | null {
  const slug = normalizeSlug(rawSlug)
  if (slug === "404") {
    return null
  }

  const topSegment = getTopSegment(slug)

  if (MATH_PREFIXES.includes(topSegment)) {
    return {
      routeKey: "math-offline-pack",
      badge: "高考数学 · 离线速查",
      title: "2026 高考数学高频易错急救离线包",
      description:
        "按高频失分题型与易错陷阱整理的单文件离线速查包。先看 2 页免费样张确认是否对症，再按需获取 ¥19.9 离线完整版（免注册、断网可用）。",
      primaryCta: {
        label: "免费试看 2 页样张",
        href: "https://zturnsgo.com/pricing?pack=gaokao-math-error-shield-2026&edition=preview&utm_source=notes&utm_medium=cta&utm_campaign=math-offline-pack",
      },
      secondaryCta: {
        label: "了解 ¥19.9 离线完整版",
        href: "https://zturnsgo.com/pricing?pack=gaokao-math-error-shield-2026&edition=full&utm_source=notes&utm_medium=cta&utm_campaign=math-offline-pack",
      },
    }
  }

  if (CHINESE_TEACHING_PREFIXES.includes(topSegment)) {
    return {
      routeKey: "chinese-teaching",
      badge: "中文教学 · 实战工具",
      title: "中文语境解码与课后复习卡片工具",
      description:
        "来自 6,000+ 小时一对一中文教学沉淀：使用 Z TURNS Decoder 拆解真实表达，或搭配已上架 Chrome 商店的 Chinese Lesson Recap（$9/月）自动生成课后复习卡。",
      primaryCta: {
        label: "打开 Z TURNS Decoder",
        href: "https://zturnsgo.com/decoder/?utm_source=notes&utm_medium=cta&utm_campaign=chinese-teaching",
      },
      secondaryCta: {
        label: "查看 Chinese Lesson Recap（$9/月）",
        href: "https://recap.zturnsgo.com/?utm_source=notes&utm_medium=cta&utm_campaign=chinese-teaching",
      },
    }
  }

  if (TECH_BUSINESS_PREFIXES.includes(topSegment)) {
    return {
      routeKey: "ai-business-geo",
      badge: "独立开发 · 获客与转化",
      title: "PainPin 痛点挖掘与独立站结账 / GEO 诊断",
      description:
        "面向独立开发者与出海站长：用 PainPin 从真实讨论中提炼高付费意愿痛点，或查看独立站结账漏单排查与 AI 搜索（GEO）结构化诊断服务。",
      primaryCta: {
        label: "访问 PainPin",
        href: "https://painpin.zturnsgo.com/?utm_source=notes&utm_medium=cta&utm_campaign=ai-business",
      },
      secondaryCta: {
        label: "查看结账 / GEO 诊断服务",
        href: "https://zturnsgo.com/services.html?utm_source=notes&utm_medium=cta&utm_campaign=ai-business",
      },
    }
  }

  return {
    routeKey: "brand-attribution",
    badge: "Z TURNS",
    title: "Tony 的公开知识花园",
    description:
      "本文收录于 Tony Sheng（Z TURNS）的公开数字花园，持续记录中文教学、学习科学与 AI 工具实践。",
    primaryCta: {
      label: "访问 zturnsgo.com",
      href: "https://zturnsgo.com/?utm_source=notes&utm_medium=attribution&utm_campaign=garden-default",
    },
    isCompact: true,
  }
}
