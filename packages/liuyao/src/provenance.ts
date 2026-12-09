/**
 * 六爻排盘规则与数据表的出处清单（Rule Provenance）。
 *
 * 本包自 AstroZi `packages/liuyao-core`（提交 0783446）的排盘层迁入（fortune-algo #588，分层见 #564：
 * author_guidance: AstroZi, 2026-12-05「389统一干净迁移算法层」）。上游代码没有书证，迁入时每条规则
 * 都是 `unresolved`，不当作已裁定的默认；精修时逐条补书章节或 `author_guidance`，补上一条改一条的 `status`。
 * AstroZi 只是实现血缘，不是原书出处。
 */

export type LiuyaoRuleStatus = "sourced" | "unresolved" | "contested";

export interface LiuyaoRuleProvenance {
	/** 规则编号，精修时按它对账。 */
	readonly id: string;
	/** 这条规则主张什么。 */
	readonly rule: string;
	/** 实现这条规则的导出符号；神煞写 `shensha:<key>`。 */
	readonly symbols: readonly string[];
	readonly status: LiuyaoRuleStatus;
	/** 精修时要看的地方：疑点、口径分歧或上游写法上的问题。 */
	readonly note?: string;
}

const rule = (
	id: string,
	text: string,
	symbols: readonly string[],
	note?: string,
	status: LiuyaoRuleStatus = "unresolved",
): LiuyaoRuleProvenance =>
	Object.freeze({ id, rule: text, symbols, status, ...(note ? { note } : {}) });

const CASTING: readonly LiuyaoRuleProvenance[] = [
	rule(
		"coin-values",
		"铜钱法：三钱之和 6 老阴、7 少阳、8 少阴、9 老阳，6、9 为动爻；也收 18 个单钱值（2 或 3）三个一组相加。",
		["divineByCoins"],
		"单钱取值 2/3 对应字背的约定未注明。",
	),
	rule("yarrow-values", "蓍草法：调用方给出六爻的 6–9 之数，与铜钱同读；本包不演蓍草的分揲过程。", [
		"divineByYarrow",
	]),
	rule(
		"number-casting",
		"数字起卦：第一个数除 8 余数取上卦、第二个数取下卦（余 0 作 8，先天卦数），诸数之和除 6 余数取动爻（余 0 作 6）。",
		["divineByNumbers"],
		"梅花易数各家取法不一（单数、两数、诸数和取动爻），本条是上游写法。",
	),
	rule(
		"time-casting",
		"时间起卦：年+月+日除 8 取上卦，再加时除 8 取下卦，再加分除 6 取动爻；年月日时分都是起卦人钟面的公历数字。",
		["divineByTime"],
		"梅花易数时间起卦通常用年支数、农历月日与时支数，上游用公历数字和分钟，口径待核。",
	),
	rule("manual-and-named", "手动起卦与指定卦：爻象与动爻由调用方直接给，不涉规则。", [
		"divineByManualYao",
		"divineByHexagram",
		"divine",
	]),
	rule("changed-hexagram", "动爻阴阳互变得变卦。", ["deriveChangedLines", "buildResultPayload"]),
];

const TABLES: readonly LiuyaoRuleProvenance[] = [
	rule("trigrams", "八卦的爻象、五行与先天卦数（乾一兑二离三震四巽五坎六艮七坤八）。", [
		"TRIGRAMS",
		"TRIGRAM_SEQUENCE",
		"TRIGRAM_ID_BY_NAME",
	]),
	rule("hexagrams", "六十四卦卦序（通行本卦序）、卦名与上下卦。", [
		"HEXAGRAMS",
		"HEXAGRAM_BY_NUMBER",
		"HEXAGRAM_BY_NAME",
		"HEXAGRAM_BY_TRIGRAM",
	]),
	rule("najia", "京房纳甲：八卦内外卦所纳天干与地支，地支配五行。", [
		"NAJIA_CONFIG",
		"BRANCH_ELEMENT",
	]),
	rule(
		"eight-palaces",
		"京房八宫：六十四卦归宫、宫序与宫五行，世应爻位（本宫六世、一世至五世、游魂四世、归魂三世）。",
		[
			"PALACE_HEXAGRAMS",
			"WORLD_RESPONSE_POSITIONS",
			"PALACE_NAMES",
			"PALACE_ELEMENT",
			"PALACE_TO_ELEMENT",
		],
	),
	rule("liuchong-liuhe", "六冲卦与六合卦名单。", ["LIUCHONG_HEXAGRAMS", "LIUHE_HEXAGRAMS"]),
	rule(
		"six-relations",
		"六亲以卦宫五行为我：生我父母、我生子孙、克我官鬼、我克妻财、同我兄弟；变卦六亲仍以本卦宫五行论。",
		[
			"SIX_RELATION_LABELS",
			"RELATION_LOOKUP_TABLE",
			"ELEMENT_GENERATE",
			"ELEMENT_GENERATED_BY",
			"ELEMENT_CONTROL",
			"ELEMENT_CONTROLLED_BY",
		],
		"五行生克可改读 @iching/core 的 ELEMENT_GENERATES / ELEMENT_CONTROLS（已有书证）。",
	),
	rule(
		"six-spirits",
		"六神按日干起于初爻：甲乙青龙、丙丁朱雀、戊勾陈、己螣蛇、庚辛白虎、壬癸玄武，依序上排。",
		[
			"SIX_SPIRIT_ORDER",
			"STEM_TO_STARTING_SPIRIT",
			"SPIRIT_LOOKUP_TABLE",
			"SIX_SPIRIT_NAMES",
			"SIX_SPIRIT_SHORT",
		],
	),
	rule(
		"relation-spirit-notes",
		"六亲、六神的类象与吉凶性质说明文字。",
		["RELATION_MEANINGS", "SIX_SPIRIT_NATURE", "SIX_SPIRIT_MEANINGS", "SIX_SPIRIT_EXPLANATIONS"],
		"描述性文字，没有标出处。",
	),
	rule(
		"hexagram-texts",
		"六十四卦卦辞、爻辞、彖传、象传、文言传，另附读音与现代释义。",
		["HEXAGRAM_TEXTS", "HEXAGRAM_TEXTS_PART2", "ALL_HEXAGRAM_TEXTS", "HEXAGRAM_CATALOG"],
		"经传原文属《周易》；上游注明取自易学网（eee-learning.com），读音与现代释义（pronunciation、meaning）是否可随 Apache-2.0 公开发布待核，见 #591。",
	),
];

