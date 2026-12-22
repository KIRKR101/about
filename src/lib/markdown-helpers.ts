// Helpers to generate markdown for content-negotiation.
// Each page imports its helper and returns Response when Astro.locals.prefersMarkdown.

import { SITE_DOMAIN, SITE_URL } from './site';
import { projectActivity } from './projects-data';

export function indexMarkdown(
	writings: { id: string; title: string; date: string }[],
	projects: {
		id: string;
		title: string;
		github: string;
		firstCommit: string;
		lastCommit: string;
		ongoing?: boolean;
	}[]
): string {
	return `# ${SITE_DOMAIN}

I'm a first year CompE student at Warwick. I enjoy C and TypeScript, and web tech more generally; this site is built on Astro. I'm also interested in politics, philosophy, economics, photography, and art — particularly Dutch.

About / Photos / Art: ${SITE_URL}/about, ${SITE_URL}/photography, ${SITE_URL}/art

${writingsMarkdown(writings.map((writing) => ({ ...writing, file: writing.id })))}
${projectsMarkdown(projects)}
`;
}

export function writingsMarkdown(
	allWritings: { file: string; title: string; date: string; snippet?: string }[]
): string {
	const groups: Record<string, typeof allWritings> = {};
	for (const w of allWritings) {
		const y = new Date(w.date).getFullYear().toString();
		(groups[y] ??= []).push(w);
	}
	const years = Object.keys(groups).sort((a, b) => b.localeCompare(a));
	let out = `# Writings\n\n`;
	for (const y of years) {
		out += `## ${y}\n\n`;
		for (const w of groups[y]!) {
			out += `- [${w.title}](${SITE_URL}/writing/${w.file}) — ${w.snippet ?? ''} (${w.date})\n`;
		}
		out += `\n`;
	}
	return out;
}

export function projectsMarkdown(
	projects: {
		id: string;
		title: string;
		github: string;
		shortDescription?: string | null;
		firstCommit: string;
		lastCommit: string;
		ongoing?: boolean;
	}[]
): string {
	let out = `# Projects\n\nYears show the project start and latest repository commit, checked 21 Dec 2026; //// means ongoing. Dates do not imply continuous work or completion. Dezoomify's dates refer to the fork.\n\n`;
	for (const p of projects) {
		out += `- [${p.title}](${p.github})${p.shortDescription ? ` — ${p.shortDescription}` : ''} (${projectActivity(p)}${p.id === 'streamline' ? '; archived' : ''})\n`;
	}
	return out;
}

export function artMarkdown(
	entries: { id: string; title: string; description?: string; data: [string, string][] }[]
): string {
	let out = `# Art\n\nCurated artworks. IIIF imagery via museum APIs.\n\n`;
	for (const e of entries) {
		const artist = e.data.find(([k]) => k === 'artist')?.[1] ?? '';
		const year = e.data.find(([k]) => k === 'year')?.[1] ?? '';
		out += `- **${e.title}**${artist ? ` — ${artist}` : ''}${year ? ` (${year})` : ''}\n`;
		if (e.description) out += `  ${e.description}\n`;
	}
	return out;
}

export function photographyMarkdown(cities: string[]): string {
	let out = `# Photography\n\n`;
	for (const c of cities) {
		const slug = c.toLowerCase().replace(/\s+/g, '-');
		out += `- [${c}](${SITE_URL}/photography/${slug})\n`;
	}
	out += `\nImages load from Cloudinary, grouped by city.\n`;
	return out;
}

export function notFoundMarkdown(): string {
	return `# 404 — Not Found\n\nThe page you're looking for doesn't exist.\n\n- [Home](${SITE_URL}/)\n- [Writings](${SITE_URL}/#writings)\n- [Projects](${SITE_URL}/#projects)\n- Sitemap: ${SITE_URL}/sitemap.xml\n- Full text: ${SITE_URL}/llms-full.txt\n`;
}
