import {
	HEXAGRAM_BY_NAME,
	HEXAGRAM_BY_NUMBER,
	HEXAGRAM_BY_TRIGRAM,
	HEXAGRAMS,
	hexagramByName,
	TRIGRAM_SEQUENCE,
	TRIGRAMS,
} from "@iching/core/yijing";
import { describe, expect, it } from "vitest";
import { JINGFANG_SEQUENCE } from "./fixtures/jingfang-sequence.ts";
import {
	buildLinesFromTrigrams,
	buildResultPayload,
	deriveChangedLines,
	flip,
	getHexagramByName,
	getHexagramByNumber,
	getTrigramByOrdinal,
	normalizeModulo,
	resolveHexagram,
	resolveHexagramFromStates,
	resolveTrigramFromLines,
} from "../hexagram-utils.ts";
import type { Hexagram, LineState, LineValue, TrigramId } from "../types.ts";

const DUPLICATE_PINYIN_NUMBERS = new Set([27, 42, 39, 53]);

function requireHexagram(number: number): Hexagram {
	const hex = getHexagramByNumber(number);
	if (!hex) throw new Error(`Missing hexagram ${number}`);
	return hex;
}

function oppositeHexagram(hex: Hexagram): Hexagram {
	return resolveHexagram(hex.lines.map(flip)).hexagram;
}

function reverseHexagram(hex: Hexagram): Hexagram {
	return resolveHexagram([...hex.lines].reverse()).hexagram;
}

function nuclearHexagram(hex: Hexagram): Hexagram {
	const l = hex.lines;
	const nuclearLines: LineValue[] = [l[1], l[2], l[3], l[2], l[3], l[4]].map((v) => {
		if (!v) throw new Error("Missing hexagram line");
		return v;
	});
	return resolveHexagram(nuclearLines).hexagram;
}

function buildManualStates(hex: Hexagram, movingPositions: number[]): LineState[] {
	return hex.lines.map((value, index) => ({
		position: index + 1,
		value,
		isMoving: movingPositions.includes(index + 1),
	}));
}

