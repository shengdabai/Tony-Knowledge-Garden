import fs from "fs"
import { h } from "preact"
import { QuartzEmitterPlugin } from "../types"
import { FullSlug, QUARTZ, joinSegments } from "../../util/path"
import { getDate } from "../../components/Date"
import { write } from "./helpers"
import { DEFAULT_ROBOTS_TXT, LlmsEntry, buildLlmsTxt } from "./llmsTxtBuilder"

export interface LlmsTxtOptions {
  brandUrl?: string
  maxEntriesPerSection?: number
  emitRootRobotsTxt?: boolean
}

const defaultOptions: LlmsTxtOptions = {
  brandUrl: "https://zturnsgo.com",
  emitRootRobotsTxt: true,
}

async function readRobotsSource(): Promise<string> {
  const staticRobotsPath = joinSegments(QUARTZ, "static", "robots.txt")
  try {
    const content = await fs.promises.readFile(staticRobotsPath, "utf-8")
    if (content.trim().length > 0) {
      return content
    }
  } catch {
    // Fallback to canonical built-in robots.txt when static copy is absent.
  }
  return DEFAULT_ROBOTS_TXT
}

export const LlmsTxt: QuartzEmitterPlugin<Partial<LlmsTxtOptions>> = (userOpts) => {
  const opts: LlmsTxtOptions = { ...defaultOptions, ...userOpts }
  return {
    name: "LlmsTxt",
    async *emit(ctx, content) {
      const cfg = ctx.cfg.configuration
      const entries: LlmsEntry[] = []

      for (const [, file] of content) {
        const slug = file.data.slug
        if (!slug || slug === "404") {
          continue
        }
        const date = getDate(cfg, file.data)
        entries.push({
          slug,
          title: file.data.frontmatter?.title ?? slug,
          description: file.data.frontmatter?.description ?? file.data.description,
          tags: (file.data.frontmatter?.tags as string[] | undefined) ?? [],
          date,
        })
      }

      const llmsContent = buildLlmsTxt(entries, {
        baseUrl: cfg.baseUrl,
        siteTitle: cfg.pageTitle,
        brandUrl: opts.brandUrl,
        maxEntriesPerSection: opts.maxEntriesPerSection,
      })

      yield write({
        ctx,
        content: llmsContent,
        slug: "llms" as FullSlug,
        ext: ".txt",
      })

      if (opts.emitRootRobotsTxt !== false) {
        const robotsContent = await readRobotsSource()
        yield write({
          ctx,
          content: robotsContent,
          slug: "robots" as FullSlug,
          ext: ".txt",
        })
      }
    },
    externalResources: (ctx) => {
      const baseUrl = ctx.cfg.configuration.baseUrl
      if (!baseUrl) {
        return {}
      }
      return {
        additionalHead: [
          h("link", {
            rel: "alternate",
            type: "text/plain",
            title: "LLMs Directory Index",
            href: `https://${baseUrl}/llms.txt`,
          }),
        ],
      }
    },
  }
}
