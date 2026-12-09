/**
 * 六神表 (Six Spirits / Liu Shen)
 *
 * 六神是六爻占卜中配合日干安排在六爻上的神煞：
 * 1. 青龙 (Azure Dragon) - 吉神，主喜庆、贵人、财帛
 * 2. 朱雀 (Vermillion Bird) - 主文书、口舌、信息
 * 3. 勾陈 (Hook Snake) - 主田土、牢狱、迟滞
 * 4. 螣蛇 (Flying Snake) - 主虚惊、怪异、缠绕
 * 5. 白虎 (White Tiger) - 凶神，主血光、丧事、刑伤
 * 6. 玄武 (Black Tortoise) - 主盗贼、暗昧、阴私
 *
 * 安六神规则：
 * 以占卜当日的天干确定初爻六神，然后按顺序往上排列。
 * 甲乙日起青龙，丙丁日起朱雀，戊日起勾陈，
 * 己日起螣蛇，庚辛日起白虎，壬癸日起玄武。
 */

import type { SixSpirit } from "../types.ts";

/**
 * 六神名称中英对照
 */
export const SIX_SPIRIT_NAMES: Record<SixSpirit, string> = {
	qinglong: "青龙",
	zhuque: "朱雀",
	gouchen: "勾陈",
	tengshe: "螣蛇",
	baihu: "白虎",
	xuanwu: "玄武",
};

/**
 * 六神简称
 */
export const SIX_SPIRIT_SHORT: Record<SixSpirit, string> = {
	qinglong: "龙",
	zhuque: "雀",
	gouchen: "勾",
	tengshe: "蛇",
	baihu: "虎",
	xuanwu: "武",
};

/**
 * 六神吉凶属性
 * auspicious: 吉
 * neutral: 中性
 * inauspicious: 凶
 */
export const SIX_SPIRIT_NATURE: Record<SixSpirit, "auspicious" | "neutral" | "inauspicious"> = {
	qinglong: "auspicious",
	zhuque: "neutral",
	gouchen: "neutral",
	tengshe: "inauspicious",
	baihu: "inauspicious",
	xuanwu: "inauspicious",
};

/**
 * 六神象征事项
 */
export const SIX_SPIRIT_MEANINGS: Record<SixSpirit, string[]> = {
	qinglong: ["喜庆", "贵人", "财帛", "婚姻", "升迁", "吉祥", "东方", "木"],
	zhuque: ["文书", "口舌", "信息", "电话", "考试", "争讼", "南方", "火"],
	gouchen: ["田土", "房产", "牢狱", "迟滞", "官司", "中央", "土", "阴"],
	tengshe: ["虚惊", "怪异", "缠绕", "梦魇", "惊恐", "中央", "土", "阴"],
	baihu: ["血光", "丧事", "刑伤", "道路", "军警", "西方", "金", "凶"],
	xuanwu: ["盗贼", "暗昧", "阴私", "失物", "小人", "北方", "水", "暗"],
};

/** 六神长段释义（结合性格、吉凶、象意） */
export const SIX_SPIRIT_EXPLANATIONS: Record<SixSpirit, string> = {
	qinglong:
		"青龙（东、木、仁、贵、吉庆）。临吉神多财喜，临凶神亦主酒色破耗；人物慈祥仁义、聪明美丽。",
	zhuque:
		"朱雀（南、火、言、文书、口舌）。吉则文书有喜，凶则争吵是非、公文扰身；人物能言、嘴巧、易招诽谤。",
	gouchen:
		"勾陈（中、阳土、信、田宅产业、牢狱官司）。喜静不宜动，动而克世用主田土房屋之忧；人物稳重守信、行事迟缓。",
	tengshe: "螣蛇（阴土、虚惊怪异缠绕、小人暗算、梦魇邪祟）。人物虚浮多心机、缠绵反复；器物多细长。",
	baihu:
		"白虎（西、金、杀、血光凶伤）。临金发动多伤亡血光，遇火威减；人物刚强好斗、果决，象征武器军警等。",
	xuanwu:
		"玄武（北、水、智、暗昧阴私、盗贼奸情）。临兄弟贪财奸诈，克世用主偷盗诈骗；人物多盗贼赌徒投机者。",
};

/**
 * 六神顺序（从初爻到上爻的排列顺序）
 */
export const SIX_SPIRIT_ORDER: SixSpirit[] = [
	"qinglong", // 青龙
	"zhuque", // 朱雀
	"gouchen", // 勾陈
	"tengshe", // 螣蛇
	"baihu", // 白虎
	"xuanwu", // 玄武
];

/**
 * 天干对应的起始六神
 * 甲乙日起青龙，丙丁日起朱雀，戊日起勾陈，
 * 己日起螣蛇，庚辛日起白虎，壬癸日起玄武
 */
