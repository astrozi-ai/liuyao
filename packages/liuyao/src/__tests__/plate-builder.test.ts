/**
 * 排盘整合测试
 */

import { describe, expect, it } from "vitest";
import { buildLiuyaoPlate } from "../arrangement/plate-builder.ts";
import { calculateLiuyaoShensha } from "../data/shensha-lite.ts";
import { divineByCoins, divineByHexagram, divineByManualYao, divineByTime } from "../divination.ts";
import type { LiuyaoLine } from "../types.ts";
import { HOST_MORNING } from "./fixtures/synthetic/moments.ts";

/** 测试按宿主时区写本地钟面，起卦人时区就取宿主时区，钟面不变。 */
const HOST_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
/** 只看与日期无关的结果（卦象、世应、六亲）时用的固定起卦时刻。 */
const FIXED_DATE = new Date(HOST_MORNING);

function makeLine(position: number, branch: string): LiuyaoLine {
	return {
		position,
		yinYang: "yang",
		isMoving: false,
		stem: "甲",
		branch,
		element: "wood",
		relation: "parent",
		spirit: "qinglong",
		isShiYao: position === 3,
		isYingYao: position === 6,
	};
}

describe("buildLiuyaoPlate", () => {
	it("should build a complete plate from time divination", () => {
		// 使用固定时间进行测试
		const testDate = new Date(HOST_MORNING);
		const divination = divineByTime({
			datetime: testDate,
			timeZone: HOST_ZONE,
			question: "事业发展如何",
		});

		const plate = buildLiuyaoPlate(divination, testDate, HOST_ZONE);

		// 验证基本结构
		expect(plate).toBeDefined();
		expect(plate.method).toBe("time");
		expect(plate.originalHexagram).toBeDefined();
		expect(plate.lines).toHaveLength(6);
		expect(plate.palace).toBeDefined();
		expect(plate.shiYao).toBeGreaterThanOrEqual(1);
		expect(plate.shiYao).toBeLessThanOrEqual(6);
		expect(plate.yingYao).toBeGreaterThanOrEqual(1);
		expect(plate.yingYao).toBeLessThanOrEqual(6);
		expect(plate.dayGanZhi).toBeDefined();
		expect(plate.monthBranch).toBeDefined();
		expect(plate.question).toBe("事业发展如何");

		// 验证每一爻的结构
		for (const line of plate.lines) {
			expect(line.position).toBeGreaterThanOrEqual(1);
			expect(line.position).toBeLessThanOrEqual(6);
			expect(["yin", "yang"]).toContain(line.yinYang);
			expect(line.stem).toBeDefined();
			expect(line.branch).toBeDefined();
			expect(line.element).toBeDefined();
			expect(line.relation).toBeDefined();
			expect(line.spirit).toBeDefined();
		}

		// 验证世应标记
		const shiLine = plate.lines.find((l) => l.isShiYao);
		const yingLine = plate.lines.find((l) => l.isYingYao);
		expect(shiLine).toBeDefined();
		expect(yingLine).toBeDefined();
		expect(shiLine?.position).toBe(plate.shiYao);
		expect(yingLine?.position).toBe(plate.yingYao);
	});

	it("should build a plate with moving lines from coin divination", () => {
		// 模拟铜钱起卦：有动爻的情况
		// 9 = 老阳（动）, 6 = 老阴（动）
		const throws = [7, 8, 9, 7, 8, 7]; // 三爻动
		const divination = divineByCoins({ throws, question: "财运如何" });

		const plate = buildLiuyaoPlate(divination, FIXED_DATE, HOST_ZONE);

		expect(plate.method).toBe("coins");

		// 验证动爻
		const movingLines = plate.lines.filter((l) => l.isMoving);
		expect(movingLines.length).toBeGreaterThan(0);

		// 如果有动爻，应该有变卦
		if (movingLines.length > 0) {
			expect(plate.changedHexagram).toBeDefined();
			expect(plate.changedLines).toBeDefined();
			expect(plate.changedLines).toHaveLength(6);
		}
	});

	it("should calculate kong wang correctly", () => {
		const testDate = new Date(HOST_MORNING);
		const divination = divineByTime({ datetime: testDate, timeZone: HOST_ZONE });
		const plate = buildLiuyaoPlate(divination, testDate, HOST_ZONE);

		// 空亡应该是两个地支
		if (plate.kongWang) {
			expect(plate.kongWang.voidBranches).toHaveLength(2);
		}
	});

	it("Given fixed divination time When building plate Then shensha are attached with hit positions", () => {
		const testDate = new Date(HOST_MORNING);
		const divination = divineByHexagram({ hexagramId: 13, movingPositions: [5] });

		const plate = buildLiuyaoPlate(divination, testDate, HOST_ZONE);
		const names = [
			...plate.shensha!.auspicious.map((item) => item.name),
			...plate.shensha!.neutral.map((item) => item.name),
			...plate.shensha!.inauspicious.map((item) => item.name),
		];

		expect(names).toEqual(expect.arrayContaining(["天乙贵人", "天医", "桃花（咸池）", "往亡"]));
		expect(plate.shensha?.auspicious[0]?.hits[0]?.position).toBeGreaterThanOrEqual(1);
	});

	it("Given spring month targets When calculating common shensha Then month and season rules match expected branches", () => {
		const shensha = calculateLiuyaoShensha({
			dayStem: "甲",
			dayBranch: "申",
			monthBranch: "寅",
			lines: [makeLine(1, "戌"), makeLine(2, "卯"), makeLine(3, "寅"), makeLine(4, "申")],
		});
		const keys = [
			...shensha.auspicious.map((item) => item.key),
			...shensha.neutral.map((item) => item.key),
			...shensha.inauspicious.map((item) => item.key),
		];

		expect(keys).toEqual(
			expect.arrayContaining(["tianxi", "tianyi_medical", "wangwang", "baihu_sha"]),
		);
	});

	it("Given each month branch When its 天德 stands in the day pillar Then 天德 is listed with that stem or branch, and only then", () => {
		const byMonth = Object.entries({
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
		});
		const tiandeOf = (monthBranch: string, dayStem: string, dayBranch: string) =>
			calculateLiuyaoShensha({ monthBranch, dayStem, dayBranch }).auspicious.find(
				(item) => item.key === "tiande",
			)?.targets;

		for (const [month, target] of byMonth) {
			const isStem = "甲乙丙丁戊己庚辛壬癸".includes(target);
			expect(tiandeOf(month, isStem ? target : "戊", isStem ? "戌" : target), month).toEqual([
				target,
			]);
			expect(tiandeOf(month, "戊", "戌"), month).toBeUndefined();
		}
	});
});

