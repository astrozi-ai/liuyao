import type {
	LiuyaoLine,
	LiuyaoShenshaItem,
	LiuyaoShenshaResult,
	ShenShaCategory,
	ShenShaTargetKind,
} from "../types.ts";

type ShenshaInput = {
	dayStem: string;
	dayBranch: string;
	yearBranch?: string;
	monthStem?: string;
	monthBranch?: string;
	yearStem?: string;
	lines?: LiuyaoLine[];
};

type RuleSpec = {
	key: string;
	name: string;
	category: ShenShaCategory;
	description: string;
	sourceRule: string;
	targetKind: ShenShaTargetKind;
	targets: string[];
};

const TIAN_YI_MAP: Record<string, string[]> = {
	甲: ["丑", "未"],
	乙: ["子", "申"],
	丙: ["酉", "亥"],
	丁: ["酉", "亥"],
	戊: ["丑", "未"],
	己: ["子", "申"],
	庚: ["丑", "未"],
	辛: ["寅", "午"],
	壬: ["卯", "巳"],
	癸: ["卯", "巳"],
};

const LUSHEN_MAP: Record<string, string[]> = {
	甲: ["寅"],
	乙: ["卯"],
	丙: ["巳"],
	丁: ["午"],
	戊: ["巳"],
	己: ["午"],
	庚: ["申"],
	辛: ["酉"],
	壬: ["亥"],
	癸: ["子"],
};

const WENCHANG_MAP: Record<string, string[]> = {
	甲: ["巳"],
	乙: ["午"],
	丙: ["申"],
	丁: ["酉"],
	戊: ["申"],
	己: ["酉"],
	庚: ["亥"],
	辛: ["子"],
	壬: ["寅"],
	癸: ["卯"],
};

const YANGREN_MAP: Record<string, string[]> = {
	甲: ["卯"],
	乙: ["寅"],
	丙: ["午"],
	丁: ["巳"],
	戊: ["午"],
	己: ["巳"],
	庚: ["酉"],
	辛: ["申"],
	壬: ["子"],
	癸: ["亥"],
};

const YIMA_MAP: Record<string, string> = {
	申: "寅",
	子: "寅",
	辰: "寅",
	巳: "亥",
	酉: "亥",
	丑: "亥",
	寅: "申",
	午: "申",
	戌: "申",
	亥: "巳",
	卯: "巳",
	未: "巳",
};

const XIANCHI_MAP: Record<string, string> = {
	寅: "卯",
	午: "卯",
	戌: "卯",
	巳: "午",
	酉: "午",
	丑: "午",
	申: "酉",
	子: "酉",
	辰: "酉",
	亥: "子",
	卯: "子",
	未: "子",
};

const HUAGAI_MAP: Record<string, string> = {
	申: "辰",
	子: "辰",
	辰: "辰",
	亥: "未",
	卯: "未",
	未: "未",
	寅: "戌",
	午: "戌",
	戌: "戌",
	巳: "丑",
	酉: "丑",
	丑: "丑",
};

const ZAISHA_MAP: Record<string, string> = {
	申: "午",
	子: "午",
	辰: "午",
	亥: "酉",
	卯: "酉",
	未: "酉",
	寅: "子",
	午: "子",
	戌: "子",
	巳: "卯",
	酉: "卯",
	丑: "卯",
};

/** 天德按月建查：正丁二申三壬四辛五亥六甲七癸八寅九丙十乙十一巳十二庚，有干有支。 */
const TIANDE_MONTH_MAP: Record<string, string> = {
	寅: "丁",
	卯: "申",
	辰: "壬",
	巳: "辛",
	午: "亥",
	未: "甲",
	申: "癸",
	酉: "寅",
	戌: "丙",
	亥: "乙",
	子: "巳",
	丑: "庚",
};

const YUEDE_BRANCH_TO_STEM: Record<string, string> = {
	寅: "丙",
	午: "丙",
	戌: "丙",
	申: "壬",
	子: "壬",
	辰: "壬",
	亥: "甲",
	卯: "甲",
	未: "甲",
	巳: "庚",
	酉: "庚",
	丑: "庚",
};

const TIANYI_MONTH_MAP: Record<string, string> = {
	寅: "卯",
	卯: "亥",
	辰: "丑",
	巳: "未",
	午: "巳",
	未: "卯",
	申: "亥",
	酉: "丑",
	戌: "未",
	亥: "巳",
	子: "卯",
	丑: "亥",
};

