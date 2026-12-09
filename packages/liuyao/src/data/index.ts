/**
 * 六爻数据模块索引
 * 导出所有卦象文本数据、纳甲表、世应表、六亲表、六神表
 */

import type { HexagramText } from "../types.ts";
import { getHexagramText, getHexagramTextByName, HEXAGRAM_TEXTS } from "./hexagram-texts.ts";
import { getHexagramTextPart2, HEXAGRAM_TEXTS_PART2 } from "./hexagram-texts-part2.ts";
export {
	HEXAGRAM_CATALOG,
	getHexagramCatalogItem,
	getHexagramSymbol,
	getHexagramTitle,
} from "./hexagram-catalog.ts";

// 导出纳甲表
export {
	BRANCH_ELEMENT,
	getFullNaJia,
	getHexagramNaJia,
	getNaJia,
	NAJIA_CONFIG,
} from "./najia-table.ts";
export type { HexagramSpecialType } from "./palace-table.ts";
// 导出八宫归属表/世应表/六冲六合
export {
	getHexagramLabel,
	getHexagramPalaceLabel,
	getHexagramSpecialBadgeLabel,
	getHexagramSpecialType,
	getHexagramsByPalace,
	getPalaceInfo,
	getPalaceName,
	getWorldResponse,
	isGuihun,
	isLiuchong,
	isLiuhe,
	isYouhun,
	// 六冲卦/六合卦
	LIUCHONG_HEXAGRAMS,
	LIUHE_HEXAGRAMS,
	PALACE_ELEMENT,
	PALACE_HEXAGRAMS,
	PALACE_NAMES,
	WORLD_RESPONSE_POSITIONS,
} from "./palace-table.ts";
export { calculateLiuyaoShensha } from "./shensha-lite.ts";
// 导出六亲表
export {
	ELEMENT_CONTROL,
	ELEMENT_CONTROLLED_BY,
	ELEMENT_GENERATE,
	ELEMENT_GENERATED_BY,
	getRelationByPalace,
	getRelationLabel,
	getRelationMeanings,
	getSixRelation,
	lookupRelation,
	PALACE_TO_ELEMENT,
	RELATION_LOOKUP_TABLE,
	RELATION_MEANINGS,
	SIX_RELATION_LABELS,
} from "./six-relations.ts";
// 导出六神表
export {
	getSixSpiritsForDay,
	getSpiritForYao,
	getSpiritIndex,
	getSpiritInfo,
	getSpiritMeanings,
	getSpiritName,
	getSpiritNature,
	getSpiritShortName,
	getStartingSpirit,
	isAuspiciousSpirit,
	lookupSpirits,
	SIX_SPIRIT_EXPLANATIONS,
	SIX_SPIRIT_MEANINGS,
	SIX_SPIRIT_NAMES,
	SIX_SPIRIT_NATURE,
	SIX_SPIRIT_ORDER,
	SIX_SPIRIT_SHORT,
	SPIRIT_LOOKUP_TABLE,
	STEM_TO_STARTING_SPIRIT,
} from "./six-spirits.ts";

/** 完整的64卦文本数据 */
export const ALL_HEXAGRAM_TEXTS: HexagramText[] = [...HEXAGRAM_TEXTS, ...HEXAGRAM_TEXTS_PART2];

/**
 * 根据卦号获取卦象文本
 * @param number 卦序号 (1-64)
 */
export function getHexagramTextByNumber(number: number): HexagramText | undefined {
	if (number < 1 || number > 64) return undefined;
	if (number <= 32) {
		return getHexagramText(number);
	}
	return getHexagramTextPart2(number);
}

/**
 * 根据卦名获取卦象文本
 * @param name 卦名 (如 "乾", "坤", "乾为天")
 */
export function findHexagramTextByName(name: string): HexagramText | undefined {
	// 先在第一部分查找
	const result1 = getHexagramTextByName(name);
	if (result1) return result1;

	// 再在第二部分查找
	return HEXAGRAM_TEXTS_PART2.find((h) => h.name === name || h.title === name);
}

/**
 * 获取卦辞
 * @param number 卦序号 (1-64)
 */
export function getGuaCi(number: number): string | undefined {
	const hex = getHexagramTextByNumber(number);
	return hex?.guaCi;
}

/**
 * 获取爻辞
 * @param number 卦序号 (1-64)
 * @param yaoPosition 爻位 (1-6, 7表示用九/用六)
 */
export function getYaoCi(number: number, yaoPosition: number): string | undefined {
	const hex = getHexagramTextByNumber(number);
	if (!hex) return undefined;
	if (yaoPosition < 1 || yaoPosition > hex.yaoCi.length) return undefined;
	return hex.yaoCi[yaoPosition - 1];
}

/**
 * 获取彖传
 * @param number 卦序号 (1-64)
 */
export function getTuanZhuan(number: number): string[] | undefined {
	const hex = getHexagramTextByNumber(number);
	return hex?.tuanZhuan;
}

/**
 * 获取象传
 * @param number 卦序号 (1-64)
 */
export function getXiangZhuan(number: number): string[] | undefined {
	const hex = getHexagramTextByNumber(number);
	return hex?.xiangZhuan;
}

/**
 * 获取文言传
 * @param number 卦序号 (1-64)
 */
export function getWenYan(number: number): string[] | undefined {
	const hex = getHexagramTextByNumber(number);
	return hex?.wenYan;
}

/**
 * 获取现代释义
 * @param number 卦序号 (1-64)
 */
export function getMeaning(number: number): string | undefined {
	const hex = getHexagramTextByNumber(number);
	return hex?.meaning;
}

// 导出原始数据
export { HEXAGRAM_TEXTS, HEXAGRAM_TEXTS_PART2 };

// 导出查询函数
export { getHexagramText, getHexagramTextByName, getHexagramTextPart2 };
