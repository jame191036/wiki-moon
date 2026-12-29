import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <div className="wiki-prose prose max-w-none prose-headings:text-[#3b2614] prose-h2:border-b-2 prose-h2:border-dashed prose-h2:border-[#d7be98] prose-h2:pb-2 prose-h2:mt-6 prose-a:text-[#4e8d32] prose-strong:text-[#3b2614] prose-p:text-[#4a311b] prose-li:text-[#4a311b]">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
