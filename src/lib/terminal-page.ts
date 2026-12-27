import { SPOTIFY_API_URL, SITE_URL, SITE_EMAIL } from './site';
import { projects } from './projects-data';

type Track = { title?: unknown; cleanTitle?: unknown; artist?: unknown; isPlaying?: unknown };
type ReadingFeed = { currently_reading?: { book?: { title?: unknown; authors?: unknown } }[] };

// Feed content is untrusted terminal input: strip control characters, including
// escape sequences, before putting it alongside our own ANSI formatting.
function safeText(value: unknown): string {
	return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim() : '';
}

async function fetchFeed<T>(url: string): Promise<T | null> {
	try {
		const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
		if (!response.ok) return null;
		return (await response.json()) as T;
	} catch {
		return null;
	}
}

export async function terminalPage(): Promise<string> {
	const [track, reading] = await Promise.all([
		fetchFeed<Track>(SPOTIFY_API_URL),
		fetchFeed<ReadingFeed>('https://hardcover.kirkr.xyz/')
	]);
	const title = safeText(track?.cleanTitle) || safeText(track?.title);
	const artist = safeText(track?.artist);
	const music =
		title && artist && typeof track?.isPlaying === 'boolean'
			? `${track.isPlaying ? 'Playing' : 'Last played'}  ${title} by ${artist}`
			: 'Music status unavailable';
	const books = reading?.currently_reading;
	const book = Array.isArray(books) ? books[0]?.book : undefined;
	const bookTitle = safeText(book?.title);
	const authors = Array.isArray(book?.authors) ? book.authors.map(safeText).filter(Boolean) : [];
	const readingStatus = !Array.isArray(books)
		? 'Reading status unavailable'
		: books.length === 0
			? 'Reading nothing right now'
			: bookTitle
				? `Reading  ${bookTitle}${authors.length ? ` by ${authors[authors.length - 1]}` : ''}`
				: 'Reading status unavailable';

	const featured = ['wasmagick', 'lanx', 'mini_malloc']
		.map((id) => projects.find((project) => project.id === id))
		.filter((project) => project !== undefined)
		.map(
			(project) =>
				`  \x1b[36m${project.title}\x1b[0m  ${project.shortDescription}\n    ${project.github}`
		)
		.join('\n');

	return `
  \x1b[1mTheo Kirk\x1b[0m
  \x1b[2mComputer Engineering student at Warwick\x1b[0m

  \x1b[1mAbout\x1b[0m
  Interested in systems programming, web projects, and how computers
  work. I've built my own machines, administered servers, and used Linux
  since I was about 11.

  Away from computers: Dutch Golden Age painting, French Classicism,
  Romanticism and the Hague School; cartography and information graphics;
  classics, postwar Japanese literature, philosophy and politics.

  \x1b[1mCurrently\x1b[0m
  \x1b[36m♪\x1b[0m  ${music}
  \x1b[33m◆\x1b[0m  ${readingStatus}

  \x1b[1mSelected projects\x1b[0m
${featured}

  \x1b[1mElsewhere\x1b[0m
  About and writing  ${SITE_URL}/about
  Collected links    ${SITE_URL}/links
  GitHub             https://github.com/KIRKR101
  Email              ${SITE_EMAIL}

`;
}
