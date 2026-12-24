/**
 * `@iching/liuyao/view` 的纯 JSON 视图类型与 fail-closed 错误。
 */
import type { ElementName } from "@iching/core";
import type { HexagramSpecialType } from "../data/palace-table.ts";
import type {
	Element,
	PalaceId,
	ShenShaCategory,
	ShenShaTargetKind,
	SixRelation,
	SixSpirit,
	TrigramId,
	YinYang,
} from "../types.ts";

export const LIUYAO_VIEW_VERSION = 1 as const;

export type LiuyaoViewErrorCode =
	| "LIUYAO_VIEW_MISSING_CALENDAR"
	| "LIUYAO_VIEW_INVALID_LINES"
	| "LIUYAO_VIEW_INVALID_PALACE"
	| "LIUYAO_VIEW_INVALID_ELEMENT"
	| "LIUYAO_VIEW_INVALID_POSITION";

export class LiuyaoViewError extends Error {
	constructor(
		readonly code: LiuyaoViewErrorCode,
		message: string,
	) {
		super(message);
		this.name = "LiuyaoViewError";
	}
}

export interface LiuyaoViewPillars {
	readonly year: string;
	readonly month: string;
	readonly day: string;
	readonly hour: string;
}

export interface LiuyaoViewCalendar {
	readonly solar: {
		readonly year: number;
		readonly month: number;
		readonly day: number;
	};
	readonly lunar: {
		readonly year: number;
		readonly month: number;
		readonly day: number;
		readonly isLeapMonth: boolean;
	};
	readonly solarTerm: string;
}

export interface LiuyaoViewPalaceSummary {
	readonly id: PalaceId;
	readonly label: string;
}

export interface LiuyaoViewGuaShen {
	readonly branch: string;
	readonly position: number;
	readonly yinYang: YinYang;
}

export interface LiuyaoViewHeader {
	/** 四柱干支，直接读 `plate.calendar.sexagenary`（不读 `rawData`）。 */
	readonly pillars: LiuyaoViewPillars;
	/** 公历日、农历与节气（来自 `plate.calendar`）。 */
	readonly calendar: LiuyaoViewCalendar;
	/** 月建（月支）。 */
	readonly monthBranch: string;
	/** 日辰（日干支）。 */
	readonly dayGanZhi: string;
	/** 日空亡两个地支；无则 null。 */
	readonly kongWang: readonly [string, string] | null;
	/** 卦身；无则 null。 */
	readonly guaShen: LiuyaoViewGuaShen | null;
	/** 本卦所属八宫。 */
	readonly palace: LiuyaoViewPalaceSummary;
	/** 本卦世爻位置（1..6）。 */
	readonly shiYao: number;
	/** 本卦应爻位置（1..6）。 */
	readonly yingYao: number;
}

export interface LiuyaoViewTrigramSummary {
	readonly id: TrigramId;
	readonly name: string;
	readonly symbol: string;
}

export interface LiuyaoViewHexagramHeader {
	readonly number: number;
	readonly name: string;
	/** 卦名全称（来自 `@iching/core/yijing`），如「乾为天」。 */
	readonly title: string;
	/** 卦结构说明（来自 `@iching/core/yijing`），如「乾下乾上」。 */
	readonly subtitle: string;
	/** Unicode 六十四卦卦符（U+4DC0..U+4DFF，来自 `@iching/core/yijing`）。 */
	readonly symbol: string;
	readonly palace: PalaceId;
	readonly palaceLabel: string;
	/** 宫内排序（1..8：本宫、一世..五世、游魂、归魂）。 */
	readonly palaceOrder: number;
	readonly palaceOrderLabel: string;
	readonly palaceFullLabel: string;
	readonly shiYao: number;
	readonly yingYao: number;
	readonly specialType: HexagramSpecialType;
	/** 仅六冲 / 六合时非空；游魂 / 归魂见 `specialType` 与 `palaceOrderLabel`。 */
	readonly specialBadge: string | null;
	readonly upper: LiuyaoViewTrigramSummary;
	readonly lower: LiuyaoViewTrigramSummary;
}

export type LiuyaoShiYingRole = "shi" | "ying";
export type LiuyaoShiYingLabel = "世" | "应";

/** 本爻五行相对于变爻五行的生克关系。 */
export type LiuyaoElementRelation =
	| "same"
	| "generates"
	| "generated-by"
	| "controls"
	| "controlled-by";

export interface LiuyaoViewFuShen {
	readonly stem: string;
	readonly branch: string;
	readonly element: Element;
	readonly elementLabel: ElementName;
	readonly relation: SixRelation;
	readonly relationLabel: string;
}

export interface LiuyaoViewLineCore {
	readonly yinYang: YinYang;
	readonly stem: string;
	readonly branch: string;
	readonly element: Element;
	readonly elementLabel: ElementName;
	readonly relation: SixRelation;
	readonly relationLabel: string;
	readonly shiYing: LiuyaoShiYingRole | null;
	readonly shiYingLabel: LiuyaoShiYingLabel | null;
	readonly isVoid: boolean;
}

export interface LiuyaoViewChangedLine extends LiuyaoViewLineCore {
	/** 装卦层给变爻照抄了本卦世应；视图里变爻世应一律为空。 */
	readonly shiYing: null;
	readonly shiYingLabel: null;
}

export interface LiuyaoViewLineRow {
	/** 爻位（从上爻 6 到初爻 1）。 */
	readonly position: number;
	readonly positionLabel: string;
	readonly isMoving: boolean;
	readonly spirit: SixSpirit;
	readonly spiritLabel: string;
	readonly original: LiuyaoViewLineCore;
	readonly fuShen: LiuyaoViewFuShen | null;
	readonly changed: LiuyaoViewChangedLine | null;
	/** 本爻与变爻的五行生克（本爻 → 变爻）；无变卦时为 null。 */
	readonly changeRelation: LiuyaoElementRelation | null;
}

export interface LiuyaoViewShenshaHit {
	readonly position: number;
	readonly positionLabel: string;
	readonly stem: string;
	readonly branch: string;
	readonly matchedOn: string;
	readonly matchedKind: Extract<ShenShaTargetKind, "branch" | "stem">;
}

export interface LiuyaoViewShenshaItem {
	readonly key: string;
	readonly name: string;
	readonly category: ShenShaCategory;
	readonly targetKind: ShenShaTargetKind;
	readonly targets: readonly string[];
	readonly hitPositions: readonly number[];
	readonly hits: readonly LiuyaoViewShenshaHit[];
}

export interface LiuyaoViewShenshaGroups {
	readonly auspicious: readonly LiuyaoViewShenshaItem[];
	readonly neutral: readonly LiuyaoViewShenshaItem[];
	readonly inauspicious: readonly LiuyaoViewShenshaItem[];
}

export interface LiuyaoView {
	readonly version: typeof LIUYAO_VIEW_VERSION;
	readonly header: LiuyaoViewHeader;
	readonly original: LiuyaoViewHexagramHeader;
	readonly changed: LiuyaoViewHexagramHeader | null;
	readonly hasChanged: boolean;
	/** 升序排列的动爻爻位（1..6）。 */
	readonly movingPositions: readonly number[];
	/** 六行爻，按上爻（6）到初爻（1）排列。 */
	readonly lines: readonly LiuyaoViewLineRow[];
	/** 神煞按吉 / 中性 / 凶分组，保留排盘的固定顺序。 */
	readonly shensha: LiuyaoViewShenshaGroups;
}
