import { BRANCHES, type BranchName } from "@iching/core";
import { TRIGRAMS } from "@iching/core/yijing";
import { deriveCalendarInfo } from "./calendar.ts";
import {
	buildLinesFromTrigrams,
	buildResultPayload,
	getHexagramByName,
	getHexagramByNumber,
	getTrigramByOrdinal,
	normalizeModulo,
} from "./hexagram-utils.ts";
import { isoOffsetOf } from "./time-zone.ts";
import type {
	DivinationRequest,
	DivinationResult,
	LineState,
	LineValue,
	ManualYaoInput,
	MovingLineValue,
} from "./types.ts";

const MOVING_VALUES: MovingLineValue[] = [6, 7, 8, 9];

const throwToLine = (value: number, position: number): LineState => {
	if (!MOVING_VALUES.includes(value as MovingLineValue)) {
		throw new Error(`Invalid throw value ${value}. Expected one of ${MOVING_VALUES.join(", ")}.`);
	}

	const isMoving = value === 6 || value === 9;
	const lineValue: LineValue = value === 6 || value === 8 ? "yin" : "yang";

	return {
		position,
		value: lineValue,
		isMoving,
		raw: value as MovingLineValue,
	};
};

const reduceThrows = (throws: number[]): number[] => {
	if (
		throws.length === 6 &&
		throws.every((value) => MOVING_VALUES.includes(value as MovingLineValue))
	) {
		return throws;
	}

	if (throws.length === 18 && throws.every((value) => value === 2 || value === 3)) {
		const sums: number[] = [];
		for (let index = 0; index < 18; index += 3) {
			const a = throws[index];
			const b = throws[index + 1];
			const c = throws[index + 2];
			if (a === undefined || b === undefined || c === undefined) {
				throw new Error(`Invalid throw values at index ${index}`);
			}
			sums.push(a + b + c);
		}
		return sums;
	}

	throw new Error("Coin method expects 6 summed throws (6-9) or 18 raw coin values (2 or 3).");
};

const buildLinesFromThrows = (throws: number[]): LineState[] => {
	const sums = reduceThrows(throws);
	return sums.map((value, index) => throwToLine(value, index + 1));
};

export const divineByCoins = (params: {
	throws: number[];
	question?: string;
}): DivinationResult => {
	const lines = buildLinesFromThrows(params.throws);
	return buildResultPayload("coins", lines, params.question, { throws: params.throws });
};

export const divineByYarrow = (params: {
	stalks: number[];
	question?: string;
}): DivinationResult => {
	const { stalks, question } = params;
	if (!stalks || stalks.length !== 6) {
		throw new Error("Yarrow method requires 6 line values (6-9) derived from蓍草法。");
	}
	const lines = buildLinesFromThrows(stalks);
	return buildResultPayload("yarrow", lines, question, { stalks });
};

export const divineByNumbers = (params: {
	numbers: number[];
	question?: string;
}): DivinationResult => {
	const { numbers, question } = params;
	if (!numbers || numbers.length < 2) {
		throw new Error("Number method requires at least two numbers.");
	}

	const [upperSeed, lowerSeed, ...rest] = numbers;
	if (upperSeed === undefined || lowerSeed === undefined) {
		throw new Error("Number method requires at least two valid numbers.");
	}
	const upper = getTrigramByOrdinal(normalizeModulo(upperSeed, 8));
	const lower = getTrigramByOrdinal(normalizeModulo(lowerSeed, 8));
	const movingLine = normalizeModulo(
		numbers.reduce((total, value) => total + value, 0),
		6,
	);

	const lines = buildLinesFromTrigrams(lower.id, upper.id, movingLine);

	return buildResultPayload("numbers", lines, question, { numbers, rest });
};

/** 地支数：子一至亥十二。 */
const branchOrdinal = (branch: BranchName): number => BRANCHES.indexOf(branch) + 1;

/**
 * 时间起卦（《梅花易數》卷一「年月日時起例」）：年支数、农历月数、日数之和除 8 取上卦，再加时支数除 8 取下卦，
 * 年月日时总数除 6 取动爻；不用公历数字，也不用分钟。年支取农历年的（正月初一换），闰月用所闰的月数，
 * 23 点仍算当天的子时；这三样书里没写，见 `./provenance.ts` 的 `time-casting`。
 *
 * 年月日时都按起卦人时区取；起卦时刻与起卦人时区都由调用方给（客户端传设备时区，
 * 服务端传起卦人的时区），本包不读当前时间，也不读运行设备的时区。字符串时刻必须带 `Z` 或 UTC 偏移，
 * 否则 `new Date` 会按运行设备的时区读，同样的参数在不同机器上起出不同的卦。
 */