describe("Feature: 64-hexagram lookup and trigram mapping invariants", () => {
	it("Given all 64 hexagrams When inspecting catalog invariants Then numbers, names, and binary codes are complete and unique", () => {
		const numbers = new Set(HEXAGRAMS.map((h) => h.number));
		const names = new Set(HEXAGRAMS.map((h) => h.name));
		const codes = new Set(HEXAGRAMS.map((h) => h.code));

		expect(HEXAGRAMS).toHaveLength(64);
		expect(numbers.size).toBe(64);
		expect(names.size).toBe(64);
		expect(codes.size).toBe(64);
		expect(HEXAGRAMS.every((h) => h.number >= 1 && h.number <= 64 && h.lines.length === 6)).toBe(
			true,
		);
	});

	it("Given any hexagram When looking up by number, name, alias, or trigrams Then all lookup paths return the same hexagram", () => {
		for (const hex of HEXAGRAMS) {
			expect(getHexagramByNumber(hex.number)).toBe(hex);
			expect(HEXAGRAM_BY_NUMBER.get(hex.number)).toBe(hex);
			expect(getHexagramByName(hex.name)).toBe(hex);
			expect(HEXAGRAM_BY_NAME.get(hex.name)).toBe(hex);
			expect(HEXAGRAM_BY_TRIGRAM[`${hex.upper}-${hex.lower}`]).toBe(hex);
			if (hex.alias) expect(getHexagramByName(hex.alias)).toBe(hex);
			if (!DUPLICATE_PINYIN_NUMBERS.has(hex.number))
				expect(getHexagramByName(hex.pinyin)).toBe(hex);
		}
		expect(getHexagramByNumber(0)).toBeUndefined();
		expect(getHexagramByNumber(65)).toBeUndefined();
		expect(getHexagramByName("不存在")).toBeUndefined();
	});

	it("Given shared pinyin strings in catalog When looking up by pinyin Then liuyao keeps first-match while @iching/core/yijing avoids overwrite and fails closed", () => {
		// #27(颐)/#42(益) share pinyin "yi", and #39(蹇)/#53(渐) share "jian".
		expect(getHexagramByName("yi")?.number).toBe(27);
		expect(HEXAGRAM_BY_NAME.get("yi")).toBeUndefined();
		expect(() => hexagramByName("yi")).toThrow(
			expect.objectContaining({ code: "YIJING_HEXAGRAM_AMBIGUOUS" }),
		);
		expect(getHexagramByName("jian")?.number).toBe(39);
		expect(HEXAGRAM_BY_NAME.get("jian")).toBeUndefined();
		expect(() => hexagramByName("jian")).toThrow(
			expect.objectContaining({ code: "YIJING_HEXAGRAM_AMBIGUOUS" }),
		);
	});

	it("Given Jingfang sequence When comparing with HEXAGRAMS Then all 64 upper and lower trigrams match", () => {
		expect(JINGFANG_SEQUENCE).toHaveLength(64);
		for (const entry of JINGFANG_SEQUENCE) {
			const hex = requireHexagram(entry.number);
			expect(hex.upper).toBe(entry.upper);
			expect(hex.lower).toBe(entry.lower);
		}
	});

	it("Given the 8 trigrams When mapping ordinals and 3-line patterns Then every trigram resolves round-trip", () => {
		for (const id of Object.keys(TRIGRAMS) as TrigramId[]) {
			const trigram = TRIGRAMS[id];
			expect(TRIGRAM_SEQUENCE[trigram.ordinal]).toBe(id);
			expect(getTrigramByOrdinal(trigram.ordinal)).toBe(trigram);
			expect(resolveTrigramFromLines(trigram.lines)).toBe(trigram);
		}
		expect(getTrigramByOrdinal(0).id).toBe("kun");
		expect(getTrigramByOrdinal(9).id).toBe("qian");
		expect(getTrigramByOrdinal(-1).id).toBe("gen");
		expect(() => resolveTrigramFromLines(["yang", "yin"])).toThrow(
			"Trigram requires 3 lines, received 2.",
		);
	});

	it("Given normalizeModulo When passing positive, zero, multiple, and negative values Then result stays in 1..base", () => {
		expect(normalizeModulo(1, 8)).toBe(1);
		expect(normalizeModulo(8, 8)).toBe(8);
		expect(normalizeModulo(0, 6)).toBe(6);
		expect(normalizeModulo(-1, 8)).toBe(7);
		expect(normalizeModulo(-12, 6)).toBe(6);
	});
});

