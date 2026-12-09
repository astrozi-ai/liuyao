import type { GuaShenResult, LiuyaoLine } from "../types.ts";

const SEQUENCE_YIN = ["午", "未", "申", "酉", "戌", "亥"] as const;
const SEQUENCE_YANG = ["子", "丑", "寅", "卯", "辰", "巳"] as const;

/**
 * 按世爻阴阳与位置推算卦身
 * 规则：阴世从初爻起午→未→申→酉→戌→亥；阳世从初爻起子→丑→寅→卯→辰→巳。
 */
export function calculateGuaShen(lines: LiuyaoLine[]): GuaShenResult | undefined {
	const shiLine = lines.find((line) => line.isShiYao);
	if (!shiLine) return undefined;

	const sequence = shiLine.yinYang === "yin" ? SEQUENCE_YIN : SEQUENCE_YANG;
	const branch = sequence[shiLine.position - 1];
	if (!branch) return undefined;

	return {
		branch,
		position: shiLine.position,
		yinYang: shiLine.yinYang,
	};
}
