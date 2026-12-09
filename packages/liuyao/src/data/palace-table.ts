/**
 * 八宫归属表与世应表
 *
 * 六爻64卦按八宫归属，每宫8卦：
 * 本宫卦 → 一世卦 → 二世卦 → 三世卦 → 四世卦 → 五世卦 → 游魂卦 → 归魂卦
 *
 * 世应规则：
 * - 本宫卦：世爻在六爻，应爻在三爻
 * - 一世卦：世爻在初爻，应爻在四爻
 * - 二世卦：世爻在二爻，应爻在五爻
 * - 三世卦：世爻在三爻，应爻在上爻
 * - 四世卦：世爻在四爻，应爻在初爻
 * - 五世卦：世爻在五爻，应爻在二爻
 * - 游魂卦：世爻在四爻，应爻在初爻
 * - 归魂卦：世爻在三爻，应爻在上爻
 */

import type { PalaceHexagram, PalaceId } from "../types.ts";

/** 世应位置配置（按卦序：本宫、一世、二世、三世、四世、五世、游魂、归魂） */
export const WORLD_RESPONSE_POSITIONS: Array<{
	order: number;
	shiYao: number;
	yingYao: number;
	name: string;
}> = [
	{ order: 1, shiYao: 6, yingYao: 3, name: "本宫卦" },
	{ order: 2, shiYao: 1, yingYao: 4, name: "一世卦" },
	{ order: 3, shiYao: 2, yingYao: 5, name: "二世卦" },
	{ order: 4, shiYao: 3, yingYao: 6, name: "三世卦" },
	{ order: 5, shiYao: 4, yingYao: 1, name: "四世卦" },
	{ order: 6, shiYao: 5, yingYao: 2, name: "五世卦" },
	{ order: 7, shiYao: 4, yingYao: 1, name: "游魂卦" },
	{ order: 8, shiYao: 3, yingYao: 6, name: "归魂卦" },
];

/**
 * 八宫64卦归属表
 *
 * 每宫包含8个卦：
 * 1. 本宫卦（八纯卦）
 * 2-6. 一世至五世卦（逐爻变化）
 * 7. 游魂卦（五世卦的四爻变回）
 * 8. 归魂卦（游魂卦的内卦变回本宫）
 */
