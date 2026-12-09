import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { DivinationResult, LiuyaoLine, LiuyaoPlate, ManualYaoInput } from "../../../types.ts";

/**
 * 公开 golden：`@iching/liuyao` 自己排出的盘，冻结成 `public-golden.json`，任何人都能重跑核对。
 * 输入全是合成的：由固定种子的伪随机数生成，或按日历特征挑的边界，不是谁的生辰，也不是谁的起卦。
 * 改了排盘结果就要重新生成：`bun run src/__tests__/fixtures/synthetic/public-golden.ts --write`，并在提交里说明为什么变。
 *
 * 记录只读排盘函数的公开形状（`divine*` 与 `buildLiuyaoPlate`），所以同一套输入也能喂给 AstroZi 上游代码对拍
 * （`__tests__/private/astrozi-parity.ts`）。
 */
export const PUBLIC_GOLDEN_SEED = 20261205;

/** 记录用到的排盘入口；本包与上游 liuyao-core 都有这几个同名函数。 */
export interface LiuyaoImpl {
	divineByCoins(params: { throws: number[] }): DivinationResult;
	divineByNumbers(params: { numbers: number[] }): DivinationResult;
	divineByTime(params: { datetime: string; timeZone: string }): DivinationResult;
	divineByManualYao(params: { manualYao: ManualYaoInput[] }): DivinationResult;
	divineByHexagram(params: { hexagramId: number; movingPositions: number[] }): DivinationResult;
	buildLiuyaoPlate(divination: DivinationResult, datetime: Date, timeZone: string): LiuyaoPlate;
}

type Cast =
	| { method: "coins"; throws: number[] }
	| { method: "numbers"; numbers: number[] }
	| { method: "time" }
	| { method: "manual"; manualYao: ManualYaoInput[] }
	| { method: "hexagram"; hexagramId: number; movingPositions: number[] };

/** 一次起卦：起卦方式加起卦时刻（带偏移的 ISO 串）与起卦人时区。 */
export type GoldenInput = Cast & { datetime: string; timeZone: string };

const ZONES = [
	"+08:00",
	"Asia/Shanghai",
	"Asia/Taipei",
	"America/New_York",
	"Europe/London",
	"UTC",
];

/** 按日历特征挑的边界输入：交节当天交节前后、晚子时与次日早子时、夏令时、闰月。 */
export const PUBLIC_GOLDEN_EDGES: readonly GoldenInput[] = [
	{
		method: "hexagram",
		hexagramId: 1,
		movingPositions: [],
		datetime: "2024-02-04T10:00:00+08:00",
		timeZone: "+08:00",
	}, // 立春 16:27 之前
	{
		method: "hexagram",
		hexagramId: 1,
		movingPositions: [],
		datetime: "2024-02-04T18:00:00+08:00",
		timeZone: "+08:00",
	}, // 立春之后
	{
		method: "hexagram",
		hexagramId: 29,
		movingPositions: [2],
		datetime: "2024-03-05T08:00:00+08:00",
		timeZone: "Asia/Shanghai",
	}, // 惊蛰 10:23 之前
	{
		method: "hexagram",
		hexagramId: 29,
		movingPositions: [2],
		datetime: "2024-03-05T11:00:00+08:00",
		timeZone: "Asia/Shanghai",
	}, // 惊蛰之后
	{ method: "time", datetime: "2025-01-15T23:30:00+08:00", timeZone: "Asia/Shanghai" }, // 晚子时
	{ method: "time", datetime: "2025-01-16T00:30:00+08:00", timeZone: "Asia/Shanghai" }, // 次日早子时
	{ method: "time", datetime: "2024-07-04T23:30:00-04:00", timeZone: "America/New_York" }, // 夏令时钟面
	{
		method: "hexagram",
		hexagramId: 63,
		movingPositions: [1, 3, 5],
		datetime: "2023-04-10T12:00:00+08:00",
		timeZone: "+08:00",
	}, // 2023 闰二月
];

function seeded(seed: number): (n: number) => number {
	let state = seed;
	return (n: number) => {
		state = (state * 1103515245 + 12345) % 2147483648;
		return Math.floor(state / 65536) % n; // 取高位：这个线性同余的低位周期很短
	};
}

const pad = (value: number) => String(value).padStart(2, "0");

/** 1930..2049 年、1..28 日的整点或半点，按起卦人时区写成带偏移的 ISO 串（偏移取 UTC，钟面由时区换）。 */
function instantOf(next: (n: number) => number): string {
	const year = 1930 + next(120);
	return `${year}-${pad(1 + next(12))}-${pad(1 + next(28))}T${pad(next(24))}:${pad(next(2) * 30)}:00Z`;
}

function castOf(index: number, next: (n: number) => number): Cast {
	if (index < 64) {
		const movingPositions = [1, 2, 3, 4, 5, 6].filter(() => next(4) === 0);
		return { method: "hexagram", hexagramId: index + 1, movingPositions };
	}
	const kind = index % 4;
	if (kind === 0) return { method: "coins", throws: Array.from({ length: 6 }, () => 6 + next(4)) };
	if (kind === 1) return { method: "numbers", numbers: [1 + next(999), 1 + next(999), next(60)] };
	if (kind === 2) return { method: "time" };
	const manualYao = Array.from(
		{ length: 6 },
		(): ManualYaoInput => ({ value: next(2) === 0 ? 0 : 1, isMoving: next(5) === 0 }),
	);
	return { method: "manual", manualYao };
}

