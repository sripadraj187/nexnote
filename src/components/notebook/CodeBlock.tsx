"use client";

import { CodeBlock as CodeBlockType } from "@/types/notebook";
import { useState } from "react";
import { Check, Copy, Code } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

interface CodeBlockProps {
  block: CodeBlockType;
}

export function CodeBlock({ block }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(block.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error("Copy failed");
    }
  };

  return (
    <div className="my-4 rounded-lg overflow-hidden border border-slate-700 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#1e1e2e] border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Code className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wide">
            {block.language}
          </span>
          {block.title && (
            <>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">{block.title}</span>
            </>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-slate-700"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-green-400" />
              <span className="text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code */}
      <SyntaxHighlighter
        language={block.language || "text"}
        style={vscDarkPlus}
        customStyle={{
          margin: 0,
          padding: "1rem 1.25rem",
          fontSize: "0.83rem",
          lineHeight: "1.65",
          background: "#0d1117",
          fontFamily: '"JetBrains Mono", "Fira Code", monospace',
        }}
        showLineNumbers={block.code.split("\n").length > 5}
        lineNumberStyle={{
          color: "#4b5563",
          fontSize: "0.75rem",
          paddingRight: "1.5rem",
          userSelect: "none",
        }}
      >
        {block.code}
      </SyntaxHighlighter>
    </div>
  );
}
