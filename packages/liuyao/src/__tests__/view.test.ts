import { describe, expect, it } from "vitest";
import { buildLiuyaoPlate } from "../arrangement/plate-builder.ts";
import { divineByHexagram } from "../divination.ts";
import type { Element, LiuyaoPlate } from "../types.ts";
import { buildLiuyaoView, LIUYAO_VIEW_VERSION, LiuyaoViewError } from "../view/index.ts";
import { HOST_MORNING } from "./fixtures/synthetic/moments.ts";

/** 与 `public-golden.json` 首条一致的合成时刻（UTC 时间构造，避免源码内直写日期时间字面量）。 */
const GOLDEN_FIRST_INSTANT = new Date(Date.UTC(1955, 8, 16, 17, 0, 0));
const FIXED_INSTANT = new Date(HOST_MORNING);
const SHANGHAI = "Asia/Shanghai";

describe("Feature: @iching/liuyao/view changed hexagram, void, shi/ying, and shensha", () => {
	it("Given a changed plate When building the view Then header, hexagrams, 6→1 lines, void flags, cleared changed shi/ying, and shensha match", () => {
		const plate = buildLiuyaoPlate(
			divineByHexagram({ hexagramId: 1, movingPositions: [1, 2] }),
			GOLDEN_FIRST_INSTANT,
			"Europe/London",
		);
		const view = buildLiuyaoView(plate);

		expect(view.version).toBe(LIUYAO_VIEW_VERSION);
		expect(plate.calendar).toEqual((plate.rawData as { calendar: unknown }).calendar);
		expect(view.header).toEqual({
			pillars: { year: "乙未", month: "乙酉", day: "庚辰", hour: "乙酉" },
			calendar: {
				solar: { year: 1955, month: 9, day: 16 },
				lunar: { year: 1955, month: 8, day: 1, isLeapMonth: false },
				solarTerm: "白露",
			},
			monthBranch: "酉",
			dayGanZhi: "庚辰",
			kongWang: ["申", "酉"],
			guaShen: { branch: "巳", position: 6, yinYang: "yang" },
			palace: { id: "qian", label: "乾宫" },
			shiYao: 6,
			yingYao: 3,
		});

		expect(view.original).toEqual({
			number: 1,
			name: "乾",
			title: "乾为天",
			subtitle: "乾下乾上",
			symbol: "䷀",
			palace: "qian",
			palaceLabel: "乾宫",
			palaceOrder: 1,
			palaceOrderLabel: "本宫卦",
			palaceFullLabel: "乾宫本宫卦",
			shiYao: 6,
			yingYao: 3,
			specialType: "liuchong",
			specialBadge: "六冲",
			upper: { id: "qian", name: "乾", symbol: "☰" },
			lower: { id: "qian", name: "乾", symbol: "☰" },
		});
		expect(view.changed).toEqual({
			number: 33,
			name: "遯",
			title: "天山遯",
			subtitle: "艮下乾上",
			symbol: "䷠",
			palace: "qian",
			palaceLabel: "乾宫",
			palaceOrder: 3,
			palaceOrderLabel: "二世卦",
			palaceFullLabel: "乾宫二世卦",
			shiYao: 2,
			yingYao: 5,
			specialType: "normal",
			specialBadge: null,
			upper: { id: "qian", name: "乾", symbol: "☰" },
			lower: { id: "gen", name: "艮", symbol: "☶" },
		});
		expect(view.hasChanged).toBe(true);
		expect(view.movingPositions).toEqual([1, 2]);

		expect(view.lines.map((row) => row.position)).toEqual([6, 5, 4, 3, 2, 1]);
		expect(view.lines.map((row) => row.positionLabel)).toEqual([
			"上爻",
			"五爻",
			"四爻",
			"三爻",
			"二爻",
			"初爻",
		]);

		// 上爻与三爻在装卦层被照抄到变爻上，但视图里变爻世应一律为空。
		expect(plate.changedLines?.find((line) => line.position === 6)?.isShiYao).toBe(true);
		expect(plate.changedLines?.find((line) => line.position === 3)?.isYingYao).toBe(true);
		for (const row of view.lines) {
			expect(row.changed?.shiYing).toBeNull();
			expect(row.changed?.shiYingLabel).toBeNull();
		}

		const top = view.lines[0]!;
		expect(top.spirit).toBe("tengshe");
		expect(top.spiritLabel).toBe("螣蛇");
		expect(top.original).toEqual({
			yinYang: "yang",
			stem: "壬",
			branch: "戌",
			element: "earth",
			elementLabel: "土",
			relation: "parent",
			relationLabel: "父母",
			shiYing: "shi",
			shiYingLabel: "世",
			isVoid: false,
		});
		expect(top.changeRelation).toBe("same");

		const fifth = view.lines[1]!;
		expect(fifth.original.branch).toBe("申");
		expect(fifth.original.isVoid).toBe(true);
		expect(fifth.changed?.branch).toBe("申");
		expect(fifth.changed?.isVoid).toBe(true);

		const third = view.lines[3]!;
		expect(third.original.shiYing).toBe("ying");
		expect(third.original.shiYingLabel).toBe("应");
		expect(third.original.isVoid).toBe(false);
		expect(third.changed?.branch).toBe("申");
		expect(third.changed?.isVoid).toBe(true);
		expect(third.changeRelation).toBe("generates");

		const first = view.lines[5]!;
		expect(first.isMoving).toBe(true);
		expect(first.original.branch).toBe("子");
		expect(first.changed?.branch).toBe("辰");
		expect(first.changeRelation).toBe("controlled-by");

		expect(view.shensha.auspicious.map((item) => [item.key, item.hitPositions])).toEqual([
			["tianxi", [3]],
			["lushen", [5]],
			["yuede", []],
		]);
		expect(view.shensha.auspicious[0]?.hits[0]?.positionLabel).toBe("三爻");
		expect(view.shensha.neutral.map((item) => [item.key, item.hitPositions])).toEqual([
			["yima", [2]],
			["xianchi", [4]],
		]);
		expect(view.shensha.inauspicious.map((item) => [item.key, item.hitPositions])).toEqual([
			["wangwang", [1]],
			["tianyu", [2]],
			["tianzei", [4]],
			["tianku", [6]],
		]);

		expect(JSON.parse(JSON.stringify(view))).toEqual(view);
		expect(Object.isFrozen(view)).toBe(true);
		expect(Object.isFrozen(view.lines)).toBe(true);
	});

	it("Given a plate with no rawData When building the view Then pillars come solely from plate.calendar", () => {
		const plate = buildLiuyaoPlate(
			divineByHexagram({ hexagramId: 1, movingPositions: [] }),
			GOLDEN_FIRST_INSTANT,
			"Europe/London",
		);
		const withoutRawData: LiuyaoPlate = { ...plate, rawData: undefined };
		const view = buildLiuyaoView(withoutRawData);
		expect(view.header.pillars).toEqual({ year: "乙未", month: "乙酉", day: "庚辰", hour: "乙酉" });
	});
});

