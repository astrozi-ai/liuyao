import { describe, expect, it } from "vitest";
import {
	divine,
	divineByCoins,
	divineByHexagram,
	divineByManualYao,
	divineByNumbers,
	divineByTime,
	divineByYarrow,
} from "../divination.ts";
import type { ManualYaoInput } from "../types.ts";
import {
	AFTER_LICHUN_BEFORE_NEW_YEAR,
	LATE_ZI_IN_BEIJING_OFFSET,
	LEAP_SECOND_MONTH,
	MEIHUA_TIME_EXAMPLES,
	SAME_SHEN_HOUR,
} from "./fixtures/synthetic/moments.ts";

/** 测试按宿主时区写本地钟面（`new Date(年, 月, 日, …)`），起卦人时区就取宿主时区，钟面不变。 */
const HOST_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

function createDeterministicRng(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (Math.imul(1664525, state) + 1013904223) >>> 0;
		return state / 4294967296;
	};
}

function tossCoinsWithRng(rng: () => number): number[] {
	return Array.from({ length: 18 }, () => (rng() < 0.5 ? 2 : 3));
}

describe("Feature: Coin toss and yarrow divination", () => {
	it("Given a seeded RNG When generating 18 coin flips Then repeated runs produce identical deterministic hexagrams", () => {
		const throwsA = tossCoinsWithRng(createDeterministicRng(42));
		const throwsB = tossCoinsWithRng(createDeterministicRng(42));
		const resultA = divineByCoins({ throws: throwsA, question: "问合作" });
		const resultB = divineByCoins({ throws: throwsB, question: "问合作" });

		expect(throwsA).toHaveLength(18);
		expect(resultA.method).toBe("coins");
		expect(resultA.original.number).toBe(resultB.original.number);
		expect(resultA.changed?.number).toBe(resultB.changed?.number);
		expect(resultA.lines).toEqual(resultB.lines);
		expect(resultA.question).toBe("问合作");
	});

	it("Given 18 raw coin throws covering sums 6, 7, 8, and 9 When divining Then each line maps to old yin, young yang, young yin, or old yang", () => {
		const rawThrows = [2, 2, 2, 2, 2, 3, 2, 3, 3, 3, 3, 3, 2, 2, 3, 2, 3, 3];
		const result = divineByCoins({ throws: rawThrows });

		expect(result.lines).toEqual([
			{ position: 1, value: "yin", isMoving: true, raw: 6 },
			{ position: 2, value: "yang", isMoving: false, raw: 7 },
			{ position: 3, value: "yin", isMoving: false, raw: 8 },
			{ position: 4, value: "yang", isMoving: true, raw: 9 },
			{ position: 5, value: "yang", isMoving: false, raw: 7 },
			{ position: 6, value: "yin", isMoving: false, raw: 8 },
		]);
		expect(result.original.name).toBe("困");
		expect(result.changed?.name).toBe("节");
		expect(result.movingLines.map((line) => line.position)).toEqual([1, 4]);
	});

	it("Given equivalent 6 summed throws When divining by coins Then output matches the 18-coin result", () => {
		const summed = divineByCoins({ throws: [6, 7, 8, 9, 7, 8], question: "测试" });
		const staticOnly = divineByCoins({ throws: [7, 8, 7, 8, 7, 8] });

		expect(summed.original.number).toBe(47);
		expect(summed.changed?.number).toBe(60);
		expect(summed.metadata).toEqual({ throws: [6, 7, 8, 9, 7, 8] });
		expect(staticOnly.original.number).toBe(63);
		expect(staticOnly.movingLines).toEqual([]);
		expect(staticOnly.changed).toBeUndefined();
	});

	it("Given 6 yarrow stalk values When divining by yarrow Then moving lines and changed hexagram are derived", () => {
		const result = divineByYarrow({ stalks: [6, 9, 6, 9, 6, 9], question: "蓍草" });

		expect(result.method).toBe("yarrow");
		expect(result.original.number).toBe(64);
		expect(result.changed?.number).toBe(63);
		expect(result.movingLines).toHaveLength(6);
		expect(result.metadata).toEqual({ stalks: [6, 9, 6, 9, 6, 9] });
	});

	it("Given invalid coin or yarrow inputs When divining Then descriptive validation errors are thrown", () => {
		expect(() => divineByCoins({ throws: [7, 8, 9] })).toThrow(
			"Coin method expects 6 summed throws (6-9) or 18 raw coin values (2 or 3).",
		);
		expect(() => divineByCoins({ throws: [6, 7, 8, 9, 10, 7] })).toThrow(
			"Coin method expects 6 summed throws (6-9) or 18 raw coin values (2 or 3).",
		);
		expect(() => divineByCoins({ throws: Array(18).fill(4) })).toThrow(
			"Coin method expects 6 summed throws (6-9) or 18 raw coin values (2 or 3).",
		);
		expect(() => divineByYarrow({ stalks: [6, 7, 8, 9, 7] })).toThrow(
			"Yarrow method requires 6 line values (6-9)",
		);
		expect(() => divineByYarrow({ stalks: [5, 7, 8, 9, 7, 8] })).toThrow(
			"Coin method expects 6 summed throws (6-9) or 18 raw coin values (2 or 3).",
		);
	});
});

