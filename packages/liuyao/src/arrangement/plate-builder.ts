/**
 * 六爻排盘整合模块
 *
 * 将起卦结果转换为完整的六爻排盘（LiuyaoPlate），包括：
 * - 纳甲干支
 * - 六亲装配
 * - 六神装配
 * - 世应位置
 * - 伏神判定
 */

import { deriveCalendarInfo } from "../calendar.ts";
import { BRANCH_ELEMENT, getHexagramNaJia } from "../data/najia-table.ts";
import { getPalaceInfo, PALACE_ELEMENT } from "../data/palace-table.ts";
import { calculateLiuyaoShensha } from "../data/shensha-lite.ts";
import { getSixRelation } from "../data/six-relations.ts";
import { getSixSpiritsForDay } from "../data/six-spirits.ts";
import type { DivinationResult, Element, LiuyaoLine, LiuyaoPlate } from "../types.ts";
import { calculateFuShen } from "./fu-shen.ts";
import { calculateGuaShen } from "./gua-shen.ts";
import { calculateKongWang } from "./kong-wang.ts";

/**
 * 从起卦结果构建完整的六爻排盘
 * @param divination 起卦结果
 * @param datetime 起卦时间，调用方必给（本包不读当前时间）
 * @param timeZone 起卦人时区（IANA 名称或 "+08:00"），调用方必给：客户端传设备时区，服务端传起卦人的时区，
 *   否则会按错的时区取月建日辰。
 */
export function buildLiuyaoPlate(
	divination: DivinationResult,
	datetime: Date,
	timeZone: string,
): LiuyaoPlate {
	const date = datetime;
	const calendar = deriveCalendarInfo(date, timeZone);

	// 获取本卦的宫位信息
	const palaceInfo = getPalaceInfo(divination.original.number);
	if (!palaceInfo) {
		throw new Error(`Palace info not found for hexagram ${divination.original.number}`);
	}

	const palace = palaceInfo.palace;
	const palaceElement = PALACE_ELEMENT[palace] as Element;
	const shiYao = palaceInfo.shiYao;
	const yingYao = palaceInfo.yingYao;

	// 获取日干（用于配六神）
	const dayGanZhi = calendar.sexagenary.day;
	const dayStem = dayGanZhi.charAt(0);
	const dayBranch = dayGanZhi.charAt(1);

	// 获取月建（月支）
	const monthGanZhi = calendar.sexagenary.month;
	const monthStem = monthGanZhi.charAt(0);
	const monthBranch = monthGanZhi.charAt(1);
	const yearGanZhi = calendar.sexagenary.year;
	const yearStem = yearGanZhi.charAt(0);
	const yearBranch = yearGanZhi.charAt(1);

	// 获取纳甲信息
	const naJiaEntries = getHexagramNaJia(divination.lower.id, divination.upper.id);

	// 获取六神配置
	const spirits = getSixSpiritsForDay(dayStem);

	// 构建六爻详情
	const lines: LiuyaoLine[] = divination.lines.map((lineState, index) => {
		const position = index + 1;
		const naJia = naJiaEntries[index];
		if (naJia === undefined) {
			throw new Error(`Missing NaJia entry at index ${index}`);
		}
		const branchElement = BRANCH_ELEMENT[naJia.branch];
		if (branchElement === undefined) {
			throw new Error(`Missing element for branch ${naJia.branch}`);
		}
		const element = branchElement as Element;
		const relation = getSixRelation(palaceElement, element);
		const spirit = spirits[index];
		if (spirit === undefined) {
			throw new Error(`Missing spirit at index ${index}`);
		}

		return {
			position,
			yinYang: lineState.value === "yang" ? "yang" : "yin",
			isMoving: lineState.isMoving,
			stem: naJia.stem,
			branch: naJia.branch,
			element,
			relation,
			spirit,
			isShiYao: position === shiYao,
			isYingYao: position === yingYao,
		};
	});

	// 计算伏神
	const linesWithFuShen = calculateFuShen(lines, palace, palaceElement);

	// 计算空亡
	const kongWang = calculateKongWang(dayGanZhi);
	const guaShen = calculateGuaShen(linesWithFuShen);
	const shensha = calculateLiuyaoShensha({
		dayStem,
		dayBranch,
		yearStem,
		yearBranch,
		monthStem,
		monthBranch,
		lines: linesWithFuShen,
	});

	// 处理变卦
	let changedLines: LiuyaoLine[] | undefined;
	if (divination.changed) {
		const changedNaJia = getHexagramNaJia(divination.changed.lower, divination.changed.upper);

		changedLines = divination.lines.map((lineState, index) => {
			const position = index + 1;
			const naJia = changedNaJia[index];
			if (naJia === undefined) {
				throw new Error(`Missing changed NaJia entry at index ${index}`);
			}
			const branchElement = BRANCH_ELEMENT[naJia.branch];
			if (branchElement === undefined) {
				throw new Error(`Missing element for changed branch ${naJia.branch}`);
			}
			const element = branchElement as Element;
			const relation = getSixRelation(palaceElement, element);
			// 变卦六神与本卦相同
			const spirit = spirits[index];
			if (spirit === undefined) {
				throw new Error(`Missing spirit at index ${index} for changed lines`);
			}
			// 变卦后的阴阳
			const changedYinYang = lineState.isMoving
				? lineState.value === "yang"
					? "yin"
					: "yang"
				: lineState.value;

			return {
				position,
				yinYang: changedYinYang === "yang" ? "yang" : "yin",
				isMoving: false, // 变卦没有动爻
				stem: naJia.stem,
				branch: naJia.branch,
				element,
				relation,
				spirit,
				isShiYao: position === shiYao,
				isYingYao: position === yingYao,
			};
		});
	}

	return {
		method: divination.method,
		originalHexagram: divination.original,
		changedHexagram: divination.changed,
		lines: linesWithFuShen,
		changedLines,
		palace,
		shiYao,
		yingYao,
		calendar,
		dayGanZhi,
		monthBranch,
		kongWang,
		guaShen,
		shensha,
		datetime: date,
		question: divination.question,
		rawData: {
			calendar,
			divination: {
				method: divination.method,
				metadata: divination.metadata,
			},
		},
	};
}

/**
 * 快捷方式：从起卦方式直接生成完整排盘
 */
export { buildLiuyaoPlate as arrangePlate };