describe("Feature: Line resolution and changing hexagram transforms", () => {
	it("Given 6 lines or out-of-order LineStates When resolving hexagrams Then upper and lower trigrams match", () => {
		for (const hex of HEXAGRAMS) {
			const resolved = resolveHexagram(hex.lines);
			expect(resolved.hexagram).toBe(hex);
			expect(resolved.lower.id).toBe(hex.lower);
			expect(resolved.upper.id).toBe(hex.upper);
		}
		const scrambled = buildLinesFromTrigrams("qian", "kun", 4).reverse();
		const fromStates = resolveHexagramFromStates(scrambled);
		expect(fromStates.hexagram.number).toBe(11);
		expect(fromStates.lower.id).toBe("qian");
		expect(fromStates.upper.id).toBe("kun");
		expect(() => resolveHexagram(["yang", "yin", "yang"])).toThrow(
			"Hexagram requires 6 lines, received 3.",
		);
	});

	it("Given 0 moving lines When building payload Then changed hexagram is undefined and lines stay unchanged", () => {
		const lines = buildLinesFromTrigrams("qian", "qian");
		const derived = deriveChangedLines(lines);
		const payload = buildResultPayload("manual", lines, "静卦测试");

		expect(derived).toEqual(lines);
		expect(payload.original.number).toBe(1);
		expect(payload.movingLines).toEqual([]);
		expect(payload.changed).toBeUndefined();
	});

	it("Given a single moving line When building changed hexagram Then only that line flips", () => {
		const payload1 = buildResultPayload("hexagram", buildLinesFromTrigrams("qian", "qian", 1));
		const payload6 = buildResultPayload("hexagram", buildLinesFromTrigrams("qian", "qian", 6));

		expect(payload1.original.name).toBe("乾");
		expect(payload1.changed?.name).toBe("姤");
		expect(payload6.changed?.name).toBe("夬");
	});

	it("Given multiple moving lines When building changed hexagram Then every marked line flips", () => {
		const qianLowerFlipped = buildResultPayload(
			"manual",
			buildManualStates(requireHexagram(1), [1, 2, 3]),
		);
		const kanCenterFlipped = buildResultPayload(
			"manual",
			buildManualStates(requireHexagram(29), [2, 5]),
		);

		expect(qianLowerFlipped.changed?.name).toBe("否");
		expect(kanCenterFlipped.changed?.name).toBe("坤");
	});

	it("Given all 6 moving lines When transforming all 64 hexagrams Then each becomes its opposite and double application restores it", () => {
		for (const hex of HEXAGRAMS) {
			const allMoving = buildManualStates(hex, [1, 2, 3, 4, 5, 6]);
			const first = buildResultPayload("manual", allMoving);
			const secondLines = deriveChangedLines(deriveChangedLines(allMoving));

			expect(first.movingLines).toHaveLength(6);
			expect(first.changed).toBe(oppositeHexagram(hex));
			expect(resolveHexagramFromStates(secondLines).hexagram).toBe(hex);
		}
	});
});

describe("Feature: Classical structural hexagram relations (错卦, 综卦, 互卦)", () => {
	it("Given any hexagram When flipping all 6 lines (错卦) Then mapping is an involution with no fixed points", () => {
		for (const hex of HEXAGRAMS) {
			const opp = oppositeHexagram(hex);
			expect(opp).not.toBe(hex);
			expect(oppositeHexagram(opp)).toBe(hex);
		}
		expect(oppositeHexagram(requireHexagram(1)).number).toBe(2);
		expect(oppositeHexagram(requireHexagram(11)).number).toBe(12);
		expect(oppositeHexagram(requireHexagram(63)).number).toBe(64);
	});

	it("Given any hexagram When reversing line order (综卦) Then mapping is an involution with 8 palindromic self-reverses", () => {
		const fixedNames: string[] = [];
		for (const hex of HEXAGRAMS) {
			const rev = reverseHexagram(hex);
			expect(reverseHexagram(rev)).toBe(hex);
			if (rev === hex) fixedNames.push(hex.name);
		}
		expect(fixedNames).toEqual(["乾", "坤", "颐", "大过", "坎", "离", "中孚", "小过"]);
		expect(reverseHexagram(requireHexagram(3)).number).toBe(4);
		expect(reverseHexagram(requireHexagram(11)).number).toBe(12);
	});

	it("Given any hexagram When extracting lines 2-4 and 3-5 (互卦) Then all 64 resolve into the 16-hexagram nuclear subspace", () => {
		const nuclearNumbers = new Set<number>();
		for (const hex of HEXAGRAMS) {
			nuclearNumbers.add(nuclearHexagram(hex).number);
		}
		expect(nuclearNumbers.size).toBe(16);
		expect(nuclearHexagram(requireHexagram(1)).number).toBe(1);
		expect(nuclearHexagram(requireHexagram(2)).number).toBe(2);
		expect(nuclearHexagram(requireHexagram(11)).name).toBe("归妹");
		expect(nuclearHexagram(requireHexagram(12)).name).toBe("渐");
		expect(nuclearHexagram(requireHexagram(63)).number).toBe(64);
		expect(nuclearHexagram(requireHexagram(64)).number).toBe(63);
	});
});
