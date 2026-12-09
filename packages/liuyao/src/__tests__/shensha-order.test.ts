import { BRANCHES, STEMS } from "@iching/core";
import { describe, expect, it } from "vitest";
import { calculateLiuyaoShensha, SHENSHA_NAME_ORDER } from "../data/shensha-lite.ts";

/** 不给爻时，每条规则只要有目标就列出；扫遍日干、日支、月支、年支，再扫年干配月干（天德），收齐所有神煞名。 */
function everyRuleName(): Set<string> {
	const names = new Set<string>();
	const collect = (input: Parameters<typeof calculateLiuyaoShensha>[0]) => {
		const result = calculateLiuyaoShensha(input);
		for (const item of [...result.auspicious, ...result.neutral, ...result.inauspicious])
			names.add(item.name);
	};
	for (const dayStem of STEMS)
		for (const dayBranch of BRANCHES)
			for (const monthBranch of BRANCHES)
				for (const yearBranch of BRANCHES) collect({ dayStem, dayBranch, monthBranch, yearBranch });
	for (const yearStem of STEMS)
		for (const monthStem of STEMS) collect({ dayStem: "甲", dayBranch: "子", yearStem, monthStem });
	return names;
}

describe("Given the fixed shensha name order (#589)", () => {
	it("When ICU sorts the names with zh-Hans-CN, Then it gives the table's order", () => {
		const collated = [...SHENSHA_NAME_ORDER].sort((left, right) =>
			left.localeCompare(right, "zh-Hans-CN"),
		);
		expect(collated).toEqual([...SHENSHA_NAME_ORDER]);
	});

	it("When every rule is listed, Then each name is in the table exactly once", () => {
		expect(new Set(SHENSHA_NAME_ORDER).size).toBe(SHENSHA_NAME_ORDER.length);
		expect([...everyRuleName()].sort()).toEqual([...SHENSHA_NAME_ORDER].sort());
	});

	it("When two items tie on position, Then the table orders them, not code points", () => {
		// 没给爻时各条的爻位都按 99 算，整组只靠名称次序排。
		const result = calculateLiuyaoShensha({
			dayStem: "甲",
			dayBranch: "子",
			monthBranch: "子",
			yearBranch: "子",
		});
		for (const group of [result.auspicious, result.neutral, result.inauspicious]) {
			const ranks = group.map((item) =>
				SHENSHA_NAME_ORDER.indexOf(item.name as (typeof SHENSHA_NAME_ORDER)[number]),
			);
			expect(ranks).toEqual([...ranks].sort((left, right) => left - right));
			expect(ranks.every((rank) => rank >= 0)).toBe(true);
		}
	});
});