const TIANXI_MONTH_MAP: Record<string, string> = {
	寅: "戌",
	卯: "戌",
	辰: "戌",
	巳: "丑",
	午: "丑",
	未: "丑",
	申: "辰",
	酉: "辰",
	戌: "辰",
	亥: "未",
	子: "未",
	丑: "未",
};

const WANGWANG_MONTH_MAP: Record<string, string> = {
	寅: "寅",
	卯: "巳",
	辰: "申",
	巳: "亥",
	午: "卯",
	未: "午",
	申: "酉",
	酉: "子",
	戌: "辰",
	亥: "未",
	子: "戌",
	丑: "丑",
};

const BAIHU_MONTH_MAP: Record<string, string> = {
	寅: "申",
	卯: "酉",
	辰: "戌",
	巳: "亥",
	午: "子",
	未: "丑",
	申: "寅",
	酉: "卯",
	戌: "辰",
	亥: "巳",
	子: "午",
	丑: "未",
};

const TIANKU_MONTH_MAP: Record<string, string> = {
	寅: "未",
	卯: "申",
	辰: "酉",
	巳: "戌",
	午: "未",
	未: "申",
	申: "酉",
	酉: "戌",
	戌: "未",
	亥: "申",
	子: "酉",
	丑: "戌",
};

const TIANYU_MONTH_MAP: Record<string, string> = {
	寅: "亥",
	卯: "申",
	辰: "巳",
	巳: "寅",
	午: "亥",
	未: "申",
	申: "巳",
	酉: "寅",
	戌: "亥",
	亥: "申",
	子: "巳",
	丑: "寅",
};

const TIANZEI_MONTH_MAP: Record<string, string> = {
	寅: "丑",
	卯: "子",
	辰: "亥",
	巳: "戌",
	午: "酉",
	未: "申",
	申: "未",
	酉: "午",
	戌: "巳",
	亥: "辰",
	子: "卯",
	丑: "寅",
};

const SANGCHE_MONTH_MAP: Record<string, string> = {
	寅: "酉",
	卯: "酉",
	辰: "酉",
	巳: "子",
	午: "子",
	未: "子",
	申: "卯",
	酉: "卯",
	戌: "卯",
	亥: "午",
	子: "午",
	丑: "午",
};

const TIANER_MAP: Record<string, string> = {
	寅: "巳",
	卯: "巳",
	辰: "巳",
	巳: "寅",
	午: "寅",
	未: "寅",
	申: "亥",
	酉: "亥",
	戌: "亥",
	亥: "申",
	子: "申",
	丑: "申",
};

const TIANMU_MAP: Record<string, string> = {
	寅: "亥",
	卯: "亥",
	辰: "亥",
	巳: "申",
	午: "申",
	未: "申",
	申: "巳",
	酉: "巳",
	戌: "巳",
	亥: "寅",
	子: "寅",
	丑: "寅",
};

function one(value?: string): string[] {
	return value ? [value] : [];
}

function matchesFor(
	lines: LiuyaoLine[] | undefined,
	targets: string[],
	targetKind: ShenShaTargetKind,
) {
	if (!lines || targetKind === "context") return [];
	return lines
		.filter((line) =>
			targetKind === "branch" ? targets.includes(line.branch) : targets.includes(line.stem),
		)
		.map((line) => ({
			position: line.position,
			stem: line.stem,
			branch: line.branch,
			relation: line.relation,
			isShiYao: line.isShiYao,
			isYingYao: line.isYingYao,
			matchedOn: targetKind === "branch" ? line.branch : line.stem,
			matchedKind: targetKind,
		}));
}

function createRule(input: RuleSpec, lines?: LiuyaoLine[]): LiuyaoShenshaItem | null {
	const targets = Array.from(new Set(input.targets.filter(Boolean)));
	if (targets.length === 0) return null;
	const hits = matchesFor(lines, targets, input.targetKind);
	if (lines && input.targetKind !== "context" && hits.length === 0) return null;
	return { ...input, targets, hits };
}

function pushIfPresent(bucket: LiuyaoShenshaItem[], input: RuleSpec, lines?: LiuyaoLine[]) {
	const item = createRule(input, lines);
	if (item) bucket.push(item);
}

/**
 * 同一爻位（或都没落爻）的神煞按名称排的次序：上游 liuyao-core 用 `localeCompare(…, "zh-Hans-CN")`（拼音序），
 * 这里把那个次序固定成表，不在运行时调排序规则。QuickJS（NSH）没有 Intl，`localeCompare` 不认语言，
 * 排出来是码位序，同一盘在 Bun 和 NSH 里就排得不一样（#589）。表与 ICU zh-Hans-CN 的次序由
 * `__tests__/shensha-order.test.ts` 核对漂移；新增神煞要先进这张表，不在表里的名字直接报错。
 */
