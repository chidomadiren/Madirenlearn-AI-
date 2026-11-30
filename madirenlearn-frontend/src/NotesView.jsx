import { RichText } from './RichText';

export default function NotesView({ text }) {
  return (
    <article className="mu-notes">
      <RichText text={text} capsHeadings />
    </article>
  );
}