export const PALACE_HEXAGRAMS: PalaceHexagram[] = [
	// ========== 乾宫 ==========
	{ number: 1, name: "乾", palace: "qian", order: 1, shiYao: 6, yingYao: 3 }, // 乾为天（本宫）
	{ number: 44, name: "姤", palace: "qian", order: 2, shiYao: 1, yingYao: 4 }, // 天风姤（一世）
	{ number: 33, name: "遯", palace: "qian", order: 3, shiYao: 2, yingYao: 5 }, // 天山遯（二世）
	{ number: 12, name: "否", palace: "qian", order: 4, shiYao: 3, yingYao: 6 }, // 天地否（三世）
	{ number: 20, name: "观", palace: "qian", order: 5, shiYao: 4, yingYao: 1 }, // 风地观（四世）
	{ number: 23, name: "剥", palace: "qian", order: 6, shiYao: 5, yingYao: 2 }, // 山地剥（五世）
	{ number: 35, name: "晋", palace: "qian", order: 7, shiYao: 4, yingYao: 1 }, // 火地晋（游魂）
	{ number: 14, name: "大有", palace: "qian", order: 8, shiYao: 3, yingYao: 6 }, // 火天大有（归魂）

	// ========== 坤宫 ==========
	{ number: 2, name: "坤", palace: "kun", order: 1, shiYao: 6, yingYao: 3 }, // 坤为地（本宫）
	{ number: 24, name: "复", palace: "kun", order: 2, shiYao: 1, yingYao: 4 }, // 地雷复（一世）
	{ number: 19, name: "临", palace: "kun", order: 3, shiYao: 2, yingYao: 5 }, // 地泽临（二世）
	{ number: 11, name: "泰", palace: "kun", order: 4, shiYao: 3, yingYao: 6 }, // 地天泰（三世）
	{ number: 34, name: "大壮", palace: "kun", order: 5, shiYao: 4, yingYao: 1 }, // 雷天大壮（四世）
	{ number: 43, name: "夬", palace: "kun", order: 6, shiYao: 5, yingYao: 2 }, // 泽天夬（五世）
	{ number: 5, name: "需", palace: "kun", order: 7, shiYao: 4, yingYao: 1 }, // 水天需（游魂）
	{ number: 8, name: "比", palace: "kun", order: 8, shiYao: 3, yingYao: 6 }, // 水地比（归魂）

	// ========== 震宫 ==========
	{ number: 51, name: "震", palace: "zhen", order: 1, shiYao: 6, yingYao: 3 }, // 震为雷（本宫）
	{ number: 16, name: "豫", palace: "zhen", order: 2, shiYao: 1, yingYao: 4 }, // 雷地豫（一世）
	{ number: 40, name: "解", palace: "zhen", order: 3, shiYao: 2, yingYao: 5 }, // 雷水解（二世）
	{ number: 32, name: "恒", palace: "zhen", order: 4, shiYao: 3, yingYao: 6 }, // 雷风恒（三世）
	{ number: 46, name: "升", palace: "zhen", order: 5, shiYao: 4, yingYao: 1 }, // 地风升（四世）
	{ number: 48, name: "井", palace: "zhen", order: 6, shiYao: 5, yingYao: 2 }, // 水风井（五世）
	{ number: 28, name: "大过", palace: "zhen", order: 7, shiYao: 4, yingYao: 1 }, // 泽风大过（游魂）
	{ number: 17, name: "随", palace: "zhen", order: 8, shiYao: 3, yingYao: 6 }, // 泽雷随（归魂）

	// ========== 巽宫 ==========
	{ number: 57, name: "巽", palace: "xun", order: 1, shiYao: 6, yingYao: 3 }, // 巽为风（本宫）
	{ number: 9, name: "小畜", palace: "xun", order: 2, shiYao: 1, yingYao: 4 }, // 风天小畜（一世）
	{ number: 37, name: "家人", palace: "xun", order: 3, shiYao: 2, yingYao: 5 }, // 风火家人（二世）
	{ number: 42, name: "益", palace: "xun", order: 4, shiYao: 3, yingYao: 6 }, // 风雷益（三世）
	{ number: 25, name: "无妄", palace: "xun", order: 5, shiYao: 4, yingYao: 1 }, // 天雷无妄（四世）
	{ number: 21, name: "噬嗑", palace: "xun", order: 6, shiYao: 5, yingYao: 2 }, // 火雷噬嗑（五世）
	{ number: 27, name: "颐", palace: "xun", order: 7, shiYao: 4, yingYao: 1 }, // 山雷颐（游魂）
	{ number: 18, name: "蛊", palace: "xun", order: 8, shiYao: 3, yingYao: 6 }, // 山风蛊（归魂）

	// ========== 坎宫 ==========
	{ number: 29, name: "坎", palace: "kan", order: 1, shiYao: 6, yingYao: 3 }, // 坎为水（本宫）
	{ number: 60, name: "节", palace: "kan", order: 2, shiYao: 1, yingYao: 4 }, // 水泽节（一世）
	{ number: 3, name: "屯", palace: "kan", order: 3, shiYao: 2, yingYao: 5 }, // 水雷屯（二世）
	{ number: 63, name: "既济", palace: "kan", order: 4, shiYao: 3, yingYao: 6 }, // 水火既济（三世）
	{ number: 49, name: "革", palace: "kan", order: 5, shiYao: 4, yingYao: 1 }, // 泽火革（四世）
	{ number: 55, name: "丰", palace: "kan", order: 6, shiYao: 5, yingYao: 2 }, // 雷火丰（五世）
	{ number: 36, name: "明夷", palace: "kan", order: 7, shiYao: 4, yingYao: 1 }, // 地火明夷（游魂）
	{ number: 7, name: "师", palace: "kan", order: 8, shiYao: 3, yingYao: 6 }, // 地水师（归魂）

	// ========== 离宫 ==========
	{ number: 30, name: "离", palace: "li", order: 1, shiYao: 6, yingYao: 3 }, // 离为火（本宫）
	{ number: 56, name: "旅", palace: "li", order: 2, shiYao: 1, yingYao: 4 }, // 火山旅（一世）
	{ number: 50, name: "鼎", palace: "li", order: 3, shiYao: 2, yingYao: 5 }, // 火风鼎（二世）
	{ number: 64, name: "未济", palace: "li", order: 4, shiYao: 3, yingYao: 6 }, // 火水未济（三世）
	{ number: 4, name: "蒙", palace: "li", order: 5, shiYao: 4, yingYao: 1 }, // 山水蒙（四世）
	{ number: 59, name: "涣", palace: "li", order: 6, shiYao: 5, yingYao: 2 }, // 风水涣（五世）
	{ number: 6, name: "讼", palace: "li", order: 7, shiYao: 4, yingYao: 1 }, // 天水讼（游魂）
	{ number: 13, name: "同人", palace: "li", order: 8, shiYao: 3, yingYao: 6 }, // 天火同人（归魂）

	// ========== 艮宫 ==========
	{ number: 52, name: "艮", palace: "gen", order: 1, shiYao: 6, yingYao: 3 }, // 艮为山（本宫）
	{ number: 22, name: "贲", palace: "gen", order: 2, shiYao: 1, yingYao: 4 }, // 山火贲（一世）
	{ number: 26, name: "大畜", palace: "gen", order: 3, shiYao: 2, yingYao: 5 }, // 山天大畜（二世）
	{ number: 41, name: "损", palace: "gen", order: 4, shiYao: 3, yingYao: 6 }, // 山泽损（三世）
	{ number: 38, name: "睽", palace: "gen", order: 5, shiYao: 4, yingYao: 1 }, // 火泽睽（四世）
	{ number: 10, name: "履", palace: "gen", order: 6, shiYao: 5, yingYao: 2 }, // 天泽履（五世）
	{ number: 61, name: "中孚", palace: "gen", order: 7, shiYao: 4, yingYao: 1 }, // 风泽中孚（游魂）
	{ number: 53, name: "渐", palace: "gen", order: 8, shiYao: 3, yingYao: 6 }, // 风山渐（归魂）

	// ========== 兑宫 ==========
	{ number: 58, name: "兑", palace: "dui", order: 1, shiYao: 6, yingYao: 3 }, // 兑为泽（本宫）
	{ number: 47, name: "困", palace: "dui", order: 2, shiYao: 1, yingYao: 4 }, // 泽水困（一世）
	{ number: 45, name: "萃", palace: "dui", order: 3, shiYao: 2, yingYao: 5 }, // 泽地萃（二世）
	{ number: 31, name: "咸", palace: "dui", order: 4, shiYao: 3, yingYao: 6 }, // 泽山咸（三世）
	{ number: 39, name: "蹇", palace: "dui", order: 5, shiYao: 4, yingYao: 1 }, // 水山蹇（四世）
	{ number: 15, name: "谦", palace: "dui", order: 6, shiYao: 5, yingYao: 2 }, // 地山谦（五世）
	{ number: 62, name: "小过", palace: "dui", order: 7, shiYao: 4, yingYao: 1 }, // 雷山小过（游魂）
	{ number: 54, name: "归妹", palace: "dui", order: 8, shiYao: 3, yingYao: 6 }, // 雷泽归妹（归魂）
];