export const divineByTime = (params: {
	datetime: string | Date;
	timeZone: string;
	question?: string;
}): DivinationResult => {
	const date = new Date(params.datetime);
	if (Number.isNaN(date.getTime())) {
		throw new Error("Invalid datetime provided.");
	}
	if (typeof params.datetime === "string" && isoOffsetOf(params.datetime) === null) {
		throw new Error("datetime string must end in Z or a UTC offset such as +08:00.");
	}
	const { timeZone } = params;
	const calendar = deriveCalendarInfo(date, timeZone);
	const { lunar } = calendar;
	const yearBranch = normalizeModulo(lunar.year - 3, 12);
	const hourBranch = branchOrdinal(calendar.sexagenary.hour.charAt(1) as BranchName);

	const dateSum = yearBranch + lunar.month + lunar.day;
	const upper = getTrigramByOrdinal(normalizeModulo(dateSum, 8));
	const lower = getTrigramByOrdinal(normalizeModulo(dateSum + hourBranch, 8));
	const movingLine = normalizeModulo(dateSum + hourBranch, 6);
	const lines = buildLinesFromTrigrams(lower.id, upper.id, movingLine);

	return buildResultPayload("time", lines, params.question, {
		datetime: date.toISOString(),
		seeds: { yearBranch, lunarMonth: lunar.month, lunarDay: lunar.day, hourBranch },
		calendar,
	});
};

/**
 * 手动输入六爻起卦
 * @param params.manualYao - 六爻数组，从初爻到上爻，每爻包含 value (0=阴, 1=阳) 和可选的 isMoving
 * @param params.question - 问事
 */
export const divineByManualYao = (params: {
	manualYao: ManualYaoInput[];
	question?: string;
}): DivinationResult => {
	const { manualYao, question } = params;

	if (!manualYao || manualYao.length !== 6) {
		throw new Error("Manual method requires exactly 6 yao inputs (from 初爻 to 上爻).");
	}

	const lines: LineState[] = manualYao.map((yao, index) => ({
		position: index + 1,
		value: yao.value === 1 ? "yang" : ("yin" as LineValue),
		isMoving: yao.isMoving ?? false,
	}));

	return buildResultPayload("manual", lines, question, { manualYao });
};

/**
 * 通过卦号或卦名直接起卦
 * @param params.hexagramId - 卦序号 (1-64) 或卦名（如"乾"、"坤"、"乾为天"）
 * @param params.movingPositions - 动爻位置数组（1-6）
 * @param params.question - 问事
 */
export const divineByHexagram = (params: {
	hexagramId: number | string;
	movingPositions?: number[];
	question?: string;
}): DivinationResult => {
	const { hexagramId, movingPositions = [], question } = params;

	// 根据卦号或卦名查找卦象
	const hexagram =
		typeof hexagramId === "number"
			? getHexagramByNumber(hexagramId)
			: getHexagramByName(hexagramId);

	if (!hexagram) {
		throw new Error(`Hexagram not found: ${hexagramId}`);
	}

	// 验证动爻位置
	for (const pos of movingPositions) {
		if (pos < 1 || pos > 6) {
			throw new Error(`Invalid moving position: ${pos}. Must be 1-6.`);
		}
	}

	// 从卦象构建六爻
	const upperTrigram = TRIGRAMS[hexagram.upper];
	const lowerTrigram = TRIGRAMS[hexagram.lower];

	const lines: LineState[] = [...lowerTrigram.lines, ...upperTrigram.lines].map((value, index) => ({
		position: index + 1,
		value,
		isMoving: movingPositions.includes(index + 1),
	}));

	return buildResultPayload("hexagram", lines, question, {
		hexagramId,
		hexagramNumber: hexagram.number,
		hexagramName: hexagram.name,
		movingPositions,
	});
};

export const divine = (request: DivinationRequest): DivinationResult => {
	switch (request.method) {
		case "coins":
			if (!request.throws) {
				throw new Error('Coin method requires "throws".');
			}
			return divineByCoins({ throws: request.throws, question: request.question });
		case "yarrow":
			if (!request.stalks) {
				throw new Error('Yarrow method requires "stalks" (6 values of 6-9).');
			}
			return divineByYarrow({ stalks: request.stalks, question: request.question });
		case "numbers":
			if (!request.numbers) {
				throw new Error('Number method requires "numbers".');
			}
			return divineByNumbers({ numbers: request.numbers, question: request.question });
		case "time":
			if (request.datetime === undefined || request.timeZone === undefined) {
				throw new Error('Time method requires "datetime" and "timeZone".');
			}
			return divineByTime({
				datetime: request.datetime,
				question: request.question,
				timeZone: request.timeZone,
			});
		case "manual":
			if (!request.manualYao) {
				throw new Error('Manual method requires "manualYao" (6 yao inputs).');
			}
			return divineByManualYao({ manualYao: request.manualYao, question: request.question });
		case "hexagram":
			if (request.hexagramId === undefined) {
				throw new Error('Hexagram method requires "hexagramId" (number 1-64 or name).');
			}
			return divineByHexagram({
				hexagramId: request.hexagramId,
				movingPositions: request.movingPositions,
				question: request.question,
			});
		default:
			throw new Error(`Unsupported divination method: ${String(request.method)}`);
	}
};
