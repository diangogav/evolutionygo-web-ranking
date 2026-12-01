import type { BadgeArt } from '@types';

// Badges copied to public/achievements, named after the catalog code in lower case with ':' as
// '_'. They are the fallback for the first achievements: the API serves the badge of every
// achievement that has one, and a code without any keeps the emoji the API sends.
const WITH_ART = new Set([
	'first_win',
	'wins_10',
	'wins_50',
	'wins_100',
	'streak_3',
	'streak_5',
	'streak_10',
	'matches_100',
	'format_first_win_tcg',
	'format_first_win_ocg',
	'format_first_win_edison',
	'format_first_win_jtp',
	'format_first_win_genesys',
]);

type ImageSource = { src: string; srcSet: string };

/** The sources to try for a badge, in order: the one the API serves, then the local copy. */
export const achievementArtSources = (code: string | null, art?: BadgeArt | null): ImageSource[] => {
	const served = art?.src ? { src: art.src, srcSet: `${art.src} 1x, ${art.src2x || art.src} 2x` } : null;
	return [served, achievementArt(code)].filter((source): source is ImageSource => source !== null);
};

export const achievementArt = (code: string | null): ImageSource | null => {
	const slug = (code ?? '').toLowerCase().replaceAll(':', '_');
	if (!WITH_ART.has(slug)) return null;
	const at = (size: number) => `/achievements/${slug}-${size}.webp`;
	return { src: at(64), srcSet: `${at(64)} 1x, ${at(128)} 2x` };
};
