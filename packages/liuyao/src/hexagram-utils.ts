import {
	HEXAGRAM_BY_NUMBER,
	HEXAGRAMS,
	hexagramByLines,
	trigramFromLines,
	trigramFromOrdinal,
	TRIGRAMS,
} from "@iching/core/yijing";
import type {
	DivinationMethod,
	DivinationResult,
	Hexagram,
	LineState,
	LineValue,
	Trigram,
	TrigramId,
} from "./types.ts";

export const flip = (value: LineValue): LineValue => (value === "yang" ? "yin" : "yang");

export const normalizeModulo = (value: number, base: number): number => {
	const mod = value % base;
	return mod === 0 ? base : mod < 0 ? mod + base : mod;
};

export const resolveTrigramFromLines = (lines: readonly LineValue[]): Trigram =>
	trigramFromLines(lines);

export const resolveHexagram = (
	lines: readonly LineValue[],
): { hexagram: Hexagram; upper: Trigram; lower: Trigram } => {
	const hexagram = hexagramByLines(lines);
	const lower = TRIGRAMS[hexagram.lower];
	const upper = TRIGRAMS[hexagram.upper];
	return { hexagram, upper, lower };
};

export const resolveHexagramFromStates = (
	lines: LineState[],
): { hexagram: Hexagram; upper: Trigram; lower: Trigram } => {
	const sorted = [...lines].sort((a, b) => a.position - b.position);
	return resolveHexagram(sorted.map((line) => line.value));
};

export const buildLinesFromTrigrams = (
	lower: TrigramId,
	upper: TrigramId,
	movingLine?: number,
): LineState[] => {
	const baseLines: readonly LineValue[] = [...TRIGRAMS[lower].lines, ...TRIGRAMS[upper].lines];
	return baseLines.map((value, index) => ({
		position: index + 1,
		value,
		isMoving: movingLine === index + 1,
	}));
};

export const deriveChangedLines = (lines: LineState[]): LineState[] =>
	lines.map((line) => ({
		...line,
		value: line.isMoving ? flip(line.value) : line.value,
	}));

export const buildResultPayload = (
	method: DivinationMethod,
	lines: LineState[],
	question?: string,
	metadata?: Record<string, unknown>,
): DivinationResult => {
	const { hexagram, upper, lower } = resolveHexagramFromStates(lines);
	const movingLines = lines.filter((line) => line.isMoving);
	const changed = movingLines.length > 0 ? deriveChangedLines(lines) : undefined;
	const changedHex = changed ? resolveHexagramFromStates(changed).hexagram : undefined;

	return {
		method,
		original: hexagram,
		changed: changedHex,
		upper,
		lower,
		lines,
		movingLines,
		question,
		metadata,
	};
};

export const getHexagramByNumber = (number: number): Hexagram | undefined =>
	HEXAGRAM_BY_NUMBER.get(number);

export const getHexagramByName = (name: string): Hexagram | undefined =>
	HEXAGRAMS.find((hex) => hex.name === name || hex.pinyin === name || hex.alias === name);

export const getTrigramByOrdinal = (value: number): Trigram =>
	trigramFromOrdinal(normalizeModulo(value, 8));
