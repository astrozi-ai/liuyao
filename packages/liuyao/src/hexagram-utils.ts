import { HEXAGRAM_BY_TRIGRAM, HEXAGRAMS } from "./constants/hexagrams.ts";
import { TRIGRAM_SEQUENCE, TRIGRAMS } from "./constants/trigrams.ts";
import type {
	DivinationMethod,
	DivinationResult,
	Hexagram,
	LineState,
	LineValue,
	Trigram,
	TrigramId,
} from "./types.ts";

const linesKey = (lines: LineValue[]): string =>
	lines.map((line) => (line === "yang" ? "1" : "0")).join("");

const TRIGRAM_KEY_MAP = new Map<string, TrigramId>(
	Object.values(TRIGRAMS).map((trigram) => [linesKey(trigram.lines), trigram.id]),
);

const trigramFromOrdinal = (value: number): Trigram => {
	const id = TRIGRAM_SEQUENCE[value];
	if (!id) {
		throw new Error(`Invalid trigram ordinal: ${value}`);
	}
	return TRIGRAMS[id];
};

export const flip = (value: LineValue): LineValue => (value === "yang" ? "yin" : "yang");

export const normalizeModulo = (value: number, base: number): number => {
	const mod = value % base;
	return mod === 0 ? base : mod < 0 ? mod + base : mod;
};

export const resolveTrigramFromLines = (lines: LineValue[]): Trigram => {
	if (lines.length !== 3) {
		throw new Error(`Trigram requires 3 lines, received ${lines.length}.`);
	}
	const key = linesKey(lines);
	const trigramId = TRIGRAM_KEY_MAP.get(key);
	if (!trigramId) {
		throw new Error(`Unknown trigram for key ${key}.`);
	}
	return TRIGRAMS[trigramId];
};

export const resolveHexagram = (
	lines: LineValue[],
): { hexagram: Hexagram; upper: Trigram; lower: Trigram } => {
	if (lines.length !== 6) {
		throw new Error(`Hexagram requires 6 lines, received ${lines.length}.`);
	}
	const lower = resolveTrigramFromLines(lines.slice(0, 3));
	const upper = resolveTrigramFromLines(lines.slice(3, 6));
	const key = `${upper.id}-${lower.id}`;
	const hexagram = HEXAGRAM_BY_TRIGRAM[key];

	if (!hexagram) {
		throw new Error(`Hexagram not found for ${key}.`);
	}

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
	const baseLines: LineValue[] = [...TRIGRAMS[lower].lines, ...TRIGRAMS[upper].lines];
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
	HEXAGRAMS.find((hex) => hex.number === number);

export const getHexagramByName = (name: string): Hexagram | undefined =>
	HEXAGRAMS.find((hex) => hex.name === name || hex.pinyin === name || hex.alias === name);

export const getTrigramByOrdinal = (value: number): Trigram =>
	trigramFromOrdinal(normalizeModulo(value, 8));
