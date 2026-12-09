/**
 * 测试用对照表：AstroZi 上游 `constants/kong-wang.ts`（0783446）原样保留，只用来核对 `calculateKongWang`，不随包导出。
 */
interface KongWangRule {
	xunHead: string;
	pillars: string[];
	voidBranches: [string, string];
	note?: string;
}

// 六十甲子六旬空亡：甲子旬戌亥、甲戌旬申酉、甲申旬午未、甲午旬辰巳、甲辰旬寅卯、甲寅旬子丑
export const KONG_WANG_RULES: KongWangRule[] = [
	{
		xunHead: "甲子",
		pillars: ["甲子", "乙丑", "丙寅", "丁卯", "戊辰", "己巳", "庚午", "辛未", "壬申", "癸酉"],
		voidBranches: ["戌", "亥"],
	},
	{
		xunHead: "甲戌",
		pillars: ["甲戌", "乙亥", "丙子", "丁丑", "戊寅", "己卯", "庚辰", "辛巳", "壬午", "癸未"],
		voidBranches: ["申", "酉"],
	},
	{
		xunHead: "甲申",
		pillars: ["甲申", "乙酉", "丙戌", "丁亥", "戊子", "己丑", "庚寅", "辛卯", "壬辰", "癸巳"],
		voidBranches: ["午", "未"],
	},
	{
		xunHead: "甲午",
		pillars: ["甲午", "乙未", "丙申", "丁酉", "戊戌", "己亥", "庚子", "辛丑", "壬寅", "癸卯"],
		voidBranches: ["辰", "巳"],
	},
	{
		xunHead: "甲辰",
		pillars: ["甲辰", "乙巳", "丙午", "丁未", "戊申", "己酉", "庚戌", "辛亥", "壬子", "癸丑"],
		voidBranches: ["寅", "卯"],
	},
	{
		xunHead: "甲寅",
		pillars: ["甲寅", "乙卯", "丙辰", "丁巳", "戊午", "己未", "庚申", "辛酉", "壬戌", "癸亥"],
		voidBranches: ["子", "丑"],
	},
];

export const getKongWangByGanZhi = (dayGanZhi: string): KongWangRule | undefined =>
	KONG_WANG_RULES.find((rule) => rule.pillars.includes(dayGanZhi));
