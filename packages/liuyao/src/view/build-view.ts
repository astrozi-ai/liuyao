/**
 * `buildLiuyaoView`：将 `LiuyaoPlate` 投影为纯 JSON、只读的六爻盘面视图。
 *
 * 所有基础表均复用上游单一真源：
 * - 卦名全称、结构说明、Unicode 卦符与上下经卦取自 `@iching/core/yijing`
 * - 五行生克判定取自 `@iching/core`（`generates` / `controls`）
 * - 八宫、世应、六冲六合游魂归魂、六亲与六神中文名取自 `../data/*`
 * - 四柱、农历、公历日与节气只读 `plate.calendar`，不回退读取调试用的 `plate.rawData`
 * - 变爻世应一律置空（装卦层给变爻照抄了本卦世应，不在本视图透出）
 */
import { controls, type ElementName, generates } from "@iching/core";
import { hexagramByNumber, hexagramTextByNumber, TRIGRAMS } from "@iching/core/yijing";
import {
	getHexagramPalaceLabel,
	getHexagramSpecialBadgeLabel,
	getHexagramSpecialType,
	getPalaceInfo,
	PALACE_NAMES,
	WORLD_RESPONSE_POSITIONS,
} from "../data/palace-table.ts";
import { SIX_RELATION_LABELS } from "../data/six-relations.ts";
import { SIX_SPIRIT_NAMES } from "../data/six-spirits.ts";
import type {
	CalendarInfo,
	Element,
	LiuyaoLine,
	LiuyaoPlate,
	LiuyaoShenshaItem,
	TrigramId,
} from "../types.ts";
import {
	LIUYAO_VIEW_VERSION,
	type LiuyaoElementRelation,
	type LiuyaoShiYingLabel,
	type LiuyaoShiYingRole,
	type LiuyaoView,
	type LiuyaoViewCalendar,
	type LiuyaoViewChangedLine,
	LiuyaoViewError,
	type LiuyaoViewFuShen,
	type LiuyaoViewHeader,
	type LiuyaoViewHexagramHeader,
	type LiuyaoViewLineCore,
	type LiuyaoViewLineRow,
	type LiuyaoViewShenshaGroups,
	type LiuyaoViewShenshaHit,
	type LiuyaoViewShenshaItem,
	type LiuyaoViewTrigramSummary,
} from "./types.ts";

/** `@iching/liuyao` 英文五行键到 `@iching/core` 五行中文名的键映射。 */
const ELEMENT_NAME_OF: Readonly<Record<Element, ElementName>> = Object.freeze({
	wood: "木",
	fire: "火",
	earth: "土",
	metal: "金",
	water: "水",
});

const LINE_POSITION_LABELS = Object.freeze([
	"初爻",
	"二爻",
	"三爻",
	"四爻",
	"五爻",
	"上爻",
] as const);

function positionLabelOf(position: number): string {
	const label = Number.isInteger(position) ? LINE_POSITION_LABELS[position - 1] : undefined;
	if (label === undefined) {
		throw new LiuyaoViewError(
			"LIUYAO_VIEW_INVALID_POSITION",
			`Invalid line position: ${position}. Expected integer 1..6.`,
		);
	}
	return label;
}

function elementNameOf(element: Element): ElementName {
	const name = ELEMENT_NAME_OF[element];
	if (name === undefined) {
		throw new LiuyaoViewError(
			"LIUYAO_VIEW_INVALID_ELEMENT",
			`Unknown element: ${String(element)}.`,
		);
	}
	return name;
}

function elementRelationOf(original: Element, changed: Element): LiuyaoElementRelation {
	const from = elementNameOf(original);
	const to = elementNameOf(changed);
	if (from === to) return "same";
	if (generates(from, to)) return "generates";
	if (generates(to, from)) return "generated-by";
	if (controls(from, to)) return "controls";
	if (controls(to, from)) return "controlled-by";
	throw new LiuyaoViewError(
		"LIUYAO_VIEW_INVALID_ELEMENT",
		`Unable to classify five-element relation between ${from} and ${to}.`,
	);
}

function requireCalendar(calendar: CalendarInfo | undefined): CalendarInfo {
	if (
		!calendar ||
		!calendar.sexagenary ||
		!calendar.lunar ||
		!calendar.solar ||
		!calendar.solarTerm
	) {
		throw new LiuyaoViewError(
			"LIUYAO_VIEW_MISSING_CALENDAR",
			"LiuyaoPlate.calendar is required to build the liuyao view (rawData is not read).",
		);
	}
	return calendar;
}

function trigramSummary(id: TrigramId): LiuyaoViewTrigramSummary {
	const trigram = TRIGRAMS[id];
	return Object.freeze({
		id: trigram.id,
		name: trigram.name,
		symbol: trigram.symbol,
	});
}

