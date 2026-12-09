export type LineValue = "yin" | "yang";

export type MovingLineValue = 6 | 7 | 8 | 9;

export type Element = "wood" | "fire" | "earth" | "metal" | "water";
export type YinYang = "yin" | "yang";

export type TrigramId = "qian" | "dui" | "li" | "zhen" | "xun" | "kan" | "gen" | "kun";

export interface Trigram {
	id: TrigramId;
	name: string;
	pinyin: string;
	element: Element;
	attribute: string;
	ordinal: number;
	lines: LineValue[];
}

export interface HexagramDefinition {
	number: number;
	name: string;
	pinyin: string;
	alias?: string;
	upper: TrigramId;
	lower: TrigramId;
	meaning: string;
}

export interface Hexagram extends HexagramDefinition {
	lines: LineValue[];
	code: string;
}

export interface LineState {
	position: number;
	value: LineValue;
	isMoving: boolean;
	raw?: MovingLineValue | number;
}

export type DivinationMethod = "coins" | "time" | "numbers" | "yarrow" | "manual" | "hexagram";

/** 手动输入的爻值：0/1 表示阴阳，或包含动爻信息 */
export interface ManualYaoInput {
	/** 爻值：0=阴，1=阳 */
	value: 0 | 1;
	/** 是否为动爻 */
	isMoving?: boolean;
}

export interface DivinationRequest {
	method: DivinationMethod;
	question?: string;
	throws?: number[];
	numbers?: number[];
	datetime?: string | Date;
	/** 起卦人时区（IANA 名称或 "+08:00" 这类偏移），时间起卦用；省略时用运行设备的时区 */
	timeZone?: string;
	stalks?: number[];
	/** 手动输入六爻（从初爻到上爻） */
	manualYao?: ManualYaoInput[];
	/** 卦号（1-64）或卦名 */
	hexagramId?: number | string;
	/** 动爻位置（1-6），可多个 */
	movingPositions?: number[];
}

export interface DivinationResult {
	method: DivinationMethod;
	original: Hexagram;
	changed?: Hexagram;
	upper: Trigram;
	lower: Trigram;
	lines: LineState[];
	movingLines: LineState[];
	question?: string;
	metadata?: Record<string, unknown>;
}

export interface SexagenaryInfo {
	year: string;
	month: string;
	day: string;
	hour: string;
}

export interface CalendarInfo {
	lunar: {
		year: number;
		month: number;
		day: number;
		/** 是否闰月；闰月的 `month` 写它所闰的月份。 */
		isLeapMonth: boolean;
	};
	solar: {
		year: number;
		month: number;
		day: number;
	};
	solarTerm: {
		name: string;
	};
	sexagenary: SexagenaryInfo;
}

export interface NaJiaEntry {
	stem: string;
	branch: string;
}

export interface KongWangResult {
	stem: string;
	branch: string;
	voidBranches: [string, string];
}

export type ShenShaCategory = "auspicious" | "neutral" | "inauspicious";

export type ShenShaTargetKind = "branch" | "stem" | "context";

export interface ShenShaHit {
	position: number;
	stem: string;
	branch: string;
	relation: SixRelation;
	isShiYao: boolean;
	isYingYao: boolean;
	matchedOn: string;
	matchedKind: Extract<ShenShaTargetKind, "branch" | "stem">;
}

export interface LiuyaoShenshaItem {
	key: string;
	name: string;
	category: ShenShaCategory;
	targets: string[];
	targetKind: ShenShaTargetKind;
	description: string;
	sourceRule: string;
	hits: ShenShaHit[];
}

export interface LiuyaoShenshaResult {
	auspicious: LiuyaoShenshaItem[];
	neutral: LiuyaoShenshaItem[];
	inauspicious: LiuyaoShenshaItem[];
}

// ========== 六爻专用类型 ==========

