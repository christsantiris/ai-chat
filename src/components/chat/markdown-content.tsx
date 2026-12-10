import { Linking, StyleSheet } from "react-native";
import {
  EnrichedMarkdownText,
  type LinkPressEvent,
  type MarkdownStyle,
} from "react-native-enriched-markdown";

export interface MarkdownContentProps {
  content: string;
}

const markdownStyle: MarkdownStyle = {
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    color: "#111827",
    marginTop: 0,
    marginBottom: 10,
  },
  h1: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "700",
    color: "#111827",
    marginTop: 14,
    marginBottom: 8,
  },
  h2: {
    fontSize: 19,
    lineHeight: 27,
    fontWeight: "700",
    color: "#111827",
    marginTop: 12,
    marginBottom: 6,
  },
  h3: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "600",
    color: "#111827",
    marginTop: 10,
    marginBottom: 6,
  },
  strong: {
    color: "#111827",
  },
  em: {
    color: "#111827",
  },
  link: {
    color: "#2563eb",
    underline: true,
  },
  code: {
    fontFamily: "ui-monospace",
    fontSize: 14,
    color: "#111827",
    backgroundColor: "#f3f4f6",
    borderColor: "#e5e7eb",
  },
  codeBlock: {
    fontFamily: "ui-monospace",
    fontSize: 13.5,
    lineHeight: 20,
    color: "#111827",
    backgroundColor: "#f3f4f6",
    borderColor: "#e5e7eb",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    marginBottom: 10,
  },
  blockquote: {
    fontSize: 15,
    lineHeight: 22,
    color: "#4b5563",
    borderColor: "#d1d5db",
    borderWidth: 3,
    gapWidth: 12,
    marginTop: 8,
    marginBottom: 10,
  },
  list: {
    fontSize: 16,
    lineHeight: 24,
    color: "#111827",
    bulletColor: "#6b7280",
    markerColor: "#6b7280",
    itemSpacing: 4,
    marginTop: 4,
    marginBottom: 10,
  },
  thematicBreak: {
    color: "#e5e7eb",
    height: 1,
    marginTop: 12,
    marginBottom: 12,
  },
  table: {
    fontSize: 14,
    lineHeight: 20,
    color: "#111827",
    headerBackgroundColor: "#f3f4f6",
    headerTextColor: "#111827",
    borderColor: "#e5e7eb",
    borderWidth: 1,
    borderRadius: 8,
    cellPaddingHorizontal: 10,
    cellPaddingVertical: 6,
    marginTop: 8,
    marginBottom: 10,
  },
};

export function MarkdownContent({ content }: MarkdownContentProps) {
  const handleLinkPress = ({ url }: LinkPressEvent) => {
    Linking.openURL(url).catch((error) => {
      console.warn("Failed to open link:", url, error);
    });
  };

  return (
    <EnrichedMarkdownText
      markdown={content}
      markdownStyle={markdownStyle}
      flavor="github"
      selectable
      onLinkPress={handleLinkPress}
      containerStyle={styles.container}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
});
