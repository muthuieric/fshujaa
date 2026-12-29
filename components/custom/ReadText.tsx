/** Shows lesson text. `html` must already be cleaned with cleanHtml(). */
const ReadText = ({ html }: { html: string }) => (
  <div className="rich-text" dangerouslySetInnerHTML={{ __html: html }} />
);

export default ReadText;
