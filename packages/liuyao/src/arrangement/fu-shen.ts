/**
 * 伏神计算模块
 *
 * 伏神是六爻中的隐藏神，当本卦六亲不全时，
 * 需要从本宫卦（八纯卦）中找出缺失的六亲作为伏神。
 *
 * 规则：
 * 1. 检查本卦的六亲是否齐全（父母、兄弟、子孙、妻财、官鬼）
 * 2. 找出缺失的六亲
 * 3. 从本宫的八纯卦中，找到对应六亲的爻作为伏神
 * 4. 伏神安于本卦中缺亲的爻位（飞神）之下
 */

import { BRANCH_ELEMENT, NAJIA_CONFIG } from "../data/najia-table.ts";
import { getSixRelation } from "../data/six-relations.ts";
import type { Element, LiuyaoLine, PalaceId, SixRelation } from "../types.ts";

/**
 * 八纯卦对应的经卦ID
 */
const PALACE_TO_TRIGRAM: Record<PalaceId, string> = {
	qian: "qian",
	kun: "kun",
	zhen: "zhen",
	xun: "xun",
	kan: "kan",
	li: "li",
	gen: "gen",
	dui: "dui",
};

/**
 * 获取本宫八纯卦的六爻纳甲信息
 */
function getPureHexagramNaJia(
	palace: PalaceId,
): Array<{ stem: string; branch: string; element: Element }> {
	const trigramId = PALACE_TO_TRIGRAM[palace];
	const config = NAJIA_CONFIG[trigramId as keyof typeof NAJIA_CONFIG];

	const fuShenLines: Array<{ stem: string; branch: string; element: Element }> = [];

	// 内卦（1-3爻）
	for (let i = 0; i < 3; i++) {
		const branch = config.innerBranches[i];
		if (branch === undefined) {
			throw new Error(`Missing inner branch at index ${i} for palace ${palace}`);
		}
		const element = BRANCH_ELEMENT[branch];
		if (element === undefined) {
			throw new Error(`Missing element for branch ${branch}`);
		}
		fuShenLines.push({
			stem: config.innerStem,
			branch,
			element: element as Element,
		});
	}

	// 外卦（4-6爻）
	for (let i = 0; i < 3; i++) {
		const branch = config.outerBranches[i];
		if (branch === undefined) {
			throw new Error(`Missing outer branch at index ${i} for palace ${palace}`);
		}
		const element = BRANCH_ELEMENT[branch];
		if (element === undefined) {
			throw new Error(`Missing element for branch ${branch}`);
		}
		fuShenLines.push({
			stem: config.outerStem,
			branch,
			element: element as Element,
		});
	}

	return fuShenLines;
}

/**
 * 计算伏神并装配到爻中
 * @param lines 本卦六爻
 * @param palace 本卦所属宫位
 * @param palaceElement 宫位五行
 * @returns 装配伏神后的六爻
 */
export function calculateFuShen(
	lines: LiuyaoLine[],
	palace: PalaceId,
	palaceElement: Element,
): LiuyaoLine[] {
	// 统计本卦中出现的六亲
	const presentRelations = new Set<SixRelation>();
	lines.forEach((line) => {
		presentRelations.add(line.relation);
	});

	// 所有六亲
	const allRelations: SixRelation[] = ["parent", "sibling", "offspring", "wealth", "officer"];

	// 找出缺失的六亲
	const missingRelations = allRelations.filter((r) => !presentRelations.has(r));

	// 如果六亲齐全，直接返回
	if (missingRelations.length === 0) {
		return lines;
	}

	// 获取本宫八纯卦的纳甲信息
	const pureNaJia = getPureHexagramNaJia(palace);

	// 为八纯卦的每一爻计算六亲
	const pureLines = pureNaJia.map((naJia, index) => ({
		position: index + 1,
		...naJia,
		relation: getSixRelation(palaceElement, naJia.element),
	}));

	// 为每个缺失的六亲找到伏神
	const fuShenMap = new Map<SixRelation, { stem: string; branch: string; element: Element }>();

	for (const missing of missingRelations) {
		// 从八纯卦中找到该六亲
		const fuShenLine = pureLines.find((l) => l.relation === missing);
		if (fuShenLine) {
			fuShenMap.set(missing, {
				stem: fuShenLine.stem,
				branch: fuShenLine.branch,
				element: fuShenLine.element,
			});
		}
	}

	// 装配伏神：伏神安于本卦中与其六亲相同的爻位下
	// 但如果本卦没有该六亲，则需要找飞神位置
	// 飞神是本卦中用于"承载"伏神的爻
	// 传统上，伏神藏于世爻或与用神相关的爻下

	// 简化处理：将伏神安于八纯卦中对应位置的爻下
	return lines.map((line, index) => {
		// 检查本宫八纯卦在这个位置的六亲
		const pureLine = pureLines[index];
		if (pureLine === undefined) {
			throw new Error(`Missing pure line at index ${index} for palace ${palace}`);
		}

		// 如果这个位置在八纯卦中的六亲是缺失的，且本卦这个位置不是该六亲
		// 则这个位置需要安伏神
		if (missingRelations.includes(pureLine.relation) && line.relation !== pureLine.relation) {
			const fuShen = fuShenMap.get(pureLine.relation);
			if (fuShen) {
				return {
					...line,
					fuShen: {
						stem: fuShen.stem,
						branch: fuShen.branch,
						element: fuShen.element,
						relation: pureLine.relation,
					},
				};
			}
		}

		return line;
	});
}

/**
 * 检查本卦是否六亲齐全
 * @param lines 六爻
 * @returns 是否齐全
 */
export function hasAllRelations(lines: LiuyaoLine[]): boolean {
	const relations = new Set(lines.map((l) => l.relation));
	return relations.size === 5;
}

/**
 * 获取缺失的六亲列表
 * @param lines 六爻
 * @returns 缺失的六亲
 */
export function getMissingRelations(lines: LiuyaoLine[]): SixRelation[] {
	const present = new Set(lines.map((l) => l.relation));
	const all: SixRelation[] = ["parent", "sibling", "offspring", "wealth", "officer"];
	return all.filter((r) => !present.has(r));
}
