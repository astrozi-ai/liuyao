/**
 * 纳甲表 (NaJia Table)
 *
 * 纳甲法是六爻占卜中给每一爻配上天干地支的方法。
 * 每个卦由上下两个经卦组成，每个经卦有固定的纳甲规则。
 *
 * 规则说明：
 * 1. 乾纳甲壬（乾卦：内卦纳甲，外卦纳壬）
 * 2. 坤纳乙癸（坤卦：内卦纳乙，外卦纳癸）
 * 3. 震巽纳庚辛（震纳庚，巽纳辛）
 * 4. 坎离纳戊己（坎纳戊，离纳己）
 * 5. 艮兑纳丙丁（艮纳丙，兑纳丁）
 */

import type { Element, NaJiaEntry, TrigramId } from "../types.ts";

/** 地支对应的五行 */
export const BRANCH_ELEMENT: Record<string, Element> = {
	子: "water",
	丑: "earth",
	寅: "wood",
	卯: "wood",
	辰: "earth",
	巳: "fire",
	午: "fire",
	未: "earth",
	申: "metal",
	酉: "metal",
	戌: "earth",
	亥: "water",
};

/**
 * 八卦纳甲表
 * 每个经卦配置6个爻的干支（从初爻到上爻）
 * position: 1=初爻, 2=二爻, 3=三爻, 4=四爻, 5=五爻, 6=上爻
 */
export interface NaJiaConfig {
	/** 经卦ID */
	trigram: TrigramId;
	/** 经卦名 */
	name: string;
	/** 内卦天干 */
	innerStem: string;
	/** 外卦天干 */
	outerStem: string;
	/** 内卦六爻地支（从初爻到三爻） */
	innerBranches: string[];
	/** 外卦六爻地支（从四爻到上爻） */
	outerBranches: string[];
}

/**
 * 八卦纳甲配置表
 *
 * 乾卦：内甲子寅辰，外壬午申戌
 * 坤卦：内乙未巳卯，外癸丑亥酉
 * 震卦：庚子寅辰，庚子寅辰（震纳庚，内外同）
 * 巽卦：辛丑亥酉，辛丑亥酉（巽纳辛，内外同）
 * 坎卦：戊寅辰午，戊寅辰午（坎纳戊，内外同）
 * 离卦：己卯丑亥，己卯丑亥（离纳己，内外同）
 * 艮卦：丙辰午申，丙辰午申（艮纳丙，内外同）
 * 兑卦：丁巳卯丑，丁巳卯丑（兑纳丁，内外同）
 */
export const NAJIA_CONFIG: Record<TrigramId, NaJiaConfig> = {
	qian: {
		trigram: "qian",
		name: "乾",
		innerStem: "甲",
		outerStem: "壬",
		innerBranches: ["子", "寅", "辰"], // 初九、九二、九三
		outerBranches: ["午", "申", "戌"], // 九四、九五、上九
	},
	kun: {
		trigram: "kun",
		name: "坤",
		innerStem: "乙",
		outerStem: "癸",
		innerBranches: ["未", "巳", "卯"], // 初六、六二、六三
		outerBranches: ["丑", "亥", "酉"], // 六四、六五、上六
	},
	zhen: {
		trigram: "zhen",
		name: "震",
		innerStem: "庚",
		outerStem: "庚",
		innerBranches: ["子", "寅", "辰"], // 阳顺排
		outerBranches: ["午", "申", "戌"],
	},
	xun: {
		trigram: "xun",
		name: "巽",
		innerStem: "辛",
		outerStem: "辛",
		innerBranches: ["丑", "亥", "酉"], // 阴逆排
		outerBranches: ["未", "巳", "卯"],
	},
	kan: {
		trigram: "kan",
		name: "坎",
		innerStem: "戊",
		outerStem: "戊",
		innerBranches: ["寅", "辰", "午"], // 阳顺排
		outerBranches: ["申", "戌", "子"],
	},
	li: {
		trigram: "li",
		name: "离",
		innerStem: "己",
		outerStem: "己",
		innerBranches: ["卯", "丑", "亥"], // 阴逆排
		outerBranches: ["酉", "未", "巳"],
	},
	gen: {
		trigram: "gen",
		name: "艮",
		innerStem: "丙",
		outerStem: "丙",
		innerBranches: ["辰", "午", "申"], // 阳顺排
		outerBranches: ["戌", "子", "寅"],
	},
	dui: {
		trigram: "dui",
		name: "兑",
		innerStem: "丁",
		outerStem: "丁",
		innerBranches: ["巳", "卯", "丑"], // 阴逆排
		outerBranches: ["亥", "酉", "未"],
	},
};