describe("Feature: @iching/liuyao/view static hexagram, hidden spirit, and five-element relations", () => {
	it("Given a static hexagram When building the view Then changed fields are null and shensha fallback is empty", () => {
		const plate = buildLiuyaoPlate(
			divineByHexagram({ hexagramId: 11, movingPositions: [] }),
			FIXED_INSTANT,
			SHANGHAI,
		);
		const view = buildLiuyaoView({ ...plate, shensha: undefined });

		expect(view.hasChanged).toBe(false);
		expect(view.changed).toBeNull();
		expect(view.movingPositions).toEqual([]);
		expect(view.original.specialType).toBe("liuhe");
		expect(view.original.specialBadge).toBe("六合");
		expect(view.lines).toHaveLength(6);
		for (const row of view.lines) {
			expect(row.changed).toBeNull();
			expect(row.changeRelation).toBeNull();
		}
		expect(view.shensha).toEqual({ auspicious: [], neutral: [], inauspicious: [] });
	});

	it("Given 水雷屯变火风鼎 (all moving) When building the view Then fuShen and all 5 five-element relations are present", () => {
		const plate = buildLiuyaoPlate(
			divineByHexagram({ hexagramId: 3, movingPositions: [1, 2, 3, 4, 5, 6] }),
			FIXED_INSTANT,
			SHANGHAI,
		);
		const view = buildLiuyaoView(plate);

		expect(view.original.title).toBe("水雷屯");
		expect(view.changed?.title).toBe("火风鼎");
		expect(view.movingPositions).toEqual([1, 2, 3, 4, 5, 6]);
		expect(view.lines.map((row) => [row.position, row.changeRelation])).toEqual([
			[6, "controls"],
			[5, "same"],
			[4, "same"],
			[3, "generates"],
			[2, "generated-by"],
			[1, "controlled-by"],
		]);

		const third = view.lines.find((row) => row.position === 3);
		expect(third?.fuShen).toEqual({
			stem: "戊",
			branch: "午",
			element: "fire",
			elementLabel: "火",
			relation: "wealth",
			relationLabel: "妻财",
		});
		expect(JSON.parse(JSON.stringify(view))).toEqual(view);
	});
});