function buildHexagramHeader(hexagramNumber: number): LiuyaoViewHexagramHeader {
	const hex = hexagramByNumber(hexagramNumber);
	const text = hexagramTextByNumber(hex.number);
	const palaceInfo = getPalaceInfo(hex.number);
	if (!palaceInfo) {
		throw new LiuyaoViewError(
			"LIUYAO_VIEW_INVALID_PALACE",
			`Palace info not found for hexagram ${hex.number}.`,
		);
	}
	const orderEntry = WORLD_RESPONSE_POSITIONS[palaceInfo.order - 1];
	if (!orderEntry) {
		throw new LiuyaoViewError(
			"LIUYAO_VIEW_INVALID_PALACE",
			`Invalid palace order ${palaceInfo.order} for hexagram ${hex.number}.`,
		);
	}
	const specialBadge = getHexagramSpecialBadgeLabel(hex.number);
	return Object.freeze({
		number: hex.number,
		name: hex.name,
		title: text.title,
		subtitle: text.subtitle,
		symbol: hex.symbol,
		palace: palaceInfo.palace,
		palaceLabel: PALACE_NAMES[palaceInfo.palace],
		palaceOrder: palaceInfo.order,
		palaceOrderLabel: orderEntry.name,
		palaceFullLabel: getHexagramPalaceLabel(hex.number),
		shiYao: palaceInfo.shiYao,
		yingYao: palaceInfo.yingYao,
		specialType: getHexagramSpecialType(hex.number),
		specialBadge: specialBadge === "" ? null : specialBadge,
		upper: trigramSummary(hex.upper),
		lower: trigramSummary(hex.lower),
	});
}

function buildHeader(plate: LiuyaoPlate, calendar: CalendarInfo): LiuyaoViewHeader {
	const palaceLabel = PALACE_NAMES[plate.palace];
	if (palaceLabel === undefined) {
		throw new LiuyaoViewError(
			"LIUYAO_VIEW_INVALID_PALACE",
			`Unknown palace id: ${String(plate.palace)}.`,
		);
	}
	const viewCalendar: LiuyaoViewCalendar = Object.freeze({
		solar: Object.freeze({
			year: calendar.solar.year,
			month: calendar.solar.month,
			day: calendar.solar.day,
		}),
		lunar: Object.freeze({
			year: calendar.lunar.year,
			month: calendar.lunar.month,
			day: calendar.lunar.day,
			isLeapMonth: calendar.lunar.isLeapMonth,
		}),
		solarTerm: calendar.solarTerm.name,
	});
	return Object.freeze({
		pillars: Object.freeze({
			year: calendar.sexagenary.year,
			month: calendar.sexagenary.month,
			day: calendar.sexagenary.day,
			hour: calendar.sexagenary.hour,
		}),
		calendar: viewCalendar,
		monthBranch: plate.monthBranch,
		dayGanZhi: plate.dayGanZhi,
		kongWang: plate.kongWang
			? (Object.freeze([
					plate.kongWang.voidBranches[0],
					plate.kongWang.voidBranches[1],
				]) as readonly [string, string])
			: null,
		guaShen: plate.guaShen
			? Object.freeze({
					branch: plate.guaShen.branch,
					position: plate.guaShen.position,
					yinYang: plate.guaShen.yinYang,
				})
			: null,
		palace: Object.freeze({
			id: plate.palace,
			label: palaceLabel,
		}),
		shiYao: plate.shiYao,
		yingYao: plate.yingYao,
	});
}

function indexLines(lines: readonly LiuyaoLine[], label: string): ReadonlyMap<number, LiuyaoLine> {
	if (lines.length !== 6) {
		throw new LiuyaoViewError(
			"LIUYAO_VIEW_INVALID_LINES",
			`Expected 6 ${label}, received ${lines.length}.`,
		);
	}
	const byPosition = new Map<number, LiuyaoLine>();
	for (const line of lines) {
		positionLabelOf(line.position);
		if (byPosition.has(line.position)) {
			throw new LiuyaoViewError(
				"LIUYAO_VIEW_INVALID_LINES",
				`Duplicate position ${line.position} in ${label}.`,
			);
		}
		byPosition.set(line.position, line);
	}
	return byPosition;
}

function shiYingOf(line: LiuyaoLine): {
	shiYing: LiuyaoShiYingRole | null;
	shiYingLabel: LiuyaoShiYingLabel | null;
} {
	if (line.isShiYao) return { shiYing: "shi", shiYingLabel: "世" };
	if (line.isYingYao) return { shiYing: "ying", shiYingLabel: "应" };
	return { shiYing: null, shiYingLabel: null };
}

function buildFuShen(line: LiuyaoLine): LiuyaoViewFuShen | null {
	if (!line.fuShen) return null;
	return Object.freeze({
		stem: line.fuShen.stem,
		branch: line.fuShen.branch,
		element: line.fuShen.element,
		elementLabel: elementNameOf(line.fuShen.element),
		relation: line.fuShen.relation,
		relationLabel: SIX_RELATION_LABELS[line.fuShen.relation],
	});
}