describe("Feature: Time and number divination", () => {
	it("Given a fixed local Date When divining by time Then upper, lower, moving line, and calendar metadata are deterministic", () => {
		const datetime = new Date(2025, 0, 15, 10, 30, 0);
		const result = divineByTime({ datetime, timeZone: HOST_ZONE, question: "出行" });

		expect(result.method).toBe("time");
		expect(result.upper.id).toBe("qian");
		expect(result.lower.id).toBe("gen");
		expect(result.original.number).toBe(33);
		expect(result.changed?.number).toBe(12);
		expect(result.movingLines.map((line) => line.position)).toEqual([3]);
		// 农历甲辰年十二月十六巳时。
		expect(result.metadata?.seeds).toEqual({
			yearBranch: 5,
			lunarMonth: 12,
			lunarDay: 16,
			hourBranch: 6,
		});
	});

	it("Given date sums divisible by 8 and 6 When divining by time Then modulo wraps to kun (8) and top line (6)", () => {
		const datetime = new Date(2024, 7, 7, 14, 0, 0); // 甲辰年七月初四未时：5+7+4=16，加 8 得 24
		const result = divineByTime({ datetime, timeZone: HOST_ZONE });

		expect(result.upper.id).toBe("kun");
		expect(result.lower.id).toBe("kun");
		expect(result.original.number).toBe(2);
		expect(result.movingLines.map((line) => line.position)).toEqual([6]);
		expect(result.changed?.number).toBe(23);
	});

	it.each(MEIHUA_TIME_EXAMPLES)(
		"Given the 《梅花易數》 example $name When divining by time Then the hexagram, moving line and changed hexagram match the book",
		({ datetime, original, moving, changed }) => {
			const result = divineByTime({ datetime, timeZone: "+08:00" });

			expect(result.original.number).toBe(original);
			expect(result.movingLines.map((line) => line.position)).toEqual([moving]);
			expect(result.changed?.number).toBe(changed);
		},
	);

	it("Given two moments in one double-hour When divining by time Then minutes do not change the hexagram", () => {
		const [early, late] = SAME_SHEN_HOUR.map((datetime) =>
			divineByTime({ datetime, timeZone: "+08:00" }),
		);

		expect(late?.metadata?.seeds).toEqual(early?.metadata?.seeds);
		expect(late?.lines).toEqual(early?.lines);
	});

	it("Given 立春 before the lunar new year, a leap month and 23:00 When divining by time Then the year branch follows the lunar year, the leap month counts as its own number and the day does not advance", () => {
		const seedsAt = (datetime: string) =>
			divineByTime({ datetime, timeZone: "+08:00" }).metadata?.seeds;

		expect(seedsAt(AFTER_LICHUN_BEFORE_NEW_YEAR)).toMatchObject({ yearBranch: 4, lunarMonth: 12 });
		expect(seedsAt(LEAP_SECOND_MONTH)).toMatchObject({
			yearBranch: 4,
			lunarMonth: 2,
			lunarDay: 20,
		});
		expect(seedsAt(LATE_ZI_IN_BEIJING_OFFSET)).toMatchObject({ lunarDay: 16, hourBranch: 1 });
	});

	it("Given an invalid datetime string When divining by time Then throws invalid datetime error", () => {
		expect(() => divineByTime({ datetime: "not-a-valid-date", timeZone: HOST_ZONE })).toThrow(
			"Invalid datetime provided.",
		);
	});

	it("Given two or more numbers When divining by numbers Then modulo maps trigrams and total sum selects moving line", () => {
		const twoNums = divineByNumbers({ numbers: [1, 8], question: "数字" });
		const multiNums = divineByNumbers({ numbers: [25, 14, 3] });
		const wrapNums = divineByNumbers({ numbers: [0, -1] });

		expect(twoNums.original.number).toBe(12);
		expect(twoNums.movingLines.map((line) => line.position)).toEqual([3]);
		expect(twoNums.changed?.number).toBe(33);
		expect(multiNums.upper.id).toBe("qian");
		expect(multiNums.lower.id).toBe("kan");
		expect(multiNums.movingLines.map((line) => line.position)).toEqual([6]);
		expect(multiNums.metadata).toEqual({ numbers: [25, 14, 3], rest: [3] });
		expect(wrapNums.upper.id).toBe("kun");
		expect(wrapNums.lower.id).toBe("gen");
	});

	it("Given fewer than two numbers When divining by numbers Then throws validation error", () => {
		expect(() => divineByNumbers({ numbers: [] })).toThrow(
			"Number method requires at least two numbers.",
		);
		expect(() => divineByNumbers({ numbers: [7] })).toThrow(
			"Number method requires at least two numbers.",
		);
	});
});

