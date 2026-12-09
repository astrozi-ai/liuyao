import { describe, expect, it } from "vitest";
import { getHexagramPalaceLabel, getHexagramSpecialBadgeLabel } from "../data/palace-table.ts";

describe("getHexagramPalaceLabel", () => {
	it("returns the full palace-order label for palace sequence hexagrams", () => {
		expect(getHexagramPalaceLabel(58)).toBe("兑宫本宫卦");
		expect(getHexagramPalaceLabel(47)).toBe("兑宫一世卦");
		expect(getHexagramPalaceLabel(45)).toBe("兑宫二世卦");
		expect(getHexagramPalaceLabel(31)).toBe("兑宫三世卦");
	});

	it("returns the full palace-order label for youhun and guihun hexagrams", () => {
		expect(getHexagramPalaceLabel(62)).toBe("兑宫游魂卦");
		expect(getHexagramPalaceLabel(54)).toBe("兑宫归魂卦");
	});

	it("returns liuhe and liuchong as separate non-palace badges", () => {
		expect(getHexagramSpecialBadgeLabel(47)).toBe("六合");
		expect(getHexagramSpecialBadgeLabel(58)).toBe("六冲");
		expect(getHexagramSpecialBadgeLabel(31)).toBe("");
	});
});