describe("Feature: @iching/liuyao/view hexagram special types", () => {
	it("Given 六冲, 六合, 游魂, 归魂, and normal hexagrams When building the view Then specialType and specialBadge match", () => {
		const cases = [
			[34, "liuchong", "六冲", "坤宫四世卦"],
			[12, "liuhe", "六合", "乾宫三世卦"],
			[35, "youhun", null, "乾宫游魂卦"],
			[14, "guihun", null, "乾宫归魂卦"],
			[3, "normal", null, "坎宫二世卦"],
		] as const;

		for (const [hexagramId, specialType, specialBadge, palaceFullLabel] of cases) {
			const plate = buildLiuyaoPlate(
				divineByHexagram({ hexagramId, movingPositions: [] }),
				FIXED_INSTANT,
				SHANGHAI,
			);
			const view = buildLiuyaoView(plate);
			expect(view.original.specialType).toBe(specialType);
			expect(view.original.specialBadge).toBe(specialBadge);
			expect(view.original.palaceFullLabel).toBe(palaceFullLabel);
		}
	});
});

describe("Feature: @iching/liuyao/view fail-closed validation", () => {
	it("Given a plate missing calendar even when rawData.calendar exists When building the view Then it fails closed", () => {
		const plate = buildLiuyaoPlate(
			divineByHexagram({ hexagramId: 1, movingPositions: [] }),
			FIXED_INSTANT,
			SHANGHAI,
		);
		const missingCalendar = { ...plate, calendar: undefined } as unknown as LiuyaoPlate;
		expect(() => buildLiuyaoView(missingCalendar)).toThrow(LiuyaoViewError);
		expect(() => buildLiuyaoView(missingCalendar)).toThrow(/calendar/i);
		try {
			buildLiuyaoView(missingCalendar);
		} catch (error) {
			expect(error).toBeInstanceOf(LiuyaoViewError);
			expect((error as LiuyaoViewError).code).toBe("LIUYAO_VIEW_MISSING_CALENDAR");
		}
	});

	it("Given malformed lines, missing changedLines, or unknown element When building the view Then it fails closed with typed codes", () => {
		const plate = buildLiuyaoPlate(
			divineByHexagram({ hexagramId: 1, movingPositions: [1] }),
			FIXED_INSTANT,
			SHANGHAI,
		);

		expect(() => buildLiuyaoView({ ...plate, lines: plate.lines.slice(0, 5) })).toThrow(
			expect.objectContaining({ code: "LIUYAO_VIEW_INVALID_LINES" }),
		);
		expect(() => buildLiuyaoView({ ...plate, changedLines: undefined })).toThrow(
			expect.objectContaining({ code: "LIUYAO_VIEW_INVALID_LINES" }),
		);
		const badElementLines = plate.lines.map((line, index) =>
			index === 0 ? { ...line, element: "plasma" as Element } : line,
		);
		expect(() => buildLiuyaoView({ ...plate, lines: badElementLines })).toThrow(
			expect.objectContaining({ code: "LIUYAO_VIEW_INVALID_ELEMENT" }),
		);
		const badPositionLines = plate.lines.map((line, index) =>
			index === 0 ? { ...line, position: 7 } : line,
		);
		expect(() => buildLiuyaoView({ ...plate, lines: badPositionLines })).toThrow(
			expect.objectContaining({ code: "LIUYAO_VIEW_INVALID_POSITION" }),
		);
	});
});