export const SHENSHA_NAME_ORDER = [
	"白虎煞",
	"华盖",
	"禄神",
	"丧车",
	"桃花（咸池）",
	"天德",
	"天耳",
	"天哭",
	"天目",
	"天喜",
	"天医",
	"天乙贵人",
	"天狱",
	"天贼",
	"往亡",
	"文昌",
	"羊刃",
	"驿马",
	"月德",
	"灾煞",
] as const;

const NAME_RANK: ReadonlyMap<string, number> = new Map(
	SHENSHA_NAME_ORDER.map((name, index) => [name, index]),
);

function nameRank(name: string): number {
	const rank = NAME_RANK.get(name);
	if (rank === undefined) throw new Error(`神煞「${name}」不在 SHENSHA_NAME_ORDER 里`);
	return rank;
}

function sortItems(items: LiuyaoShenshaItem[]): LiuyaoShenshaItem[] {
	return items.sort((left, right) => {
		const leftPos = left.hits[0]?.position ?? 99;
		const rightPos = right.hits[0]?.position ?? 99;
		return leftPos - rightPos || nameRank(left.name) - nameRank(right.name);
	});
}

function buildAuspiciousRules(input: ShenshaInput): RuleSpec[] {
	const items: RuleSpec[] = [
		{
			key: "tianyi",
			name: "天乙贵人",
			category: "auspicious",
			targets: TIAN_YI_MAP[input.dayStem] ?? [],
			targetKind: "branch",
			description: "贵人扶助，求人谋事更易得助。",
			sourceRule: "day_stem_tianyi",
		},
		{
			key: "lushen",
			name: "禄神",
			category: "auspicious",
			targets: LUSHEN_MAP[input.dayStem] ?? [],
			targetKind: "branch",
			description: "主俸禄与得益，求职加薪类事项更敏感。",
			sourceRule: "day_stem_lushen",
		},
		{
			key: "tianxi",
			name: "天喜",
			category: "auspicious",
			targets: one(input.monthBranch ? TIANXI_MONTH_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "主喜庆与喜讯，常作事情气氛的加分项。",
			sourceRule: "month_branch_tianxi",
		},
		{
			key: "tianyi_medical",
			name: "天医",
			category: "auspicious",
			targets: one(input.monthBranch ? TIANYI_MONTH_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "主医药与救解，占病得此多主有救。",
			sourceRule: "month_branch_tianyi_medical",
		},
		{
			key: "tiande",
			name: "天德",
			category: "auspicious",
			targets: one(input.monthBranch ? TIANDE_MONTH_MAP[input.monthBranch] : undefined).filter(
				(target) =>
					[
						input.yearStem,
						input.monthStem,
						input.dayStem,
						input.yearBranch,
						input.monthBranch,
						input.dayBranch,
					].includes(target),
			),
			targetKind: "context",
			description: "德星解厄，作辅助吉象，不单独改写卦义。",
			sourceRule: "month_branch_tiande",
		},
		{
			key: "yuede",
			name: "月德",
			category: "auspicious",
			targets:
				input.monthBranch &&
				[input.yearStem, input.monthStem, input.dayStem].includes(
					YUEDE_BRANCH_TO_STEM[input.monthBranch] ?? "",
				)
					? [YUEDE_BRANCH_TO_STEM[input.monthBranch] ?? ""]
					: [],
			targetKind: "context",
			description: "月德主和缓与转圜，多作减凶助吉之辅象。",
			sourceRule: "month_branch_yuede",
		},
		{
			key: "wenchang",
			name: "文昌",
			category: "auspicious",
			targets: WENCHANG_MAP[input.dayStem] ?? [],
			targetKind: "branch",
			description: "主文书、表达、学业与应试消息。",
			sourceRule: "day_stem_wenchang",
		},
	];
	return items;
}

function buildNeutralRules(input: ShenshaInput): RuleSpec[] {
	return [
		{
			key: "yima",
			name: "驿马",
			category: "neutral",
			targets: one(YIMA_MAP[input.dayBranch]),
			targetKind: "branch",
			description: "主走动奔波与位移，好坏要看主线旺衰。",
			sourceRule: "day_branch_yima",
		},
		{
			key: "xianchi",
			name: "桃花（咸池）",
			category: "neutral",
			targets: one(input.monthBranch ? XIANCHI_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "主情感、人际与桃花信息，婚恋题更敏感。",
			sourceRule: "month_branch_xianchi",
		},
		{
			key: "tianer",
			name: "天耳",
			category: "neutral",
			targets: one(input.monthBranch ? TIANER_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "主听闻与消息回音，寻人与消息题可作细描。",
			sourceRule: "month_branch_tianer",
		},
		{
			key: "tianmu",
			name: "天目",
			category: "neutral",
			targets: one(input.monthBranch ? TIANMU_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "主见面与看见，寻人寻物题多作辅证。",
			sourceRule: "month_branch_tianmu",
		},
		{
			key: "huagai",
			name: "华盖",
			category: "neutral",
			targets: one(input.yearBranch ? HUAGAI_MAP[input.yearBranch] : undefined),
			targetKind: "branch",
			description: "偏向孤高、技艺与宗教艺术气质，作辅助象看。",
			sourceRule: "year_branch_huagai",
		},
	];
}

function buildInauspiciousRules(input: ShenshaInput): RuleSpec[] {
	return [
		{
			key: "wangwang",
			name: "往亡",
			category: "inauspicious",
			targets: one(input.monthBranch ? WANGWANG_MONTH_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "不利出行与外出办事，行人题需谨慎。",
			sourceRule: "month_branch_wangwang",
		},
		{
			key: "baihu_sha",
			name: "白虎煞",
			category: "inauspicious",
			targets: one(input.monthBranch ? BAIHU_MONTH_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "多主病灾刑伤与凶险，宜结合用神旺衰再看。",
			sourceRule: "month_branch_baihu_sha",
		},
		{
			key: "tianku",
			name: "天哭",
			category: "inauspicious",
			targets: one(input.monthBranch ? TIANKU_MONTH_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "多主悲哭忧戚，占病与伤心之事更需留意。",
			sourceRule: "month_branch_tianku",
		},
		{
			key: "tianyu",
			name: "天狱",
			category: "inauspicious",
			targets: one(input.monthBranch ? TIANYU_MONTH_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "主讼狱与受困，官非口舌题可作重提示。",
			sourceRule: "month_branch_tianyu",
		},
		{
			key: "tianzei",
			name: "天贼",
			category: "inauspicious",
			targets: one(input.monthBranch ? TIANZEI_MONTH_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "主失盗与破耗，求财出行题宜加防范。",
			sourceRule: "month_branch_tianzei",
		},
		{
			key: "sangche",
			name: "丧车",
			category: "inauspicious",
			targets: one(input.monthBranch ? SANGCHE_MONTH_MAP[input.monthBranch] : undefined),
			targetKind: "branch",
			description: "主病厄与车祸之忧，属重凶提示。",
			sourceRule: "season_sangche",
		},
		{
			key: "yangren",
			name: "羊刃",
			category: "inauspicious",
			targets: YANGREN_MAP[input.dayStem] ?? [],
			targetKind: "branch",
			description: "主刚烈冲突与刑伤，宜防硬碰硬。",
			sourceRule: "day_stem_yangren",
		},
		{
			key: "zaisha",
			name: "灾煞",
			category: "inauspicious",
			targets: one(input.yearBranch ? ZAISHA_MAP[input.yearBranch] : undefined),
			targetKind: "branch",
			description: "多主阻滞与意外，作雪上加霜之辅象。",
			sourceRule: "year_branch_zaisha",
		},
	];
}

/**
 * 计算六爻常用神煞。
 *
 * 默认只输出当前排盘真正命中的神煞；若未提供 lines，则返回当前时间口径下
 * 已激活的目标神煞定义，hits 为空。
 */
export function calculateLiuyaoShensha(input: ShenshaInput): LiuyaoShenshaResult {
	const auspicious: LiuyaoShenshaItem[] = [];
	const neutral: LiuyaoShenshaItem[] = [];
	const inauspicious: LiuyaoShenshaItem[] = [];

	for (const rule of buildAuspiciousRules(input)) {
		pushIfPresent(auspicious, rule, input.lines);
	}
	for (const rule of buildNeutralRules(input)) {
		pushIfPresent(neutral, rule, input.lines);
	}
	for (const rule of buildInauspiciousRules(input)) {
		pushIfPresent(inauspicious, rule, input.lines);
	}

	return {
		auspicious: sortItems(auspicious),
		neutral: sortItems(neutral),
		inauspicious: sortItems(inauspicious),
	};
}
