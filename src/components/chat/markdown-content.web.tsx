import type { CSSProperties } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

export interface MarkdownContentProps {
  content: string;
}

const containerStyle: CSSProperties = {
  width: "100%",
  color: "#111827",
  fontSize: 16,
  lineHeight: "24px",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  wordBreak: "break-word",
};

const components: Components = {
  p: ({ children }) => (
    <p style={{ marginTop: 0, marginBottom: 10 }}>{children}</p>
  ),
  h1: ({ children }) => (
    <h1
      style={{
        fontSize: 22,
        lineHeight: "30px",
        fontWeight: 700,
        marginTop: 14,
        marginBottom: 8,
      }}
    >
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2
      style={{
        fontSize: 19,
        lineHeight: "27px",
        fontWeight: 700,
        marginTop: 12,
        marginBottom: 6,
      }}
    >
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3
      style={{
        fontSize: 17,
        lineHeight: "24px",
        fontWeight: 600,
        marginTop: 10,
        marginBottom: 6,
      }}
    >
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4
      style={{
        fontSize: 16,
        lineHeight: "22px",
        fontWeight: 600,
        marginTop: 8,
        marginBottom: 4,
      }}
    >
      {children}
    </h4>
  ),
  ul: ({ children }) => (
    <ul
      style={{
        marginTop: 4,
        marginBottom: 10,
        paddingLeft: 22,
      }}
    >
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol
      style={{
        marginTop: 4,
        marginBottom: 10,
        paddingLeft: 22,
      }}
    >
      {children}
    </ol>
  ),
  li: ({ children }) => <li style={{ marginBottom: 4 }}>{children}</li>,
  blockquote: ({ children }) => (
    <blockquote
      style={{
        margin: "8px 0 10px 0",
        paddingLeft: 12,
        borderLeft: "3px solid #d1d5db",
        color: "#4b5563",
      }}
    >
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{ color: "#2563eb", textDecoration: "underline" }}
    >
      {children}
    </a>
  ),
  pre: ({ children }) => (
    <pre
      style={{
        margin: "8px 0 10px 0",
        padding: 12,
        borderRadius: 10,
        backgroundColor: "#f3f4f6",
        border: "1px solid #e5e7eb",
        overflowX: "auto",
        fontSize: 13.5,
        lineHeight: "20px",
        fontFamily:
          'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
      }}
    >
      {children}
    </pre>
  ),
  code: ({ className, children, ...props }) => {
    const isCodeBlock =
      Boolean(className) ||
      (typeof children === "string" && children.includes("\n"));
    if (isCodeBlock) {
      return (
        <code
          className={className}
          style={{
            fontFamily:
              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
          }}
          {...props}
        >
          {children}
        </code>
      );
    }

    return (
      <code
        style={{
          fontFamily:
            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
          fontSize: 14,
          backgroundColor: "#f3f4f6",
          border: "1px solid #e5e7eb",
          borderRadius: 5,
          padding: "1px 5px",
        }}
        {...props}
      >
        {children}
      </code>
    );
  },
  hr: () => (
    <hr
      style={{
        border: "none",
        borderTop: "1px solid #e5e7eb",
        margin: "12px 0",
      }}
    />
  ),
  table: ({ children }) => (
    <div style={{ overflowX: "auto", margin: "8px 0 10px 0" }}>
      <table
        style={{
          borderCollapse: "collapse",
          width: "100%",
          fontSize: 14,
          lineHeight: "20px",
        }}
      >
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th
      style={{
        textAlign: "left",
        fontWeight: 600,
        backgroundColor: "#f3f4f6",
        border: "1px solid #e5e7eb",
        padding: "6px 10px",
      }}
    >
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td
      style={{
        border: "1px solid #e5e7eb",
        padding: "6px 10px",
      }}
    >
      {children}
    </td>
  ),
};

export function MarkdownContent({ content }: MarkdownContentProps) {
  return (
    <div style={containerStyle}>
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </Markdown>
    </div>
  );
}
