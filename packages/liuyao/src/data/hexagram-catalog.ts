import type { HexagramCatalogItem, HexagramText } from "../types.ts";
import { HEXAGRAM_TEXTS } from "./hexagram-texts.ts";
import { HEXAGRAM_TEXTS_PART2 } from "./hexagram-texts-part2.ts";

function buildHexagramCatalogItem(hexagram: HexagramText): HexagramCatalogItem {
	return {
		number: hexagram.number,
		name: hexagram.name,
		symbol: hexagram.symbol,
		title: hexagram.title,
		subtitle: hexagram.subtitle,
		upperGua: hexagram.upperGua,
		lowerGua: hexagram.lowerGua,
	};
}

export const HEXAGRAM_CATALOG: HexagramCatalogItem[] = [...HEXAGRAM_TEXTS, ...HEXAGRAM_TEXTS_PART2]
	.map(buildHexagramCatalogItem)
	.sort((left, right) => left.number - right.number);

export function getHexagramCatalogItem(number: number): HexagramCatalogItem | undefined {
	return HEXAGRAM_CATALOG.find((item) => item.number === number);
}

export function getHexagramSymbol(number: number): string {
	return getHexagramCatalogItem(number)?.symbol ?? "";
}

export function getHexagramTitle(number: number, fallbackName: string): string {
	return getHexagramCatalogItem(number)?.title ?? fallbackName;
}