const ARRANGEMENT: readonly LiuyaoRuleProvenance[] = [
	rule("fu-shen", "伏神：本卦六亲不全时，取本宫首卦（八纯卦）同爻位的缺失六亲伏于飞神之下。", [
		"calculateFuShen",
		"hasAllRelations",
		"getMissingRelations",
	]),
	rule("gua-shen", "卦身：阴世从初爻起午数至世爻，阳世从初爻起子数至世爻。", ["calculateGuaShen"]),
	rule("kong-wang", "旬空：取日干支所在一旬，旬内缺的两个地支为空亡。", ["calculateKongWang"]),
	rule(
		"month-by-term-moment",
		"月建与年干支按节令交节时刻换（经 @iching/core fourPillarsOf）；节气名取所在节气（term-moment）。节气时刻按北京时间比，起卦人在别的时区也一样。",
		["deriveCalendarInfo"],
		"上游按交节日换（交节当天整日已换月建），且拿起卦人钟面比北京时间的节气；迁入改为交节时刻、按北京钟面比，交节前后的盘月建不同，见 golden 对拍差异。",
	),
	rule(
		"day-by-wall-clock",
		"日辰、时辰读起卦人钟面，23 点仍属当日（late-zi-same-day）；农历日同。",
		["deriveCalendarInfo", "querentWallClock"],
		"与上游相同。六爻是否子初换日未见出处。",
	),
];

/** 神煞（shensha-lite），全部公开层（author_guidance: AstroZi, 2026-12-05「神杀也是开源场」，见 #564）。 */
const SHENSHA_KEYS = [
	["tianyi", "天乙贵人，以日干查"],
	["lushen", "禄神，以日干查"],
	["tianxi", "天喜，以月建查"],
	["tianyi_medical", "天医，以月建查"],
	["tiande", "天德：以年干查五虎遁的寅月天干，月干相同即标在月干上"],
	["yuede", "月德，以月建查天干"],
	["wenchang", "文昌，以日干查"],
	["yima", "驿马，以日支三合查"],
	["xianchi", "咸池，以月建三合查"],
	["tianer", "天耳，以月建查"],
	["tianmu", "天目，以月建查"],
	["huagai", "华盖，以年支三合查"],
	["wangwang", "往亡，以月建查"],
	["baihu_sha", "白虎煞，以月建查"],
	["tianku", "天哭，以月建查"],
	["tianyu", "天狱，以月建查"],
	["tianzei", "天贼，以月建查"],
	["sangche", "丧车，以季查"],
	["yangren", "羊刃，以日干查"],
	["zaisha", "灾煞，以年支三合查"],
] as const;

const SHENSHA_NOTE =
	"天乙、禄神、文昌、羊刃、驿马、咸池、华盖、灾煞等与八字神煞同名，可对 @iching/bazi 已补书证的神煞表核对起法。";

const SHENSHA: readonly LiuyaoRuleProvenance[] = SHENSHA_KEYS.map(([key, text]) =>
	key === "tiande"
		? rule(
				"shensha-tiande",
				text,
				["shensha:tiande"],
				"上游的表实为五虎遁（甲己之年丙作首），只在寅月命中；通行天德以月建查（正丁、二申……），口径有疑。",
				"contested",
			)
		: rule(`shensha-${key}`, text, [`shensha:${key}`], SHENSHA_NOTE),
);

export const LIUYAO_RULE_PROVENANCE: readonly LiuyaoRuleProvenance[] = Object.freeze([
	...CASTING,
	...TABLES,
	...ARRANGEMENT,
	...SHENSHA,
]);