describe("Feature: Manual yao, hexagram lookup, and unified divine entry", () => {
	it("Given 6 manual yao inputs When divining Then builds lines bottom-to-top and computes changed hexagram", () => {
		const manualYao: ManualYaoInput[] = [
			{ value: 1 },
			{ value: 0, isMoving: true },
			{ value: 0 },
			{ value: 0 },
			{ value: 0 },
			{ value: 0 },
		];
		const result = divineByManualYao({ manualYao, question: "手动" });

		expect(result.method).toBe("manual");
		expect(result.original.name).toBe("复");
		expect(result.changed?.name).toBe("临");
		expect(result.movingLines.map((line) => line.position)).toEqual([2]);
	});

	it("Given hexagram identifiers by number, name, pinyin, or alias When divining Then resolves the same hexagram", () => {
		const byNumber = divineByHexagram({ hexagramId: 11, movingPositions: [1, 6] });
		const byName = divineByHexagram({ hexagramId: "泰", movingPositions: [1, 6] });
		const byPinyin = divineByHexagram({ hexagramId: "tai", movingPositions: [1, 6] });
		const byAlias = divineByHexagram({ hexagramId: "Peace", movingPositions: [1, 6] });

		expect(byNumber.original.number).toBe(11);
		expect(byName.original.number).toBe(11);
		expect(byPinyin.original.number).toBe(11);
		expect(byAlias.original.number).toBe(11);
		expect(byNumber.changed?.number).toBe(18);
	});

	it("Given invalid manual or hexagram inputs When divining Then throws validation errors", () => {
		expect(() => divineByManualYao({ manualYao: [{ value: 1 }] })).toThrow(
			"Manual method requires exactly 6 yao inputs",
		);
		expect(() => divineByHexagram({ hexagramId: 0 })).toThrow("Hexagram not found: 0");
		expect(() => divineByHexagram({ hexagramId: 65 })).toThrow("Hexagram not found: 65");
		expect(() => divineByHexagram({ hexagramId: "无此卦" })).toThrow("Hexagram not found: 无此卦");
		expect(() => divineByHexagram({ hexagramId: 1, movingPositions: [-1] })).toThrow(
			"Invalid moving position: -1. Must be 1-6.",
		);
		expect(() => divineByHexagram({ hexagramId: 1, movingPositions: [7] })).toThrow(
			"Invalid moving position: 7. Must be 1-6.",
		);
	});

	it("Given unified divine requests When valid or missing required fields Then dispatches or rejects consistently", () => {
		const hexRes = divine({ method: "hexagram", hexagramId: 63, movingPositions: [3] });
		const timeRes = divine({
			method: "time",
			datetime: new Date(2025, 0, 15, 10, 30, 0),
			timeZone: HOST_ZONE,
		});

		expect(hexRes.original.name).toBe("既济");
		expect(hexRes.changed?.name).toBe("屯");
		expect(timeRes.original.number).toBe(33);
		expect(() => divine({ method: "coins" })).toThrow('Coin method requires "throws".');
		expect(() => divine({ method: "time", datetime: new Date(2025, 0, 15, 10, 30, 0) })).toThrow(
			'Time method requires "datetime" and "timeZone".',
		);
		expect(() => divine({ method: "yarrow" })).toThrow('Yarrow method requires "stalks"');
		expect(() => divine({ method: "numbers" })).toThrow('Number method requires "numbers".');
		expect(() => divine({ method: "manual" })).toThrow('Manual method requires "manualYao"');
		expect(() => divine({ method: "hexagram" })).toThrow('Hexagram method requires "hexagramId"');
		expect(() => divine({ method: "unknown" as never })).toThrow(
			"Unsupported divination method: unknown",
		);
	});
});
