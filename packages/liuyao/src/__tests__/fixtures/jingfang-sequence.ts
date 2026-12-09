import type { TrigramId } from "../../types.ts";

/**
 * 测试用对照表：AstroZi 上游 `constants/jingfang-sequence.ts`（0783446）原样保留，只用来核对 `HEXAGRAMS` 的上下卦，不随包导出。
 */
interface JingFangSequenceItem {
	number: number;
	name: string;
	upper: TrigramId;
	lower: TrigramId;
}

// 京房纳甲卦序（首复卦：乾坤、屯蒙、需讼、师比、...），按《京氏易传》十二消息卦序展开
export const JINGFANG_SEQUENCE: JingFangSequenceItem[] = [
	{ number: 1, name: "乾为天", upper: "qian", lower: "qian" },
	{ number: 2, name: "坤为地", upper: "kun", lower: "kun" },
	{ number: 3, name: "水雷屯", upper: "kan", lower: "zhen" },
	{ number: 4, name: "山水蒙", upper: "gen", lower: "kan" },
	{ number: 5, name: "水天需", upper: "kan", lower: "qian" },
	{ number: 6, name: "天水讼", upper: "qian", lower: "kan" },
	{ number: 7, name: "地水师", upper: "kun", lower: "kan" },
	{ number: 8, name: "水地比", upper: "kan", lower: "kun" },
	{ number: 9, name: "风天小畜", upper: "xun", lower: "qian" },
	{ number: 10, name: "天泽履", upper: "qian", lower: "dui" },
	{ number: 11, name: "地天泰", upper: "kun", lower: "qian" },
	{ number: 12, name: "天地否", upper: "qian", lower: "kun" },
	{ number: 13, name: "天火同人", upper: "qian", lower: "li" },
	{ number: 14, name: "火天大有", upper: "li", lower: "qian" },
	{ number: 15, name: "地山谦", upper: "kun", lower: "gen" },
	{ number: 16, name: "雷地豫", upper: "zhen", lower: "kun" },
	{ number: 17, name: "泽雷随", upper: "dui", lower: "zhen" },
	{ number: 18, name: "山风蛊", upper: "gen", lower: "xun" },
	{ number: 19, name: "地泽临", upper: "kun", lower: "dui" },
	{ number: 20, name: "风地观", upper: "xun", lower: "kun" },
	{ number: 21, name: "火雷噬嗑", upper: "li", lower: "zhen" },
	{ number: 22, name: "山火贲", upper: "gen", lower: "li" },
	{ number: 23, name: "山地剥", upper: "gen", lower: "kun" },
	{ number: 24, name: "地雷复", upper: "kun", lower: "zhen" },
	{ number: 25, name: "天雷无妄", upper: "qian", lower: "zhen" },
	{ number: 26, name: "山天大畜", upper: "gen", lower: "qian" },
	{ number: 27, name: "山雷颐", upper: "gen", lower: "zhen" },
	{ number: 28, name: "泽风大过", upper: "dui", lower: "xun" },
	{ number: 29, name: "坎为水", upper: "kan", lower: "kan" },
	{ number: 30, name: "离为火", upper: "li", lower: "li" },
	{ number: 31, name: "泽山咸", upper: "dui", lower: "gen" },
	{ number: 32, name: "雷风恒", upper: "zhen", lower: "xun" },
	{ number: 33, name: "天山遁", upper: "qian", lower: "gen" },
	{ number: 34, name: "雷天大壮", upper: "zhen", lower: "qian" },
	{ number: 35, name: "火地晋", upper: "li", lower: "kun" },
	{ number: 36, name: "地火明夷", upper: "kun", lower: "li" },
	{ number: 37, name: "风火家人", upper: "xun", lower: "li" },
	{ number: 38, name: "火泽睽", upper: "li", lower: "dui" },
	{ number: 39, name: "水山蹇", upper: "kan", lower: "gen" },
	{ number: 40, name: "雷水解", upper: "zhen", lower: "kan" },
	{ number: 41, name: "山泽损", upper: "gen", lower: "dui" },
	{ number: 42, name: "风雷益", upper: "xun", lower: "zhen" },
	{ number: 43, name: "泽天夬", upper: "dui", lower: "qian" },
	{ number: 44, name: "天风姤", upper: "qian", lower: "xun" },
	{ number: 45, name: "泽地萃", upper: "dui", lower: "kun" },
	{ number: 46, name: "地风升", upper: "kun", lower: "xun" },
	{ number: 47, name: "泽水困", upper: "dui", lower: "kan" },
	{ number: 48, name: "水风井", upper: "kan", lower: "xun" },
	{ number: 49, name: "泽火革", upper: "dui", lower: "li" },
	{ number: 50, name: "火风鼎", upper: "li", lower: "xun" },
	{ number: 51, name: "震为雷", upper: "zhen", lower: "zhen" },
	{ number: 52, name: "艮为山", upper: "gen", lower: "gen" },
	{ number: 53, name: "风山渐", upper: "xun", lower: "gen" },
	{ number: 54, name: "雷泽归妹", upper: "zhen", lower: "dui" },
	{ number: 55, name: "雷火丰", upper: "zhen", lower: "li" },
	{ number: 56, name: "火山旅", upper: "li", lower: "gen" },
	{ number: 57, name: "巽为风", upper: "xun", lower: "xun" },
	{ number: 58, name: "兑为泽", upper: "dui", lower: "dui" },
	{ number: 59, name: "风水涣", upper: "xun", lower: "kan" },
	{ number: 60, name: "水泽节", upper: "kan", lower: "dui" },
	{ number: 61, name: "风泽中孚", upper: "xun", lower: "dui" },
	{ number: 62, name: "雷山小过", upper: "zhen", lower: "gen" },
	{ number: 63, name: "水火既济", upper: "kan", lower: "li" },
	{ number: 64, name: "火水未济", upper: "li", lower: "kan" },
];