/** 八宫名称 */
export const PALACE_NAMES: Record<PalaceId, string> = {
	qian: "乾宫",
	kun: "坤宫",
	zhen: "震宫",
	xun: "巽宫",
	kan: "坎宫",
	li: "离宫",
	gen: "艮宫",
	dui: "兑宫",
};

/** 八宫对应的五行 */
export const PALACE_ELEMENT: Record<PalaceId, string> = {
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
 * 根据卦号获取八宫归属信息
 * @param hexagramNumber 卦序号 (1-64)
 */
export function getPalaceInfo(hexagramNumber: number): PalaceHexagram | undefined {
	return PALACE_HEXAGRAMS.find((h) => h.number === hexagramNumber);
}

/**
 * 根据卦号获取世应位置
 * @param hexagramNumber 卦序号 (1-64)
 */
export function getWorldResponse(
	hexagramNumber: number,
): { shiYao: number; yingYao: number } | undefined {
	const info = getPalaceInfo(hexagramNumber);
	if (!info) return undefined;
	return { shiYao: info.shiYao, yingYao: info.yingYao };
}

/**
 * 获取某宫的所有卦
 * @param palace 宫位ID
 */
export function getHexagramsByPalace(palace: PalaceId): PalaceHexagram[] {
	return PALACE_HEXAGRAMS.filter((h) => h.palace === palace);
}

/**
 * 获取卦的宫位名称
 * @param hexagramNumber 卦序号 (1-64)
 */
export function getPalaceName(hexagramNumber: number): string | undefined {
	const info = getPalaceInfo(hexagramNumber);
	if (!info) return undefined;
	return PALACE_NAMES[info.palace];
}

/**
 * 获取卦的完整宫位标签
 * @param hexagramNumber 卦序号 (1-64)
 * @returns 完整标签：如「兑宫一世卦」「坎宫归魂卦」
 */
export function getHexagramPalaceLabel(hexagramNumber: number): string {
	const info = getPalaceInfo(hexagramNumber);
	if (!info) return "";
	const palaceName = PALACE_NAMES[info.palace];
	const orderName = WORLD_RESPONSE_POSITIONS[info.order - 1]?.name ?? "";
	return `${palaceName}${orderName}`;
}

// ============================================================
// 六冲卦 / 六合卦 判定
// ============================================================

/**
 * 六冲卦（共10卦）
 *
 * 特性：主离散、分开、冲突、不和、变化、变动、不稳、激烈、不安定、走动、快速
 *
 * 包含：
 * - 八纯卦（各宫本宫卦，世爻在上爻）
 * - 雷天大壮（坤宫四世卦）
 * - 天雷无妄（巽宫四世卦）
 */
export const LIUCHONG_HEXAGRAMS: number[] = [
	// 八纯卦
	1, // 乾为天
	2, // 坤为地
	51, // 震为雷
	57, // 巽为风
	29, // 坎为水
	30, // 离为火
	52, // 艮为山
	58, // 兑为泽
	// 另加两卦
	34, // 雷天大壮
	25, // 天雷无妄
];

/**
 * 六合卦（共8卦）
 *
 * 特性：主和谐、合作、和气、同意、稳定、难以变化、关系融洽、慢、纠缠
 *
 * 包含：
 * - 八纯卦初爻变的六卦（世爻都在初爻）
 * - 地天泰、天地否
 */
export const LIUHE_HEXAGRAMS: number[] = [
	// 八纯卦初爻变（一世卦）
	24, // 地雷复（坤宫一世）
	16, // 雷地豫（震宫一世）
	60, // 水泽节（坎宫一世）
	47, // 泽水困（兑宫一世）
	22, // 山火贲（艮宫一世）
	56, // 火山旅（离宫一世）
	// 另加两卦
	11, // 地天泰
	12, // 天地否
];

/** 卦的特殊类型 */
export type HexagramSpecialType = "liuchong" | "liuhe" | "youhun" | "guihun" | "normal";

/**
 * 判断卦的特殊类型
 * @param hexagramNumber 卦序号 (1-64)
 * @returns 特殊类型：六冲、六合、游魂、归魂、普通
 */
export function getHexagramSpecialType(hexagramNumber: number): HexagramSpecialType {
	// Priority: 六冲 > 六合 > 游魂 > 归魂 > 普通
	// Note: 六冲和六合不会与游魂/归魂重叠（八纯卦是本宫卦order=1，游魂order=7，归魂order=8）

	if (LIUCHONG_HEXAGRAMS.includes(hexagramNumber)) {
		return "liuchong";
	}

	if (LIUHE_HEXAGRAMS.includes(hexagramNumber)) {
		return "liuhe";
	}

	const info = getPalaceInfo(hexagramNumber);
	if (info) {
		if (info.order === 7) return "youhun";
		if (info.order === 8) return "guihun";
	}

	return "normal";
}

/**
 * 获取卦的显示标签（用于UI显示）
 * @param hexagramNumber 卦序号 (1-64)
 * @returns 标签文字：六冲、六合、游魂、归魂、或宫位名称
 */
export function getHexagramLabel(hexagramNumber: number): string {
	const specialType = getHexagramSpecialType(hexagramNumber);

	switch (specialType) {
		case "liuchong":
			return "六冲";
		case "liuhe":
			return "六合";
		case "youhun":
			return "游魂";
		case "guihun":
			return "归魂";
		default:
			return getPalaceName(hexagramNumber) || "";
	}
}

/**
 * 获取卦的附加标签（独立于八宫序名）
 * @param hexagramNumber 卦序号 (1-64)
 * @returns 标签文字：六冲、六合，或空字符串
 */
export function getHexagramSpecialBadgeLabel(hexagramNumber: number): string {
	const specialType = getHexagramSpecialType(hexagramNumber);

	switch (specialType) {
		case "liuchong":
			return "六冲";
		case "liuhe":
			return "六合";
		default:
			return "";
	}
}

/**
 * 判断是否为六冲卦
 */
export function isLiuchong(hexagramNumber: number): boolean {
	return LIUCHONG_HEXAGRAMS.includes(hexagramNumber);
}

/**
 * 判断是否为六合卦
 */
export function isLiuhe(hexagramNumber: number): boolean {
	return LIUHE_HEXAGRAMS.includes(hexagramNumber);
}

/**
 * 判断是否为游魂卦
 */
export function isYouhun(hexagramNumber: number): boolean {
	const info = getPalaceInfo(hexagramNumber);
	return info?.order === 7;
}

/**
 * 判断是否为归魂卦
 */
export function isGuihun(hexagramNumber: number): boolean {
	const info = getPalaceInfo(hexagramNumber);
	return info?.order === 8;
}
