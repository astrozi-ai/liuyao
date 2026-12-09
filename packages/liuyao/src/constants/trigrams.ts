import type { Trigram, TrigramId } from "../types.ts";

export const TRIGRAMS: Record<TrigramId, Trigram> = {
	qian: {
		id: "qian",
		name: "乾",
		pinyin: "qian",
		element: "metal",
		attribute: "天",
		ordinal: 1,
		lines: ["yang", "yang", "yang"],
	},
	dui: {
		id: "dui",
		name: "兑",
		pinyin: "dui",
		element: "metal",
		attribute: "泽",
		ordinal: 2,
		lines: ["yang", "yang", "yin"],
	},
	li: {
		id: "li",
		name: "离",
		pinyin: "li",
		element: "fire",
		attribute: "火",
		ordinal: 3,
		lines: ["yang", "yin", "yang"],
	},
	zhen: {
		id: "zhen",
		name: "震",
		pinyin: "zhen",
		element: "wood",
		attribute: "雷",
		ordinal: 4,
		lines: ["yang", "yin", "yin"],
	},
	xun: {
		id: "xun",
		name: "巽",
		pinyin: "xun",
		element: "wood",
		attribute: "风",
		ordinal: 5,
		lines: ["yin", "yang", "yang"],
	},
	kan: {
		id: "kan",
		name: "坎",
		pinyin: "kan",
		element: "water",
		attribute: "水",
		ordinal: 6,
		lines: ["yin", "yang", "yin"],
	},
	gen: {
		id: "gen",
		name: "艮",
		pinyin: "gen",
		element: "earth",
		attribute: "山",
		ordinal: 7,
		lines: ["yin", "yin", "yang"],
	},
	kun: {
		id: "kun",
		name: "坤",
		pinyin: "kun",
		element: "earth",
		attribute: "地",
		ordinal: 8,
		lines: ["yin", "yin", "yin"],
	},
};

export const TRIGRAM_SEQUENCE: Record<number, TrigramId> = {
	1: "qian",
	2: "dui",
	3: "li",
	4: "zhen",
	5: "xun",
	6: "kan",
	7: "gen",
	8: "kun",
};

export const TRIGRAM_ID_BY_NAME: Record<string, TrigramId> = Object.values(TRIGRAMS).reduce(
	(acc, trigram) => {
		acc[trigram.name] = trigram.id;
		acc[trigram.pinyin] = trigram.id;
		return acc;
	},
	{} as Record<string, TrigramId>,
);
