import { describe, expect, test } from "vitest";
import * as liuyao from "../index.ts";
import golden from "./fixtures/synthetic/public-golden.json";
import {
	type LiuyaoImpl,
	PUBLIC_GOLDEN_EDGES,
	PUBLIC_GOLDEN_SEED,
	publicGoldenInputs,
	publicGoldenRecord,
} from "./fixtures/synthetic/public-golden.ts";

const impl: LiuyaoImpl = liuyao;
const inputs = publicGoldenInputs();
/** JSON 里的字面量只推成 string，按 unknown 比较。 */
const frozen: readonly unknown[] = golden.records;

describe("Given the frozen public golden", () => {
	test("When its header is read, Then it names the seed and holds one record per input", () => {
		expect(golden.seed).toBe(PUBLIC_GOLDEN_SEED);
		expect(golden.records.map((record): unknown => record.input)).toEqual(inputs);
	});

	test("When every input is cast and arranged again, Then each record is unchanged", () => {
		for (const [index, input] of inputs.entries()) {
			expect<unknown>({ index, record: publicGoldenRecord(impl, input) }).toEqual({
				index,
				record: frozen[index],
			});
		}
	});
});

describe("Given the inputs the golden covers", () => {
	const records = golden.records;

	test("When grouped, Then all 64 hexagrams, all eight palaces and every casting method appear", () => {
		expect(new Set(records.map((r) => r.hexagram.split(/\D/)[0])).size).toBe(64);
		expect(new Set(records.map((r) => r.palace.split(" ")[0])).size).toBe(8);
		expect(new Set(records.map((r) => r.input.method))).toEqual(
			new Set(["hexagram", "coins", "numbers", "time", "manual"]),
		);
	});

	test("When the 立春 edge pair is read, Then the year and month change at the term moment", () => {
		const [before, after] = records.slice(-PUBLIC_GOLDEN_EDGES.length);
		expect(before?.calendar.startsWith("癸卯 乙丑 戊戌")).toBe(true);
		expect(after?.calendar.startsWith("甲辰 丙寅 戊戌")).toBe(true);
	});

	test("When the 晚子时 edge is read, Then the day stays and the hour is 子", () => {
		const [lateZiInput, earlyZiInput] = PUBLIC_GOLDEN_EDGES.slice(4, 6);
		const lateZi = records.find((r) => r.input.datetime === lateZiInput?.datetime);
		const earlyZi = records.find((r) => r.input.datetime === earlyZiInput?.datetime);
		expect(lateZi?.calendar.split(" ").slice(2, 4)).toEqual(["甲申", "丙子"]);
		expect(earlyZi?.calendar.split(" ").slice(2, 4)).toEqual(["乙酉", "丙子"]);
	});
});