describe("Six Relations calculation", () => {
	it("should assign correct six relations based on palace element", () => {
		const testDate = new Date(HOST_MORNING);
		const divination = divineByTime({ datetime: testDate, timeZone: HOST_ZONE });
		const plate = buildLiuyaoPlate(divination, testDate, HOST_ZONE);

		// 验证六亲都是有效值
		const validRelations = ["parent", "sibling", "offspring", "wealth", "officer"];
		for (const line of plate.lines) {
			expect(validRelations).toContain(line.relation);
		}
	});
});

describe("Six Spirits calculation", () => {
	it("should assign six spirits based on day stem", () => {
		const testDate = new Date(HOST_MORNING);
		const divination = divineByTime({ datetime: testDate, timeZone: HOST_ZONE });
		const plate = buildLiuyaoPlate(divination, testDate, HOST_ZONE);

		// 验证六神都是有效值
		const validSpirits = ["qinglong", "zhuque", "gouchen", "tengshe", "baihu", "xuanwu"];
		for (const line of plate.lines) {
			expect(validSpirits).toContain(line.spirit);
		}

		// 验证六神是连续循环的
		const spiritIndices = plate.lines.map((l) => validSpirits.indexOf(l.spirit));
		const firstIndex = spiritIndices[0];
		expect(firstIndex).toBeDefined();
		for (let i = 1; i < spiritIndices.length; i++) {
			const expected = (firstIndex! + i) % 6;
			expect(spiritIndices[i]).toBe(expected);
		}
	});
});

