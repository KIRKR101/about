import {
	extractHeadings,
	getReadingMinutes,
	preprocessMarkdown,
	renderMarkdown
} from '../scripts/render-markdown';

type RenderedWriting = {
	html: string;
	headings: ReturnType<typeof extractHeadings>;
	readingMinutes: number;
};

// Entries are keyed by ID and checked against their source so edits in dev are
// reflected immediately, while each worker reuses renders across requests.
const rendered = new Map<string, { source: string; result: RenderedWriting }>();

export function renderWriting(id: string, source: string): RenderedWriting {
	const cached = rendered.get(id);
	if (cached?.source === source) return cached.result;

	const preprocessed = preprocessMarkdown(source);
	const result = {
		html: renderMarkdown(preprocessed),
		headings: extractHeadings(preprocessed),
		readingMinutes: getReadingMinutes(preprocessed)
	};
	rendered.set(id, { source, result });
	return result;
}