function buildOriginalLine(
	line: LiuyaoLine,
	voidBranches: ReadonlySet<string>,
): LiuyaoViewLineCore {
	const { shiYing, shiYingLabel } = shiYingOf(line);
	return Object.freeze({
		yinYang: line.yinYang,
		stem: line.stem,
		branch: line.branch,
		element: line.element,
		elementLabel: elementNameOf(line.element),
		relation: line.relation,
		relationLabel: SIX_RELATION_LABELS[line.relation],
		shiYing,
		shiYingLabel,
		isVoid: voidBranches.has(line.branch),
	});
}

function buildChangedLine(
	line: LiuyaoLine,
	voidBranches: ReadonlySet<string>,
): LiuyaoViewChangedLine {
	return Object.freeze({
		yinYang: line.yinYang,
		stem: line.stem,
		branch: line.branch,
		element: line.element,
		elementLabel: elementNameOf(line.element),
		relation: line.relation,
		relationLabel: SIX_RELATION_LABELS[line.relation],
		shiYing: null,
		shiYingLabel: null,
		isVoid: voidBranches.has(line.branch),
	});
}

function buildLineRows(plate: LiuyaoPlate): {
	rows: readonly LiuyaoViewLineRow[];
	movingPositions: readonly number[];
} {
	const originalByPos = indexLines(plate.lines, "lines");
	const hasChanged = plate.changedHexagram !== undefined;
	if (hasChanged && !plate.changedLines) {
		throw new LiuyaoViewError(
			"LIUYAO_VIEW_INVALID_LINES",
			"LiuyaoPlate.changedLines is required when changedHexagram is present.",
		);
	}
	const changedByPos = plate.changedLines ? indexLines(plate.changedLines, "changedLines") : null;
	const voidBranches = new Set<string>(plate.kongWang?.voidBranches ?? []);

	const rows: LiuyaoViewLineRow[] = [];
	for (let position = 6; position >= 1; position--) {
		const line = originalByPos.get(position);
		if (!line) {
			throw new LiuyaoViewError(
				"LIUYAO_VIEW_INVALID_LINES",
				`Missing line at position ${position}.`,
			);
		}
		const changedLine = changedByPos ? changedByPos.get(position) : undefined;
		if (changedByPos && !changedLine) {
			throw new LiuyaoViewError(
				"LIUYAO_VIEW_INVALID_LINES",
				`Missing changed line at position ${position}.`,
			);
		}
		rows.push(
			Object.freeze({
				position,
				positionLabel: positionLabelOf(position),
				isMoving: line.isMoving,
				spirit: line.spirit,
				spiritLabel: SIX_SPIRIT_NAMES[line.spirit],
				original: buildOriginalLine(line, voidBranches),
				fuShen: buildFuShen(line),
				changed: changedLine ? buildChangedLine(changedLine, voidBranches) : null,
				changeRelation: changedLine ? elementRelationOf(line.element, changedLine.element) : null,
			}),
		);
	}

	const movingPositions: number[] = [];
	for (let position = 1; position <= 6; position++) {
		if (originalByPos.get(position)?.isMoving) movingPositions.push(position);
	}

	return {
		rows: Object.freeze(rows),
		movingPositions: Object.freeze(movingPositions),
	};
}

function buildShenshaItem(item: LiuyaoShenshaItem): LiuyaoViewShenshaItem {
	const hits: LiuyaoViewShenshaHit[] = item.hits.map((hit) =>
		Object.freeze({
			position: hit.position,
			positionLabel: positionLabelOf(hit.position),
			stem: hit.stem,
			branch: hit.branch,
			matchedOn: hit.matchedOn,
			matchedKind: hit.matchedKind,
		}),
	);
	return Object.freeze({
		key: item.key,
		name: item.name,
		category: item.category,
		targetKind: item.targetKind,
		targets: Object.freeze([...item.targets]),
		hitPositions: Object.freeze(hits.map((hit) => hit.position)),
		hits: Object.freeze(hits),
	});
}

function buildShensha(plate: LiuyaoPlate): LiuyaoViewShenshaGroups {
	return Object.freeze({
		auspicious: Object.freeze((plate.shensha?.auspicious ?? []).map(buildShenshaItem)),
		neutral: Object.freeze((plate.shensha?.neutral ?? []).map(buildShenshaItem)),
		inauspicious: Object.freeze((plate.shensha?.inauspicious ?? []).map(buildShenshaItem)),
	});
}

/** 将 `LiuyaoPlate` 投影为纯 JSON、只读的六爻盘面视图。 */
export function buildLiuyaoView(plate: LiuyaoPlate): LiuyaoView {
	const calendar = requireCalendar(plate.calendar);
	const original = buildHexagramHeader(plate.originalHexagram.number);
	const changed = plate.changedHexagram ? buildHexagramHeader(plate.changedHexagram.number) : null;
	const { rows, movingPositions } = buildLineRows(plate);

	return Object.freeze({
		version: LIUYAO_VIEW_VERSION,
		header: buildHeader(plate, calendar),
		original,
		changed,
		hasChanged: changed !== null,
		movingPositions,
		lines: rows,
		shensha: buildShensha(plate),
	});
}