describe("Manual Yao divination", () => {
	it("should build hexagram from manual yao input", () => {
		// 手动输入乾卦（全阳）
		const manualYao = [
			{ value: 1 as const },
			{ value: 1 as const },
			{ value: 1 as const },
			{ value: 1 as const },
			{ value: 1 as const },
			{ value: 1 as const },
		];

		const divination = divineByManualYao({ manualYao, question: "测试乾卦" });

		expect(divination.method).toBe("manual");
		expect(divination.original.name).toBe("乾");
		expect(divination.lines).toHaveLength(6);
		expect(divination.lines.every((l) => l.value === "yang")).toBe(true);
	});

	it("should handle moving lines in manual input", () => {
		// 乾卦，三爻动
		const manualYao = [
			{ value: 1 as const },
			{ value: 1 as const },
			{ value: 1 as const, isMoving: true },
			{ value: 1 as const },
			{ value: 1 as const },
			{ value: 1 as const },
		];

		const divination = divineByManualYao({ manualYao, question: "乾卦三爻动" });

		expect(divination.movingLines).toHaveLength(1);
		expect(divination.movingLines[0]!.position).toBe(3);
		expect(divination.changed).toBeDefined();
	});

	it("should build plate from manual divination", () => {
		// 坤卦（全阴）
		const manualYao = [
			{ value: 0 as const },
			{ value: 0 as const },
			{ value: 0 as const },
			{ value: 0 as const },
			{ value: 0 as const },
			{ value: 0 as const },
		];

		const divination = divineByManualYao({ manualYao, question: "测试坤卦" });
		const plate = buildLiuyaoPlate(divination, FIXED_DATE, HOST_ZONE);

		expect(plate.originalHexagram.name).toBe("坤");
		expect(plate.palace).toBe("kun");
		expect(plate.lines).toHaveLength(6);
	});
});

describe("Hexagram divination", () => {
	it("should divine by hexagram number", () => {
		const divination = divineByHexagram({
			hexagramId: 1,
			question: "乾卦查询",
		});

		expect(divination.method).toBe("hexagram");
		expect(divination.original.name).toBe("乾");
		expect(divination.original.number).toBe(1);
	});

	it("should divine by hexagram name", () => {
		const divination = divineByHexagram({
			hexagramId: "坤",
			question: "坤卦查询",
		});

		expect(divination.method).toBe("hexagram");
		expect(divination.original.name).toBe("坤");
	});

	it("should divine by hexagram pinyin", () => {
		const divination = divineByHexagram({
			hexagramId: "qian",
			question: "乾卦拼音查询",
		});

		expect(divination.method).toBe("hexagram");
		expect(divination.original.name).toBe("乾");
	});

	it("should handle moving positions", () => {
		const divination = divineByHexagram({
			hexagramId: 1,
			movingPositions: [1, 3, 5],
			question: "乾卦动爻测试",
		});

		expect(divination.movingLines).toHaveLength(3);
		expect(divination.movingLines.map((l) => l.position).sort()).toEqual([1, 3, 5]);
		expect(divination.changed).toBeDefined();
	});

	it("should build plate from hexagram divination", () => {
		const divination = divineByHexagram({
			hexagramId: 11, // 泰卦
			movingPositions: [2],
			question: "泰卦测试",
		});

		const plate = buildLiuyaoPlate(divination, FIXED_DATE, HOST_ZONE);

		expect(plate.originalHexagram.number).toBe(11);
		expect(plate.changedHexagram).toBeDefined();
		expect(plate.lines).toHaveLength(6);
	});

	it("should throw error for invalid hexagram", () => {
		expect(() => divineByHexagram({ hexagramId: 999 })).toThrow("Hexagram not found");
		expect(() => divineByHexagram({ hexagramId: "不存在" })).toThrow("Hexagram not found");
	});

	it("should throw error for invalid moving position", () => {
		expect(() =>
			divineByHexagram({
				hexagramId: 1,
				movingPositions: [0],
			}),
		).toThrow("Invalid moving position");

		expect(() =>
			divineByHexagram({
				hexagramId: 1,
				movingPositions: [7],
			}),
		).toThrow("Invalid moving position");
	});
});
