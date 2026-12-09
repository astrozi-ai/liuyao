/**
 * 六亲规则表 (Six Relations / Liu Qin)
 *
 * 六亲是六爻占卜中根据五行生克关系确定的六种关系：
 * 1. 父母（生我者）- 五行生我者为父母
 * 2. 兄弟（同我者）- 五行与我同者为兄弟
 * 3. 子孙（我生者）- 五行我生者为子孙
 * 4. 妻财（我克者）- 五行我克者为妻财
 * 5. 官鬼（克我者）- 五行克我者为官鬼
 *
 * 判断方法：
 * 以本卦所属宫位的五行为"我"（日主），
 * 根据爻的五行与"我"的生克关系确定六亲。
 */

import type { Element, PalaceId, SixRelation } from "../types.ts";

/**
 * 五行生克关系
 * 生：木生火，火生土，土生金，金生水，水生木
 * 克：木克土，土克水，水克火，火克金，金克木
 */
export const ELEMENT_GENERATE: Record<Element, Element> = {
	wood: "fire", // 木生火
	fire: "earth", // 火生土
	earth: "metal", // 土生金
	metal: "water", // 金生水
	water: "wood", // 水生木
};

export const ELEMENT_GENERATED_BY: Record<Element, Element> = {
	wood: "water", // 水生木
	fire: "wood", // 木生火
	earth: "fire", // 火生土
	metal: "earth", // 土生金
	water: "metal", // 金生水
};

export const ELEMENT_CONTROL: Record<Element, Element> = {
	wood: "earth", // 木克土
	fire: "metal", // 火克金
	earth: "water", // 土克水
	metal: "wood", // 金克木
	water: "fire", // 水克火
};

export const ELEMENT_CONTROLLED_BY: Record<Element, Element> = {
	wood: "metal", // 金克木
	fire: "water", // 水克火
	earth: "wood", // 木克土
	metal: "fire", // 火克金
	water: "earth", // 土克水
};

/**
 * 八宫对应的五行（用于确定"我"）
 */
export const PALACE_TO_ELEMENT: Record<PalaceId, Element> = {
	qian: "metal",
	kun: "earth",
	zhen: "wood",
	xun: "wood",
	kan: "water",
	li: "fire",
	gen: "earth",
	dui: "metal",
};

/**
 * 六亲名称
 */
export const SIX_RELATION_LABELS: Record<SixRelation, string> = {
	parent: "父母",
	sibling: "兄弟",
	offspring: "子孙",
	wealth: "妻财",
	officer: "官鬼",
};

/**
 * 六亲对应的事项（用于断卦）
 */
export const RELATION_MEANINGS: Record<SixRelation, string[]> = {
	parent: ["文书", "证件", "房屋", "车辆", "父母", "长辈", "师长", "保护", "庇护"],
	sibling: ["兄弟", "姐妹", "朋友", "同事", "竞争对手", "阻力", "破财", "劫财"],
	offspring: ["子女", "晚辈", "学生", "下属", "福神", "解忧", "消灾", "制官"],
	wealth: ["钱财", "妻子", "女友", "财产", "工资", "利润", "收入", "女性"],
	officer: ["官职", "丈夫", "男友", "上司", "疾病", "灾祸", "压力", "男性"],
};

/**
 * 根据宫位五行和爻五行判断六亲
 * @param palaceElement 宫位五行（我）
 * @param yaoElement 爻的五行（目标）
 * @returns 六亲类型
 */
export function getSixRelation(palaceElement: Element, yaoElement: Element): SixRelation {
	// 同我者为兄弟
	if (yaoElement === palaceElement) {
		return "sibling";
	}

	// 生我者为父母
	if (ELEMENT_GENERATED_BY[palaceElement] === yaoElement) {
		return "parent";
	}

	// 我生者为子孙
	if (ELEMENT_GENERATE[palaceElement] === yaoElement) {
		return "offspring";
	}

	// 我克者为妻财
	if (ELEMENT_CONTROL[palaceElement] === yaoElement) {
		return "wealth";
	}

	// 克我者为官鬼
	if (ELEMENT_CONTROLLED_BY[palaceElement] === yaoElement) {
		return "officer";
	}

	// 默认返回兄弟（理论上不应该走到这里）
	return "sibling";
}

/**
 * 根据宫位ID和爻五行判断六亲
 * @param palace 宫位ID
 * @param yaoElement 爻的五行
 * @returns 六亲类型
 */
export function getRelationByPalace(palace: PalaceId, yaoElement: Element): SixRelation {
	const palaceElement = PALACE_TO_ELEMENT[palace];
	return getSixRelation(palaceElement, yaoElement);
}

/**
 * 获取六亲的中文名称
 * @param relation 六亲类型
 */
export function getRelationLabel(relation: SixRelation): string {
	return SIX_RELATION_LABELS[relation];
}

/**
 * 获取六亲对应的事项解释
 * @param relation 六亲类型
 */
export function getRelationMeanings(relation: SixRelation): string[] {
	return RELATION_MEANINGS[relation];
}

/**
 * 六亲完整对照表
 * 用于快速查找，key格式为 "宫位五行-爻五行"
 */
export const RELATION_LOOKUP_TABLE: Record<string, SixRelation> = {};

// 初始化查找表
const elements: Element[] = ["wood", "fire", "earth", "metal", "water"];
for (const palace of elements) {
	for (const yao of elements) {
		const key = `${palace}-${yao}`;
		RELATION_LOOKUP_TABLE[key] = getSixRelation(palace, yao);
	}
}

/**
 * 快速查找六亲
 * @param palaceElement 宫位五行
 * @param yaoElement 爻五行
 */
export function lookupRelation(palaceElement: Element, yaoElement: Element): SixRelation {
	const key = `${palaceElement}-${yaoElement}`;
	const relation = RELATION_LOOKUP_TABLE[key];
	if (relation === undefined) {
		throw new Error(`Missing relation for ${palaceElement}-${yaoElement}`);
	}
	return relation;
}
