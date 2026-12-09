import { describe, expect, it } from "vitest";
import { calculateFuShen, getMissingRelations, hasAllRelations } from "../arrangement/fu-shen.ts";
import { calculateGuaShen } from "../arrangement/gua-shen.ts";
import { calculateKongWang } from "../arrangement/kong-wang.ts";
import { buildLiuyaoPlate } from "../arrangement/plate-builder.ts";
import { deriveCalendarInfo } from "../calendar.ts";
import { getKongWangByGanZhi, KONG_WANG_RULES } from "./fixtures/kong-wang-rules.ts";
import {
	BRANCH_ELEMENT,
	getFullNaJia,
	getHexagramNaJia,
	getNaJia,
	NAJIA_CONFIG,
} from "../data/najia-table.ts";
import {
	getHexagramsByPalace,
	getPalaceInfo,
	getWorldResponse,
	PALACE_ELEMENT,
	PALACE_HEXAGRAMS,
	WORLD_RESPONSE_POSITIONS,
} from "../data/palace-table.ts";
import {
	ELEMENT_CONTROL,
	ELEMENT_CONTROLLED_BY,
	ELEMENT_GENERATE,
	ELEMENT_GENERATED_BY,
	getRelationByPalace,
	getRelationLabel,
	getRelationMeanings,
	getSixRelation,
	lookupRelation,
	PALACE_TO_ELEMENT,
} from "../data/six-relations.ts";
import {
	getSixSpiritsForDay,
	getSpiritForYao,
	getSpiritInfo,
	getSpiritMeanings,
	getSpiritName,
	getSpiritNature,
	getSpiritShortName,
	getStartingSpirit,
	isAuspiciousSpirit,
	lookupSpirits,
	SIX_SPIRIT_ORDER,
} from "../data/six-spirits.ts";
import { divineByHexagram } from "../divination.ts";
import type { Element, LiuyaoLine, PalaceId, SixSpirit, TrigramId } from "../types.ts";

/** 测试按宿主时区写本地钟面（`new Date(年, 月, 日, …)`），起卦人时区就取宿主时区，钟面不变。 */
const HOST_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
/** 北京钟面的那一瞬间：节气按北京时间交，交节前后的用例要写成北京起卦人。 */
const beijingClock = (year: number, month: number, day: number, hour: number) =>
	new Date(Date.UTC(year, month - 1, day, hour - 8));

const PURE_PALACE_EXPECTED: Record<TrigramId, { hexNumber: number; ganZhi: string[] }> = {
	qian: { hexNumber: 1, ganZhi: ["甲子", "甲寅", "甲辰", "壬午", "壬申", "壬戌"] },
	dui: { hexNumber: 58, ganZhi: ["丁巳", "丁卯", "丁丑", "丁亥", "丁酉", "丁未"] },
	li: { hexNumber: 30, ganZhi: ["己卯", "己丑", "己亥", "己酉", "己未", "己巳"] },
	zhen: { hexNumber: 51, ganZhi: ["庚子", "庚寅", "庚辰", "庚午", "庚申", "庚戌"] },
	xun: { hexNumber: 57, ganZhi: ["辛丑", "辛亥", "辛酉", "辛未", "辛巳", "辛卯"] },
	kan: { hexNumber: 29, ganZhi: ["戊寅", "戊辰", "戊午", "戊申", "戊戌", "戊子"] },
	gen: { hexNumber: 52, ganZhi: ["丙辰", "丙午", "丙申", "丙戌", "丙子", "丙寅"] },
	kun: { hexNumber: 2, ganZhi: ["乙未", "乙巳", "乙卯", "癸丑", "癸亥", "癸酉"] },
};

const EXPECTED_SPIRIT_STARTS: Array<[string, SixSpirit]> = [
	["甲", "qinglong"],
	["乙", "qinglong"],
	["丙", "zhuque"],
	["丁", "zhuque"],
	["戊", "gouchen"],
	["己", "tengshe"],
	["庚", "baihu"],
	["辛", "baihu"],
	["壬", "xuanwu"],
	["癸", "xuanwu"],
];

