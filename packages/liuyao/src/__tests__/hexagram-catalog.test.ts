import { describe, expect, it } from "vitest";
import { ALL_HEXAGRAM_TEXTS, getHexagramCatalogItem, HEXAGRAM_CATALOG } from "../data/index.ts";

describe("Feature: Hexagram catalog export", () => {
	it("Given the catalog export When reading it Then all 64 hexagrams are present in order", () => {
		expect(HEXAGRAM_CATALOG).toHaveLength(64);
		expect(HEXAGRAM_CATALOG[0]?.number).toBe(1);
		expect(HEXAGRAM_CATALOG[63]?.number).toBe(64);
	});

	it("Given any catalog item When comparing against detail data Then the shared fields stay in sync", () => {
		for (const detail of ALL_HEXAGRAM_TEXTS) {
			const catalogItem = getHexagramCatalogItem(detail.number);
			expect(catalogItem).toEqual({
				number: detail.number,
				name: detail.name,
				symbol: detail.symbol,
				title: detail.title,
				subtitle: detail.subtitle,
				upperGua: detail.upperGua,
				lowerGua: detail.lowerGua,
			});
		}
	});
});
