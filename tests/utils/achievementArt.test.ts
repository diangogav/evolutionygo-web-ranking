import { describe, it, expect } from 'vitest';
import { achievementArt, achievementArtSources } from '@utils/achievementArt';

describe('achievementArt', () => {
	it('finds the art of a catalog code', () => {
		expect(achievementArt('first_win')).toEqual({
			src: '/achievements/first_win-64.webp',
			srcSet: '/achievements/first_win-64.webp 1x, /achievements/first_win-128.webp 2x',
		});
	});

	it('maps format codes to their folder name', () => {
		expect(achievementArt('format_first_win:TCG')?.src).toBe('/achievements/format_first_win_tcg-64.webp');
		expect(achievementArt('format_first_win:Genesys')?.src).toBe('/achievements/format_first_win_genesys-64.webp');
	});

	it('covers every achievement that has approved art', () => {
		const codes = ['first_win', 'wins_10', 'wins_50', 'wins_100', 'streak_3', 'streak_5', 'streak_10', 'matches_100',
			'format_first_win:TCG', 'format_first_win:OCG', 'format_first_win:Edison', 'format_first_win:JTP', 'format_first_win:Genesys'];
		for (const code of codes) expect(achievementArt(code)).not.toBeNull();
	});

	it('returns null for achievements without art, so the emoji stays', () => {
		expect(achievementArt('LIGHTNING_FIRST')).toBeNull();
		expect(achievementArt('format_first_win:Worlds')).toBeNull();
		expect(achievementArt(null)).toBeNull();
		expect(achievementArt('')).toBeNull();
	});
});

describe('achievement art files', () => {
	it('ship every size the mapping points to', async () => {
		const { existsSync } = await import('node:fs');
		const codes = ['first_win', 'wins_10', 'wins_50', 'wins_100', 'streak_3', 'streak_5', 'streak_10', 'matches_100',
			'format_first_win:TCG', 'format_first_win:OCG', 'format_first_win:Edison', 'format_first_win:JTP', 'format_first_win:Genesys'];
		for (const code of codes) {
			const art = achievementArt(code);
			for (const file of art!.srcSet.split(', ').map((entry) => entry.split(' ')[0])) {
				expect(existsSync(`public${file}`), file).toBe(true);
			}
		}
	});
});

describe('achievementArtSources', () => {
	const served = { src: 'https://cdn.test/achievements/first_win-v2/128.webp', src2x: 'https://cdn.test/achievements/first_win-v2/256.webp' };

	it('tries the badge the API serves before the local copy', () => {
		expect(achievementArtSources('first_win', served)).toEqual([
			{ src: served.src, srcSet: `${served.src} 1x, ${served.src2x} 2x` },
			{ src: '/achievements/first_win-64.webp', srcSet: '/achievements/first_win-64.webp 1x, /achievements/first_win-128.webp 2x' },
		]);
	});

	it('uses the served badge alone for a code without a local copy, and for a trophy without a code', () => {
		expect(achievementArtSources('LIGHTNING_FIRST', served).map((source) => source.src)).toEqual([served.src]);
		expect(achievementArtSources(null, served).map((source) => source.src)).toEqual([served.src]);
	});

	it('keeps the local copy when the API serves none, and nothing when there is neither', () => {
		expect(achievementArtSources('first_win', null).map((source) => source.src)).toEqual(['/achievements/first_win-64.webp']);
		expect(achievementArtSources('first_win')).toHaveLength(1);
		expect(achievementArtSources('LIGHTNING_FIRST', null)).toEqual([]);
	});
});