const EXPECTED_DAY_SPIRIT_CASES: Array<[Date, string, SixSpirit]> = [
	[new Date(2025, 0, 15, 10, 30, 0), "甲", "qinglong"],
	[new Date(2025, 0, 17, 10, 30, 0), "丙", "zhuque"],
	[new Date(2025, 0, 19, 10, 30, 0), "戊", "gouchen"],
	[new Date(2025, 0, 20, 10, 30, 0), "己", "tengshe"],
	[new Date(2025, 0, 21, 10, 30, 0), "庚", "baihu"],
	[new Date(2025, 0, 23, 10, 30, 0), "壬", "xuanwu"],
];

const EXPECTED_KONG_WANG_SAMPLE_PILLARS: Array<[string, [string, string]]> = [
	["甲子", ["戌", "亥"]],
	["癸酉", ["戌", "亥"]],
	["壬戌", ["子", "丑"]],
	["乙丑", ["戌", "亥"]],
	["丙子", ["申", "酉"]],
	["戊申", ["寅", "卯"]],
	["甲申", ["午", "未"]],
	["庚申", ["子", "丑"]],
	["庚午", ["戌", "亥"]],
	["丙午", ["寅", "卯"]],
	["甲辰", ["寅", "卯"]],
	["癸亥", ["子", "丑"]],
	["辛酉", ["子", "丑"]],
];

function makeBareLine(position: number, yinYang: "yin" | "yang", isShiYao: boolean): LiuyaoLine {
	return {
		position,
		yinYang,
		isMoving: false,
		stem: "甲",
		branch: "子",
		element: "water",
		relation: "sibling",
		spirit: "qinglong",
		isShiYao,
		isYingYao: false,
	};
}

describe("Feature: Calendar stem-branch calculation across dates and times", () => {
	it("Given solar dates across solar terms When deriving calendar info Then lunar, solarTerm, and sexagenary pillars match", () => {
		const xiaoHan = deriveCalendarInfo(new Date(2025, 0, 15, 10, 30, 0), HOST_ZONE);
		const lunarNewYear = deriveCalendarInfo(new Date(2025, 0, 29, 12, 0, 0), HOST_ZONE);

		expect(xiaoHan).toEqual({
			lunar: { year: 2024, month: 12, day: 16, isLeapMonth: false },
			solar: { year: 2025, month: 1, day: 15 },
			solarTerm: { name: "小寒" },
			sexagenary: { year: "甲辰", month: "丁丑", day: "甲申", hour: "己巳" },
		});
		expect(lunarNewYear.lunar).toEqual({ year: 2025, month: 1, day: 1, isLeapMonth: false });
		expect(lunarNewYear.solarTerm.name).toBe("大寒");
		expect(lunarNewYear.sexagenary.day).toBe("戊戌");
	});

	it("Given timestamps before and after Lichun and late Zi hour When deriving calendar info Then solarTerm and hour pillar transition", () => {
		const beforeLichun = deriveCalendarInfo(beijingClock(2024, 2, 4, 10), "Asia/Shanghai");
		const afterLichun = deriveCalendarInfo(beijingClock(2024, 2, 4, 18), "Asia/Shanghai");
		const lateZi = deriveCalendarInfo(new Date(2025, 0, 15, 23, 30, 0), HOST_ZONE);

		expect(beforeLichun.solarTerm.name).toBe("大寒");
		expect(beforeLichun.sexagenary.hour).toBe("丁巳");
		expect(afterLichun.solarTerm.name).toBe("立春");
		expect(afterLichun.sexagenary.hour).toBe("辛酉");
		expect(lateZi.sexagenary.hour).toBe("丙子");
	});

	it("Given a date in 2023 闰二月 When deriving calendar info Then the month is 2 and marked leap", () => {
		const leap = deriveCalendarInfo(new Date(2023, 3, 10, 12, 0, 0), HOST_ZONE);

		expect(leap.lunar).toEqual({ year: 2023, month: 2, day: 20, isLeapMonth: true });
	});

	it("Given the 立春 day before and after the term moment When deriving calendar info Then year and month change at the moment, not at the start of the day", () => {
		const beforeLichun = deriveCalendarInfo(beijingClock(2024, 2, 4, 10), "Asia/Shanghai");
		const afterLichun = deriveCalendarInfo(beijingClock(2024, 2, 4, 18), "Asia/Shanghai");

		expect([beforeLichun.sexagenary.year, beforeLichun.sexagenary.month]).toEqual(["癸卯", "乙丑"]);
		expect([afterLichun.sexagenary.year, afterLichun.sexagenary.month]).toEqual(["甲辰", "丙寅"]);
		expect(beforeLichun.sexagenary.day).toBe(afterLichun.sexagenary.day);
	});
});

