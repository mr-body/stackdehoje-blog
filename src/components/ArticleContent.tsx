import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { marked } from "marked";
import {
  CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton,
  CodeBlockHeader, CodeBlockLine, CodeBlockTitle,
} from "@/components/ui/code-block";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";

type ArticleContentProps = { content: string };
type MarkdownCodeBlockProps = { code: string; language: string };

function MarkdownCodeBlock({ code, language }: MarkdownCodeBlockProps) {
  const lines = useHighlightedCode(code, language.toLowerCase());
  return (
    <CodeBlock className="my-8">
      <CodeBlockHeader>
        <CodeBlockTitle>{language}</CodeBlockTitle>
        <CodeBlockActions><CodeBlockCopyButton value={code} /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>
        {lines.map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)}
      </CodeBlockContent>
    </CodeBlock>
  );
}

export default function ArticleContent({ content }: ArticleContentProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const html = React.useMemo(() => marked.parse(content ?? "", {
    gfm: true, breaks: false, async: false,
  }) as string, [content]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const roots: Root[] = [];

    container.querySelectorAll("pre").forEach((pre) => {
      const codeElement = pre.querySelector("code");
      const code = codeElement?.textContent ?? pre.textContent ?? "";
      const languageClass = codeElement?.className.match(/(?:^|\s)language-([\w+#.-]+)/)?.[1];
      const language = languageClass?.toUpperCase() ||
        codeElement?.getAttribute("data-language")?.toUpperCase() || "TEXT";
      const mount = document.createElement("div");
      mount.className = "article-code-block";
      pre.replaceWith(mount);
      const root = createRoot(mount);
      roots.push(root);
      root.render(<MarkdownCodeBlock code={code} language={language} />);
    });

    return () => roots.forEach((root) => root.unmount());
  }, [html]);

  return <div ref={containerRef} className="article-rich-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
