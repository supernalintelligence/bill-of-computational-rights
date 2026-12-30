import Markdown from 'react-markdown';
import HomePage from '@/components/HomePage';
import { billMarkdown, repoLink } from '@/lib/bill';

export default function Page() {
  return (
    <HomePage>
      <Markdown urlTransform={repoLink}>{billMarkdown()}</Markdown>
    </HomePage>
  );
}