describe("Feature: Najia assignments across all 8 palaces (乾兑离震巽坎艮坤)", () => {
	it("Given each of the 8 pure palace trigrams When calling getHexagramNaJia and building plates Then traditional Jing Fang stems and branches match", () => {
		const date = new Date(2025, 0, 15, 10, 30, 0);
		for (const palace of Object.keys(PURE_PALACE_EXPECTED) as TrigramId[]) {
			const spec = PURE_PALACE_EXPECTED[palace];
			const entries = getHexagramNaJia(palace, palace);
			const plate = buildLiuyaoPlate(
				divineByHexagram({ hexagramId: spec.hexNumber }),
				date,
				HOST_ZONE,
			);

			expect(entries.map((e) => `${e.stem}${e.branch}`)).toEqual(spec.ganZhi);
			expect(plate.lines.map((l) => `${l.stem}${l.branch}`)).toEqual(spec.ganZhi);
			expect(plate.palace).toBe(palace);
		}
	});

	it("Given composite hexagrams and full najia queries When resolving lower and upper trigrams Then stems, branches, and elements align", () => {
		const tai = getFullNaJia("qian", "kun").map(
			(l) => `${l.position}:${l.stem}${l.branch}:${l.element}`,
		);
		const jiji = getHexagramNaJia("li", "kan").map((l) => `${l.stem}${l.branch}`);

		expect(tai).toEqual([
			"1:甲子:water",
			"2:甲寅:wood",
			"3:甲辰:earth",
			"4:癸丑:earth",
			"5:癸亥:water",
			"6:癸酉:metal",
		]);
		expect(jiji).toEqual(["己卯", "己丑", "己亥", "戊申", "戊戌", "戊子"]);
		expect(Object.keys(NAJIA_CONFIG)).toHaveLength(8);
		expect(Object.keys(BRANCH_ELEMENT)).toHaveLength(12);
	});

	it("Given out-of-range positions When calling getNaJia Then throws missing branch errors", () => {
		expect(() => getNaJia("qian", 4, true)).toThrow("Missing inner branch at position 4");
		expect(() => getNaJia("qian", 3, false)).toThrow("Missing outer branch at position 3");
	});
});

describe("Feature: Six relatives (六亲) and FuShen resolution", () => {
	it("Given all 8 palaces and 5 elements When deriving six relatives Then generating, controlling, and same rules hold", () => {
		const elements: Element[] = ["wood", "fire", "earth", "metal", "water"];
		for (const selfEl of elements) {
			expect(getSixRelation(selfEl, selfEl)).toBe("sibling");
			expect(getSixRelation(selfEl, ELEMENT_GENERATED_BY[selfEl])).toBe("parent");
			expect(getSixRelation(selfEl, ELEMENT_GENERATE[selfEl])).toBe("offspring");
			expect(getSixRelation(selfEl, ELEMENT_CONTROL[selfEl])).toBe("wealth");
			expect(getSixRelation(selfEl, ELEMENT_CONTROLLED_BY[selfEl])).toBe("officer");
			expect(lookupRelation(selfEl, ELEMENT_CONTROL[selfEl])).toBe("wealth");
		}
		for (const palace of Object.keys(PALACE_TO_ELEMENT) as PalaceId[]) {
			expect(PALACE_TO_ELEMENT[palace]).toBe(PALACE_ELEMENT[palace]);
			expect(getRelationByPalace(palace, PALACE_TO_ELEMENT[palace])).toBe("sibling");
		}
	});

	it("Given a changing hexagram in a palace When building plate Then changedLines derive six relatives from the original palace element", () => {
		const plate = buildLiuyaoPlate(
			divineByHexagram({ hexagramId: 1, movingPositions: [1] }),
			new Date(2025, 0, 15, 10, 30, 0),
			HOST_ZONE,
		);
		const changedFirst = plate.changedLines?.[0];

		expect(plate.changedHexagram?.name).toBe("姤");
		expect(changedFirst).toMatchObject({
			stem: "辛",
			branch: "丑",
			element: "earth",
			relation: "parent",
		});
		expect(getRelationLabel("parent")).toBe("父母");
		expect(getRelationMeanings("wealth")).toContain("钱财");
	});

	it("Given hexagrams with missing or complete six relations When computing fuShen Then attaches missing relations", () => {
		const date = new Date(2025, 0, 15, 10, 30, 0);
		const qian = buildLiuyaoPlate(divineByHexagram({ hexagramId: 1 }), date, HOST_ZONE);
		const guan = buildLiuyaoPlate(divineByHexagram({ hexagramId: 20 }), date, HOST_ZONE);

		expect(hasAllRelations(qian.lines)).toBe(true);
		expect(getMissingRelations(qian.lines)).toEqual([]);
		expect(calculateFuShen(qian.lines, "qian", "metal")).toBe(qian.lines);
		expect(hasAllRelations(guan.lines)).toBe(false);
		expect(getMissingRelations(guan.lines)).toEqual(["sibling", "offspring"]);
		expect(guan.lines[0]?.fuShen).toMatchObject({
			stem: "甲",
			branch: "子",
			relation: "offspring",
		});
		expect(guan.lines[4]?.fuShen).toMatchObject({ stem: "壬", branch: "申", relation: "sibling" });
	});
});

