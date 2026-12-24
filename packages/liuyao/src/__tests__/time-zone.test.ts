import { describe, expect, it } from "vitest";
import { buildLiuyaoPlate } from "../arrangement/plate-builder.ts";
import { deriveCalendarInfo } from "../calendar.ts";
import { divine, divineByCoins, divineByTime } from "../divination.ts";
import { isValidQuerentTimeZone, isoOffsetOf, querentWallClock } from "../time-zone.ts";
import {
	AFTER_LICHUN_2024_UTC,
	AFTER_MIDNIGHT_IN_BEIJING_UTC,
	IMPOSSIBLE_OFFSET,
	LATE_ZI_IN_BEIJING_OFFSET,
	LATE_ZI_IN_BEIJING_UTC,
	NO_OFFSET,
	SAME_DAY_AT_PLUS_EIGHT,
} from "./fixtures/synthetic/moments.ts";

// 北京晚子时（日柱不换）、纽约冬令时上午的同一瞬间，见 fixtures/synthetic/moments.ts。
const INSTANT = new Date(LATE_ZI_IN_BEIJING_UTC);
const THROWS = [7, 8, 9, 6, 7, 8];

describe("Feature: 六爻按起卦人所在时区取时间", () => {
	it("Given one instant When reading the wall clock in different zones Then each zone gets its own local time", () => {
		expect(querentWallClock(INSTANT, "Asia/Shanghai")).toEqual({
			year: 2025,
			month: 1,
			day: 15,
			hour: 23,
			minute: 30,
			second: 0,
		});
		expect(querentWallClock(INSTANT, "America/New_York")).toMatchObject({ day: 15, hour: 10 });
		expect(querentWallClock(INSTANT, "UTC")).toMatchObject({ day: 15, hour: 15 });
	});

	it("Given a fixed offset When reading the wall clock Then it matches the IANA zone with that offset", () => {
		expect(querentWallClock(INSTANT, "+08:00")).toEqual(querentWallClock(INSTANT, "Asia/Shanghai"));
		expect(querentWallClock(INSTANT, "-0500")).toEqual(
			querentWallClock(INSTANT, "America/New_York"),
		);
		expect(querentWallClock(INSTANT, "Z")).toEqual(querentWallClock(INSTANT, "UTC"));
	});

	it("Given an unknown zone or an invalid date When reading the wall clock Then it throws", () => {
		expect(() => querentWallClock(INSTANT, "Mars/Olympus")).toThrow(RangeError);
		expect(() => querentWallClock(new Date(Number.NaN), "UTC")).toThrow("Invalid datetime");
	});

	it("Given ISO datetimes When reading their offset Then the suffix is returned or null", () => {
		expect(isoOffsetOf(LATE_ZI_IN_BEIJING_OFFSET)).toBe("+08:00");
		expect(isoOffsetOf(LATE_ZI_IN_BEIJING_UTC)).toBe("Z");
		expect(isoOffsetOf(NO_OFFSET)).toBeNull();
	});

	it.each(["+08:60", "+24:00", "-25:00", "+8", "+08:0"])(
		"Given a malformed UTC offset %s When reading the wall clock Then it throws an Invalid offset error",
		(offset) => {
			expect(() => querentWallClock(INSTANT, offset)).toThrow(/Invalid time zone offset/);
			expect(isValidQuerentTimeZone(offset)).toBe(false);
		},
	);

	it.each(["+08:00", "+0800", "-05:30", "Z", "Asia/Shanghai", "UTC"])(
		"Given a well-formed zone %s When validating Then it is accepted",
		(zone) => {
			expect(isValidQuerentTimeZone(zone)).toBe(true);
		},
	);

	it("Given an ISO string ending in an impossible offset When reading its offset Then it is not taken as an offset", () => {
		expect(isoOffsetOf(IMPOSSIBLE_OFFSET)).toBeNull();
		expect(isoOffsetOf(SAME_DAY_AT_PLUS_EIGHT)).toBe("+08:00");
	});

	it("Given a Beijing querent at late Zi hour When deriving the calendar Then the hour pillar is Zi and stays Zi whatever the host zone", () => {
		const beijing = deriveCalendarInfo(INSTANT, "Asia/Shanghai");
		const newYork = deriveCalendarInfo(INSTANT, "America/New_York");

		expect(beijing.sexagenary.hour).toBe("丙子");
		expect(newYork.sexagenary.hour).not.toBe(beijing.sexagenary.hour);
		expect(deriveCalendarInfo(INSTANT, "+08:00")).toEqual(beijing);
	});

	it("Given 01:30 in Beijing (17:30 UTC the day before) When deriving the day pillar Then a Beijing querent gets the next day even on a UTC server", () => {
		const afterMidnightInBeijing = new Date(AFTER_MIDNIGHT_IN_BEIJING_UTC);

		expect(deriveCalendarInfo(afterMidnightInBeijing, "Asia/Shanghai").sexagenary.day).toBe("乙酉");
		expect(deriveCalendarInfo(afterMidnightInBeijing, "UTC").sexagenary.day).toBe("甲申");
	});

	it("Given a plate built with the querent zone When comparing with the same offset Then month and day branches agree", () => {
		const divination = divineByCoins({ throws: THROWS });
		const byName = buildLiuyaoPlate(divination, INSTANT, "Asia/Shanghai");
		const byOffset = buildLiuyaoPlate(divination, INSTANT, "+08:00");

		expect(byName.dayGanZhi).toBe("甲申");
		expect(byName.monthBranch).toBe("丑");
		expect(byOffset.dayGanZhi).toBe(byName.dayGanZhi);
		expect(byOffset.monthBranch).toBe(byName.monthBranch);
	});

	it("Given time divination with a querent zone When run through divine() Then the seeds use the querent's local clock", () => {
		const direct = divineByTime({ datetime: INSTANT, timeZone: "Asia/Shanghai" });
		const routed = divine({ method: "time", datetime: INSTANT, timeZone: "Asia/Shanghai" });

		expect(direct.metadata).toMatchObject({
			seeds: { yearBranch: 5, lunarMonth: 12, lunarDay: 16, hourBranch: 1 },
		});
		expect(routed.original.number).toBe(direct.original.number);
	});
	it("Given one instant just after 立春 When a UTC querent and a Shanghai querent derive the calendar Then both get the new year and month, because terms are compared in Beijing time", () => {
		const instant = new Date(AFTER_LICHUN_2024_UTC);
		const utc = deriveCalendarInfo(instant, "UTC");
		const shanghai = deriveCalendarInfo(instant, "Asia/Shanghai");

		expect([utc.sexagenary.year, utc.sexagenary.month, utc.solarTerm.name]).toEqual([
			"甲辰",
			"丙寅",
			"立春",
		]);
		expect([shanghai.sexagenary.year, shanghai.sexagenary.month]).toEqual(["甲辰", "丙寅"]);
	});

	it("Given a datetime string without an offset When divining by time Then it is rejected instead of read in the host zone", () => {
		expect(() => divineByTime({ datetime: NO_OFFSET, timeZone: "Asia/Shanghai" })).toThrow(
			"datetime string must end in Z or a UTC offset such as +08:00.",
		);
		expect(
			divineByTime({ datetime: LATE_ZI_IN_BEIJING_OFFSET, timeZone: "Asia/Shanghai" }).metadata
				?.seeds,
		).toEqual({
			yearBranch: 5,
			lunarMonth: 12,
			lunarDay: 16,
			hourBranch: 1,
		});
	});
});
