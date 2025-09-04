import { cn } from "@/lib/utils"
import { ComponentProps } from "react"
import Markdown from "react-markdown"

export function MarkdownRenderer({
  className,
  ...props
}: { className?: string } & ComponentProps<typeof Markdown>) {
  return (
    <div
      className={cn(
        // Base prose + compact, readable scale
        "prose prose-neutral dark:prose-invert max-w-none font-sans",
        // Wrap long code lines and tokens; keep tables/blocks inside pane
        // - pre/code wrapping
        "[&_pre]:whitespace-pre-wrap [&_pre]:break-words [&_pre]:overflow-x-auto",
        "[&_code]:whitespace-pre-wrap [&_code]:break-words",
        // - prevent wide tables from busting layout
        "[&_table]:block [&_table]:overflow-x-auto [&_table]:max-w-full",
        // - align table cells nicely
        "[&_td]:align-top",
        className
      )}
    >
      <Markdown {...props} />
    </div>
  )
}