/** 六十四卦各一次（动爻随机），再接 32 次铜钱、数字、时间、手动起卦；后面接上边界输入。 */
export function publicGoldenInputs(): GoldenInput[] {
	const next = seeded(PUBLIC_GOLDEN_SEED);
	const generated = Array.from({ length: 96 }, (_, index): GoldenInput => {
		const cast = castOf(index, next);
		return { ...cast, datetime: instantOf(next), timeZone: ZONES[next(ZONES.length)] ?? "UTC" };
	});
	return [...generated, ...PUBLIC_GOLDEN_EDGES];
}

function divineWith(impl: LiuyaoImpl, input: GoldenInput): DivinationResult {
	switch (input.method) {
		case "coins":
			return impl.divineByCoins({ throws: input.throws });
		case "numbers":
			return impl.divineByNumbers({ numbers: input.numbers });
		case "time":
			return impl.divineByTime({ datetime: input.datetime, timeZone: input.timeZone });
		case "manual":
			return impl.divineByManualYao({ manualYao: input.manualYao });
		case "hexagram":
			return impl.divineByHexagram({
				hexagramId: input.hexagramId,
				movingPositions: input.movingPositions,
			});
	}
}

/** 一爻一行：爻位 阴阳 动 纳甲 五行 六亲 六神 世应 | 伏神。 */
function lineText(line: LiuyaoLine): string {
	const mark = `${line.yinYang === "yang" ? "阳" : "阴"}${line.isMoving ? "动" : ""}`;
	const role = `${line.isShiYao ? "世" : ""}${line.isYingYao ? "应" : ""}`;
	const fu = line.fuShen
		? ` | 伏 ${line.fuShen.stem}${line.fuShen.branch} ${line.fuShen.element} ${line.fuShen.relation}`
		: "";
	return `${line.position} ${mark} ${line.stem}${line.branch} ${line.element} ${line.relation} ${line.spirit} ${role}${fu}`.trimEnd();
}

type CalendarRaw = {
	/** 上游闰月写负数月份、没有 `isLeapMonth`；本包写所闰月份加 `isLeapMonth`。两种写法读成同一个「闰N」。 */
	lunar: { year: number; month: number; day: number; isLeapMonth?: boolean };
	solarTerm: { name: string };
	sexagenary: { year: string; month: string; day: string; hour: string };
};

function shenshaText(plate: LiuyaoPlate): string[] {
	const groups = plate.shensha
		? [...plate.shensha.auspicious, ...plate.shensha.neutral, ...plate.shensha.inauspicious]
		: [];
	return groups.map((item) => {
		const hits = item.hits.map((hit) => hit.position).join(",");
		return `${item.key} ${item.targets.join(",")}${hits ? ` @${hits}` : ""}`;
	});
}

export function publicGoldenRecord(impl: LiuyaoImpl, input: GoldenInput) {
	const divination = divineWith(impl, input);
	const plate = impl.buildLiuyaoPlate(divination, new Date(input.datetime), input.timeZone);
	const calendar = (plate.rawData as { calendar: CalendarRaw }).calendar;
	const { year, month, day, hour } = calendar.sexagenary;
	const { lunar } = calendar;
	const leap = lunar.isLeapMonth === true || lunar.month < 0;
	const lunarMonth = `${leap ? "闰" : ""}${Math.abs(lunar.month)}`;
	const changed = plate.changedHexagram
		? ` → ${plate.changedHexagram.number}${plate.changedHexagram.name}`
		: "";
	return {
		input,
		hexagram: `${plate.originalHexagram.number}${plate.originalHexagram.name}${changed}`,
		palace: `${plate.palace} 世${plate.shiYao} 应${plate.yingYao}`,
		calendar: `${year} ${month} ${day} ${hour} | 农历 ${lunar.year}-${lunarMonth}-${lunar.day} | ${calendar.solarTerm.name}`,
		kongWang: plate.kongWang?.voidBranches.join("") ?? null,
		guaShen: plate.guaShen ? `${plate.guaShen.branch}@${plate.guaShen.position}` : null,
		lines: plate.lines.map(lineText),
		changedLines: plate.changedLines?.map(lineText) ?? null,
		shensha: shenshaText(plate),
	};
}

export type GoldenRecord = ReturnType<typeof publicGoldenRecord>;

if (import.meta.main && process.argv.includes("--write")) {
	const impl = (await import("../../../index.ts")) satisfies LiuyaoImpl;
	const records = publicGoldenInputs().map((input) => publicGoldenRecord(impl, input));
	const target = resolve(import.meta.dirname, "public-golden.json");
	writeFileSync(target, `${JSON.stringify({ seed: PUBLIC_GOLDEN_SEED, records }, null, "\t")}\n`);
}
