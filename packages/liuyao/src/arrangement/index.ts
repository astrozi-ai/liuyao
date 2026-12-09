/**
 * 六爻排盘模块
 *
 * 提供完整的纳甲装卦功能，包括：
 * - 排盘整合 (plate-builder)
 * - 伏神计算 (fu-shen)
 * - 空亡计算 (kong-wang)
 */

export { calculateFuShen, getMissingRelations, hasAllRelations } from "./fu-shen.ts";
export { calculateGuaShen } from "./gua-shen.ts";
export { calculateKongWang } from "./kong-wang.ts";
export { arrangePlate, buildLiuyaoPlate } from "./plate-builder.ts";
