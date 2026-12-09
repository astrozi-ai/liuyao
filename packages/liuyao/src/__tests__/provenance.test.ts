import { describe, expect, it } from "vitest";
import * as data from "../data/index.ts";
import * as liuyao from "../index.ts";
import { LIUYAO_RULE_PROVENANCE } from "../provenance.ts";
import golden from "./fixtures/synthetic/public-golden.json";

const covered = new Set(LIUYAO_RULE_PROVENANCE.flatMap((rule) => rule.symbols));
const isTable = (name: string) => /^[A-Z][A-Z0-9_]+$/.test(name);

describe("Given the liuyao rule provenance list", () => {
	it("Then every exported table of the package and of ./data is listed under some rule", () => {
		const tables = [...Object.keys(liuyao), ...Object.keys(data)].filter(isTable);
		const unlisted = tables.filter(
			(name) => name !== "LIUYAO_RULE_PROVENANCE" && !covered.has(name),
		);
		expect(unlisted).toEqual([]);
	});

	it("Then every casting method and every arrangement step is listed under some rule", () => {
		const steps = [
			"divineByCoins",
			"divineByYarrow",
			"divineByNumbers",
			"divineByTime",
			"divineByManualYao",
			"divineByHexagram",
			"divine",
			"calculateFuShen",
			"calculateGuaShen",
			"calculateKongWang",
			"deriveCalendarInfo",
		];
		expect(steps.filter((name) => !(name in liuyao))).toEqual([]);
		expect(steps.filter((name) => !covered.has(name))).toEqual([]);
	});

	it("Then every shensha key the golden produces is listed under some rule", () => {
		const keys = new Set(
			golden.records.flatMap((record) => record.shensha.map((line) => line.split(" ")[0])),
		);
		expect([...keys].filter((key) => !covered.has(`shensha:${key}`))).toEqual([]);
	});

	it("Then rule ids are unique and every listed symbol other than shensha is exported", () => {
		expect(new Set(LIUYAO_RULE_PROVENANCE.map((rule) => rule.id)).size).toBe(
			LIUYAO_RULE_PROVENANCE.length,
		);
		const exported = new Set([...Object.keys(liuyao), ...Object.keys(data)]);
		const missing = [...covered].filter(
			(name) => !name.startsWith("shensha:") && !exported.has(name),
		);
		expect(missing).toEqual([]);
	});

	it("Then nothing is sourced yet: every rule is unresolved except the contested 天德", () => {
		const statuses = LIUYAO_RULE_PROVENANCE.filter((rule) => rule.status !== "unresolved").map(
			(rule) => `${rule.id}:${rule.status}`,
		);
		expect(statuses).toEqual(["shensha-tiande:contested"]);
	});
});
