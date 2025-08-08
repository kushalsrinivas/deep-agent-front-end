"use client";

import { memo } from "react";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer = memo(
  ({ content, className = "" }: MarkdownRendererProps) => {
    // Simple markdown parsing with fenced code block support.
    // For production-grade parsing, prefer react-markdown + plugins.
    const escapeHtml = (s: string) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const parseMarkdown = (rawText: string) => {
      let text = rawText ?? "";

      // Support a common mistake where a single backtick is used to wrap a multi-line block with a language label
      // e.g. `json\n{ ... }`
      const singleFenceBlock = /^`\s*(\w+)\s*\n([\s\S]*?)\s*`$/;
      if (singleFenceBlock.test(text.trim())) {
        text = text.trim().replace(singleFenceBlock, "```$1\n$2\n```");
      }

      // Also fix occurrences inside mixed content (not the entire message)
      const singleFenceGlobal = /(^|\n)`\s*(\w+)\s*\n([\s\S]*?)\n`(?=\n|$)/g;
      text = text.replace(
        singleFenceGlobal,
        (_m: string, prefix: string, lang: string, code: string) => {
          return prefix + "```" + lang + "\n" + code + "\n" + "```";
        },
      );

      // Extract fenced code blocks first to avoid being mangled by inline rules
      const codeBlocks: Array<{ placeholder: string; html: string }> = [];
      const fencedCodeRegex = /```(\w+)?\n([\s\S]*?)```/g;
      let idx = 0;
      text = text.replace(fencedCodeRegex, (_match, lang, code) => {
        const language = typeof lang === "string" ? lang.toLowerCase() : "";
        const escaped = escapeHtml(String(code ?? "").replace(/\n$/, ""));
        const languageClass = language ? ` language-${language}` : "";
        const html = `
<pre class="overflow-auto rounded bg-black/40 p-3 text-white/90"><code class="font-mono text-sm whitespace-pre${languageClass}">${escaped}</code></pre>`;
        const placeholder = `@@__CODE_BLOCK_${idx++}__@@`;
        codeBlocks.push({ placeholder, html });
        return placeholder;
      });

      // Escape any remaining raw HTML to reduce XSS surface (we'll re-introduce our own tags below)
      text = escapeHtml(text);

      // Headings
      text = text
        .replace(
          /^##\s+(.*)$/gim,
          '<h2 class="text-lg font-semibold mb-2 text-gray-100">$1</h2>',
        )
        .replace(
          /^#\s+(.*)$/gim,
          '<h1 class="text-xl font-bold mb-3 text-gray-100">$1</h1>',
        );

      // Bold and italics
      text = text
        .replace(
          /\*\*(.*?)\*\*/g,
          '<strong class="font-semibold text-gray-100">$1</strong>',
        )
        .replace(/\*(.*?)\*/g, '<em class="italic text-gray-300">$1</em>');

      // Inline code (after escaping). Do not cross paragraphs.
      text = text.replace(/`([^`]+?)`/g, (_m, inner) => {
        return `<code class="bg-gray-800 px-1 py-0.5 rounded text-sm font-mono text-gray-200 whitespace-pre">${inner}</code>`;
      });

      // Paragraphs and line breaks
      text = text
        .replace(/\r\n/g, "\n")
        .replace(/\n\n+/g, '</p><p class="mb-2 text-gray-300">')
        .replace(/\n/g, "<br>");

      // Inject code blocks and break paragraphs around them so they render as block elements
      let html = `<p class="mb-2 text-gray-300">${text}</p>`;
      for (const { placeholder, html: codeHtml } of codeBlocks) {
        html = html.replaceAll(
          placeholder,
          `</p>${codeHtml}<p class="mb-2 text-gray-300">`,
        );
      }

      return html;
    };

    return (
      <div
        className={`prose prose-invert max-w-none ${className}`}
        dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
      />
    );
  },
);

MarkdownRenderer.displayName = "MarkdownRenderer";