describe("Feature: Six spirits (六神) across all 10 day stems", () => {
	it("Given all 10 heavenly stems When resolving starting and six-line spirits Then follows 甲乙青龙..壬癸玄武 order", () => {
		for (const [stem, expectedStart] of EXPECTED_SPIRIT_STARTS) {
			const startIdx = SIX_SPIRIT_ORDER.indexOf(expectedStart);
			const expectedOrder = Array.from(
				{ length: 6 },
				(_, i) => SIX_SPIRIT_ORDER[(startIdx + i) % 6],
			);

			expect(getStartingSpirit(stem)).toBe(expectedStart);
			expect(getSixSpiritsForDay(stem)).toEqual(expectedOrder);
			expect(lookupSpirits(stem)).toEqual(expectedOrder);
			expect(getSpiritForYao(stem, 6)).toBe(expectedOrder[5]);
		}
	});

	it("Given spirit metadata helpers and invalid inputs When querying or mutating lookup copies Then metadata matches and errors throw", () => {
		const copy = lookupSpirits("甲");
		copy[0] = "xuanwu";

		expect(lookupSpirits("甲")[0]).toBe("qinglong");
		expect(getSpiritName("qinglong")).toBe("青龙");
		expect(getSpiritShortName("tengshe")).toBe("蛇");
		expect(getSpiritNature("qinglong")).toBe("auspicious");
		expect(getSpiritNature("baihu")).toBe("inauspicious");
		expect(isAuspiciousSpirit("qinglong")).toBe(true);
		expect(isAuspiciousSpirit("zhuque")).toBe(false);
		expect(getSpiritMeanings("zhuque")).toContain("文书");
		expect(getSpiritInfo("xuanwu").name).toBe("玄武");
		expect(() => getStartingSpirit("无")).toThrow("Invalid day stem: 无");
		expect(() => lookupSpirits("无")).toThrow("Invalid day stem: 无");
		expect(() => getSpiritForYao("甲", 0)).toThrow("Invalid yao position: 0. Must be 1-6.");
		expect(() => getSpiritForYao("甲", 7)).toThrow("Invalid yao position: 7. Must be 1-6.");
	});

	it("Given dates with distinct day stems When building plates Then lines and changedLines carry matching six spirits", () => {
		for (const [date, stem, firstSpirit] of EXPECTED_DAY_SPIRIT_CASES) {
			const plate = buildLiuyaoPlate(
				divineByHexagram({ hexagramId: 1, movingPositions: [1] }),
				date,
				HOST_ZONE,
			);
			expect(plate.dayGanZhi.startsWith(stem)).toBe(true);
			expect(plate.lines[0]?.spirit).toBe(firstSpirit);
			expect(plate.changedLines?.map((l) => l.spirit)).toEqual(plate.lines.map((l) => l.spirit));
		}
	});
});

