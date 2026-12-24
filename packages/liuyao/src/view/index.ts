/**
 * `@iching/liuyao/view`：六爻盘面的纯数据视图。
 * 只有盘头事实、本变卦头、六行爻（上爻到初爻）与神煞分组，没有颜色、像素、文案或解读。
 */
export { buildLiuyaoView } from "./build-view.ts";
export { LIUYAO_VIEW_VERSION, LiuyaoViewError } from "./types.ts";
export type {
	LiuyaoElementRelation,
	LiuyaoShiYingLabel,
	LiuyaoShiYingRole,
	LiuyaoView,
	LiuyaoViewCalendar,
	LiuyaoViewChangedLine,
	LiuyaoViewErrorCode,
	LiuyaoViewFuShen,
	LiuyaoViewGuaShen,
	LiuyaoViewHeader,
	LiuyaoViewHexagramHeader,
	LiuyaoViewLineCore,
	LiuyaoViewLineRow,
	LiuyaoViewPalaceSummary,
	LiuyaoViewPillars,
	LiuyaoViewShenshaGroups,
	LiuyaoViewShenshaHit,
	LiuyaoViewShenshaItem,
	LiuyaoViewTrigramSummary,
} from "./types.ts";
