import { BRANCHES, STEMS } from "@iching/core";
import type { KongWangResult } from "../types.ts";

/**
 * 计算空亡（以日干支六十甲子六旬为准）
 * @param dayGanZhi 例：甲辰
 */
export function calculateKongWang(dayGanZhi: string): KongWangResult | undefined {
	if (!dayGanZhi || dayGanZhi.length < 2) return undefined;
	const stem = dayGanZhi.charAt(0);
	const branch = dayGanZhi.charAt(1);
	const stemIdx = STEMS.findIndex((name) => name === stem);
	const branchIdx = BRANCHES.findIndex((name) => name === branch);
	if (stemIdx < 0 || branchIdx < 0 || stemIdx % 2 !== branchIdx % 2) return undefined;

	const xunHeadBranchIdx = (branchIdx - stemIdx + 12) % 12;
	const voidBranches: [string, string] = [
		BRANCHES[(xunHeadBranchIdx + 10) % 12] ?? "戌",
		BRANCHES[(xunHeadBranchIdx + 11) % 12] ?? "亥",
	];
	return {
		stem,
		branch,
		voidBranches,
	};
}