/**
 * 获取一爻的纳甲信息
 * @param trigram 经卦ID
 * @param position 爻位（1-6）
 * @param isInner 是否为内卦（下卦）
 * @returns 纳甲信息（天干、地支、五行）
 */
export function getNaJia(
	trigram: TrigramId,
	position: number,
	isInner: boolean,
): { stem: string; branch: string; element: Element } {
	const config = NAJIA_CONFIG[trigram];

	let stem: string;
	let branch: string;

	if (isInner) {
		// 内卦（1-3爻）
		stem = config.innerStem;
		const b = config.innerBranches[position - 1];
		if (b === undefined) {
			throw new Error(`Missing inner branch at position ${position} for trigram ${trigram}`);
		}
		branch = b;
	} else {
		// 外卦（4-6爻）
		stem = config.outerStem;
		const b = config.outerBranches[position - 4];
		if (b === undefined) {
			throw new Error(`Missing outer branch at position ${position} for trigram ${trigram}`);
		}
		branch = b;
	}

	const element = BRANCH_ELEMENT[branch];
	if (element === undefined) {
		throw new Error(`Missing element for branch ${branch}`);
	}

	return { stem, branch, element };
}

/**
 * 获取整个卦的纳甲信息
 * @param lowerTrigram 下卦（内卦）ID
 * @param upperTrigram 上卦（外卦）ID
 * @returns 六爻的纳甲信息数组
 */
export function getHexagramNaJia(lowerTrigram: TrigramId, upperTrigram: TrigramId): NaJiaEntry[] {
	const najiaLines: NaJiaEntry[] = [];

	// 内卦（1-3爻）
	for (let i = 1; i <= 3; i++) {
		const naJia = getNaJia(lowerTrigram, i, true);
		najiaLines.push({
			stem: naJia.stem,
			branch: naJia.branch,
		});
	}

	// 外卦（4-6爻）
	for (let i = 4; i <= 6; i++) {
		const naJia = getNaJia(upperTrigram, i, false);
		najiaLines.push({
			stem: naJia.stem,
			branch: naJia.branch,
		});
	}

	return najiaLines;
}

/**
 * 获取完整的纳甲爻信息（含五行）
 * @param lowerTrigram 下卦（内卦）ID
 * @param upperTrigram 上卦（外卦）ID
 * @returns 六爻的完整纳甲信息
 */
export function getFullNaJia(
	lowerTrigram: TrigramId,
	upperTrigram: TrigramId,
): Array<{ position: number; stem: string; branch: string; element: Element }> {
	const fullNajiaInfo: Array<{ position: number; stem: string; branch: string; element: Element }> =
		[];

	// 内卦（1-3爻）
	for (let i = 1; i <= 3; i++) {
		const naJia = getNaJia(lowerTrigram, i, true);
		fullNajiaInfo.push({
			position: i,
			stem: naJia.stem,
			branch: naJia.branch,
			element: naJia.element,
		});
	}

	// 外卦（4-6爻）
	for (let i = 4; i <= 6; i++) {
		const naJia = getNaJia(upperTrigram, i, false);
		fullNajiaInfo.push({
			position: i,
			stem: naJia.stem,
			branch: naJia.branch,
			element: naJia.element,
		});
	}

	return fullNajiaInfo;
}
