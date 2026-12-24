/**
 * 六爻数据模块索引
 * 导出纳甲表、世应表、六亲表、六神表与常用神煞；
 * 八卦、六十四卦结构表与经传已迁至 `@iching/core/yijing`，卦目录由 `@iching/core/yijing/view` 取代。
 */

// 导出纳甲表
export {
	BRANCH_ELEMENT,
	getFullNaJia,
	getHexagramNaJia,
	getNaJia,
	NAJIA_CONFIG,
} from "./najia-table.ts";
export type { HexagramSpecialType } from "./palace-table.ts";
// 导出八宫归属表/世应表/六冲六合
export {
	getHexagramLabel,
	getHexagramPalaceLabel,
	getHexagramSpecialBadgeLabel,
	getHexagramSpecialType,
	getHexagramsByPalace,
	getPalaceInfo,
	getPalaceName,
	getWorldResponse,
	isGuihun,
	isLiuchong,
	isLiuhe,
	isYouhun,
	// 六冲卦/六合卦
	LIUCHONG_HEXAGRAMS,
	LIUHE_HEXAGRAMS,
	PALACE_ELEMENT,
	PALACE_HEXAGRAMS,
	PALACE_NAMES,
	WORLD_RESPONSE_POSITIONS,
} from "./palace-table.ts";
export { calculateLiuyaoShensha } from "./shensha-lite.ts";
// 导出六亲表
export {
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
	RELATION_LOOKUP_TABLE,
	RELATION_MEANINGS,
	SIX_RELATION_LABELS,
} from "./six-relations.ts";
// 导出六神表
export {
	getSixSpiritsForDay,
	getSpiritForYao,
	getSpiritIndex,
	getSpiritInfo,
	getSpiritMeanings,
	getSpiritName,
	getSpiritNature,
	getSpiritShortName,
	getStartingSpirit,
	isAuspiciousSpirit,
	lookupSpirits,
	SIX_SPIRIT_EXPLANATIONS,
	SIX_SPIRIT_MEANINGS,
	SIX_SPIRIT_NAMES,
	SIX_SPIRIT_NATURE,
	SIX_SPIRIT_ORDER,
	SIX_SPIRIT_SHORT,
	SPIRIT_LOOKUP_TABLE,
	STEM_TO_STARTING_SPIRIT,
} from "./six-spirits.ts";