export const STEM_TO_STARTING_SPIRIT: Record<string, SixSpirit> = {
	甲: "qinglong",
	乙: "qinglong",
	丙: "zhuque",
	丁: "zhuque",
	戊: "gouchen",
	己: "tengshe",
	庚: "baihu",
	辛: "baihu",
	壬: "xuanwu",
	癸: "xuanwu",
};

/**
 * 获取六神在顺序中的索引
 * @param spirit 六神
 * @returns 索引 (0-5)
 */
export function getSpiritIndex(spirit: SixSpirit): number {
	return SIX_SPIRIT_ORDER.indexOf(spirit);
}

/**
 * 根据日干获取初爻的六神
 * @param dayStem 日天干
 * @returns 初爻六神
 */
export function getStartingSpirit(dayStem: string): SixSpirit {
	const spirit = STEM_TO_STARTING_SPIRIT[dayStem];
	if (!spirit) {
		throw new Error(`Invalid day stem: ${dayStem}`);
	}
	return spirit;
}

/**
 * 根据日干获取六爻的六神配置
 * @param dayStem 日天干
 * @returns 六爻的六神数组（从初爻到上爻）
 */
export function getSixSpiritsForDay(dayStem: string): SixSpirit[] {
	const startSpirit = getStartingSpirit(dayStem);
	const startIndex = getSpiritIndex(startSpirit);

	const spirits: SixSpirit[] = [];
	for (let i = 0; i < 6; i++) {
		const spiritIndex = (startIndex + i) % 6;
		const spirit = SIX_SPIRIT_ORDER[spiritIndex];
		if (spirit === undefined) {
			throw new Error(`Missing spirit at index ${spiritIndex}`);
		}
		spirits.push(spirit);
	}

	return spirits;
}

/**
 * 获取某一爻的六神
 * @param dayStem 日天干
 * @param yaoPosition 爻位（1-6，1为初爻）
 * @returns 该爻的六神
 */
export function getSpiritForYao(dayStem: string, yaoPosition: number): SixSpirit {
	if (yaoPosition < 1 || yaoPosition > 6) {
		throw new Error(`Invalid yao position: ${yaoPosition}. Must be 1-6.`);
	}

	const startSpirit = getStartingSpirit(dayStem);
	const startIndex = getSpiritIndex(startSpirit);
	const spiritIndex = (startIndex + yaoPosition - 1) % 6;

	const spirit = SIX_SPIRIT_ORDER[spiritIndex];
	if (spirit === undefined) {
		throw new Error(`Missing spirit at index ${spiritIndex}`);
	}
	return spirit;
}

/**
 * 获取六神的中文名称
 * @param spirit 六神
 */
export function getSpiritName(spirit: SixSpirit): string {
	return SIX_SPIRIT_NAMES[spirit];
}

/**
 * 获取六神的简称
 * @param spirit 六神
 */
export function getSpiritShortName(spirit: SixSpirit): string {
	return SIX_SPIRIT_SHORT[spirit];
}

/**
 * 获取六神的吉凶属性
 * @param spirit 六神
 */
export function getSpiritNature(spirit: SixSpirit): "auspicious" | "neutral" | "inauspicious" {
	return SIX_SPIRIT_NATURE[spirit];
}

/**
 * 获取六神对应的象征事项
 * @param spirit 六神
 */
export function getSpiritMeanings(spirit: SixSpirit): string[] {
	return SIX_SPIRIT_MEANINGS[spirit];
}

/**
 * 判断六神是否为吉神
 * @param spirit 六神
 */
export function isAuspiciousSpirit(spirit: SixSpirit): boolean {
	return SIX_SPIRIT_NATURE[spirit] === "auspicious";
}

/**
 * 获取完整的六神信息
 * @param spirit 六神
 */
export function getSpiritInfo(spirit: SixSpirit): {
	id: SixSpirit;
	name: string;
	shortName: string;
	nature: "auspicious" | "neutral" | "inauspicious";
	meanings: string[];
} {
	return {
		id: spirit,
		name: SIX_SPIRIT_NAMES[spirit],
		shortName: SIX_SPIRIT_SHORT[spirit],
		nature: SIX_SPIRIT_NATURE[spirit],
		meanings: SIX_SPIRIT_MEANINGS[spirit],
	};
}

/**
 * 六神配置表快速查询
 * 预计算所有天干对应的六神配置
 */
export const SPIRIT_LOOKUP_TABLE: Record<string, SixSpirit[]> = {};

// 初始化查找表
const stems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
for (const stem of stems) {
	SPIRIT_LOOKUP_TABLE[stem] = getSixSpiritsForDay(stem);
}

/**
 * 快速获取六神配置（使用预计算表）
 * @param dayStem 日天干
 */
export function lookupSpirits(dayStem: string): SixSpirit[] {
	const spirits = SPIRIT_LOOKUP_TABLE[dayStem];
	if (!spirits) {
		throw new Error(`Invalid day stem: ${dayStem}`);
	}
	return [...spirits]; // 返回副本避免修改原表
}