/** 完整的卦象文本数据 */
export interface HexagramText {
	/** 卦序号 1-64 */
	number: number;
	/** 卦名（中文） */
	name: string;
	/** 卦符号 */
	symbol: string;
	/** 上卦 */
	upperGua: string;
	/** 下卦 */
	lowerGua: string;
	/** 卦全名，如"乾为天" */
	title: string;
	/** 卦结构说明，如"乾下乾上" */
	subtitle: string;
	/** 读音说明 */
	pronunciation: string;
	/** 简要描述 */
	description: string;
	/** 卦辞 */
	guaCi: string;
	/** 爻辞（6-7条，含用九/用六） */
	yaoCi: string[];
	/** 彖传 */
	tuanZhuan: string[];
	/** 象传 */
	xiangZhuan: string[];
	/** 文言传（乾坤两卦有完整文言） */
	wenYan: string[];
	/** 现代释义 */
	meaning: string;
	/** 来源URL */
	sourceUrl?: string;
}

/** 六十四卦目录项（用于轻量列表浏览） */
export interface HexagramCatalogItem {
	/** 卦序号 1-64 */
	number: number;
	/** 卦名 */
	name: string;
	/** 卦符号 */
	symbol: string;
	/** 卦全名，如"乾为天" */
	title: string;
	/** 卦结构说明，如"乾下乾上" */
	subtitle: string;
	/** 上卦 */
	upperGua: string;
	/** 下卦 */
	lowerGua: string;
}

/** 八宫归属 */
export type PalaceId = "qian" | "dui" | "li" | "zhen" | "xun" | "kan" | "gen" | "kun";

/** 八宫卦信息 */
export interface PalaceHexagram {
	/** 卦序号 */
	number: number;
	/** 卦名 */
	name: string;
	/** 所属宫 */
	palace: PalaceId;
	/** 宫内排序（1-8: 本宫、一世、二世、三世、四世、五世、游魂、归魂） */
	order: number;
	/** 世爻位置（1-6） */
	shiYao: number;
	/** 应爻位置（1-6） */
	yingYao: number;
}

/** 纳甲信息 */
export interface NajiaLine {
	/** 爻位（1-6，从下往上） */
	position: number;
	/** 天干 */
	stem: string;
	/** 地支 */
	branch: string;
	/** 五行 */
	element: Element;
}

/** 六亲类型 */
export type SixRelation = "parent" | "sibling" | "offspring" | "wealth" | "officer";

/** 六神类型 */
export type SixSpirit = "qinglong" | "zhuque" | "gouchen" | "tengshe" | "baihu" | "xuanwu";

/** 六爻排盘单爻信息 */
export interface LiuyaoLine {
	/** 爻位（1-6） */
	position: number;
	/** 阴阳 */
	yinYang: YinYang;
	/** 是否动爻 */
	isMoving: boolean;
	/** 纳甲天干 */
	stem: string;
	/** 纳甲地支 */
	branch: string;
	/** 五行 */
	element: Element;
	/** 六亲 */
	relation: SixRelation;
	/** 六神 */
	spirit: SixSpirit;
	/** 是否世爻 */
	isShiYao: boolean;
	/** 是否应爻 */
	isYingYao: boolean;
	/** 伏神信息（如有） */
	fuShen?: {
		stem: string;
		branch: string;
		element: Element;
		relation: SixRelation;
	};
}

export interface GuaShenResult {
	branch: string;
	position: number;
	yinYang: YinYang;
}

/** 六爻完整排盘结果 */
export interface LiuyaoPlate {
	/** 起卦方式 */
	method: DivinationMethod;
	/** 本卦 */
	originalHexagram: Hexagram;
	/** 变卦（如有动爻） */
	changedHexagram?: Hexagram;
	/** 本卦爻详情 */
	lines: LiuyaoLine[];
	/** 变卦爻详情（如有动爻） */
	changedLines?: LiuyaoLine[];
	/** 所属八宫 */
	palace: PalaceId;
	/** 世爻位置 */
	shiYao: number;
	/** 应爻位置 */
	yingYao: number;
	/** 日干支 */
	dayGanZhi: string;
	/** 月建 */
	monthBranch: string;
	/** 日空亡 */
	kongWang?: KongWangResult;
	/** 卦身 */
	guaShen?: GuaShenResult;
	/** 常用神煞 */
	shensha?: LiuyaoShenshaResult;
	/** 起卦时间 */
	datetime: Date;
	/** 问题 */
	question?: string;
	/** 原始数据（供调试） */
	rawData?: Record<string, unknown>;
	/** LLM友好的文本描述 */
	llmContext?: string;
}