describe("Feature: World/Response (世应) positions and GuaShen", () => {
	it("Given all 8 palaces and 64 hexagrams When checking world/response positions Then orders 1-8 match rules and |shi - ying| = 3", () => {
		expect(PALACE_HEXAGRAMS).toHaveLength(64);
		for (const palace of Object.keys(PALACE_TO_ELEMENT) as PalaceId[]) {
			expect(getHexagramsByPalace(palace).map((e) => e.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
		}
		for (const hex of PALACE_HEXAGRAMS) {
			const expected = WORLD_RESPONSE_POSITIONS[hex.order - 1];
			expect(getWorldResponse(hex.number)).toEqual({
				shiYao: expected?.shiYao,
				yingYao: expected?.yingYao,
			});
			expect(Math.abs(hex.shiYao - hex.yingYao)).toBe(3);
			expect(getPalaceInfo(hex.number)).toBe(hex);
		}
		expect(getWorldResponse(0)).toBeUndefined();
	});

	it("Given all 8 palace orders in Qian palace When building plates Then shiYao and yingYao flags mark lines and changedLines", () => {
		const date = new Date(2025, 0, 15, 10, 30, 0);
		for (const entry of getHexagramsByPalace("qian")) {
			const plate = buildLiuyaoPlate(
				divineByHexagram({ hexagramId: entry.number, movingPositions: [1] }),
				date,
				HOST_ZONE,
			);
			expect(plate.lines.find((l) => l.isShiYao)?.position).toBe(entry.shiYao);
			expect(plate.lines.find((l) => l.isYingYao)?.position).toBe(entry.yingYao);
			expect(plate.changedLines?.find((l) => l.isShiYao)?.position).toBe(entry.shiYao);
		}
	});

	it("Given yin and yang shi lines across positions 1-6 When calculating guaShen Then maps to expected branches", () => {
		const yinBranches = ["午", "未", "申", "酉", "戌", "亥"];
		const yangBranches = ["子", "丑", "寅", "卯", "辰", "巳"];
		for (let pos = 1; pos <= 6; pos += 1) {
			expect(calculateGuaShen([makeBareLine(pos, "yin", true)])).toEqual({
				branch: yinBranches[pos - 1],
				position: pos,
				yinYang: "yin",
			});
			expect(calculateGuaShen([makeBareLine(pos, "yang", true)])).toEqual({
				branch: yangBranches[pos - 1],
				position: pos,
				yinYang: "yang",
			});
		}
		expect(calculateGuaShen([makeBareLine(1, "yang", false)])).toBeUndefined();
	});
});

describe("Feature: Void branches (六甲旬空)", () => {
	it("Given empty, short, unknown, or mismatched-parity dayGanZhi inputs When calculating kongWang Then returns undefined", () => {
		expect(calculateKongWang("")).toBeUndefined();
		expect(calculateKongWang("甲")).toBeUndefined();
		expect(calculateKongWang("X子")).toBeUndefined();
		expect(calculateKongWang("甲丑")).toBeUndefined();
		expect(getKongWangByGanZhi("甲丑")).toBeUndefined();
	});

	it("Given all 60 sexagenary pillars across all 6 xun When calculating kongWang Then returns exact 60-jiazi void branches", () => {
		expect(KONG_WANG_RULES).toHaveLength(6);
		let pillarCount = 0;
		for (const rule of KONG_WANG_RULES) {
			expect(rule.pillars).toHaveLength(10);
			for (const ganZhi of rule.pillars) {
				pillarCount += 1;
				expect(calculateKongWang(ganZhi)).toEqual({
					stem: ganZhi.charAt(0),
					branch: ganZhi.charAt(1),
					voidBranches: rule.voidBranches,
				});
				expect(getKongWangByGanZhi(ganZhi)?.voidBranches).toEqual(rule.voidBranches);
			}
		}
		expect(pillarCount).toBe(60);

		for (const [ganZhi, voidBranches] of EXPECTED_KONG_WANG_SAMPLE_PILLARS) {
			expect(calculateKongWang(ganZhi)?.voidBranches).toEqual(voidBranches);
		}
	});
});
