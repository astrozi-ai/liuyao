import { fourPillarsOf, lunarDateOf, solarTermOf } from "@iching/core/calendar";
import type { GanZhi } from "@iching/core/calendar";
import { querentWallClock } from "./time-zone.ts";
import type { CalendarInfo } from "./types.ts";

/**
 * 按起卦人时区取历法信息。`timeZone` 必传：同一瞬间在手机和服务器上要得到同一个月建日辰。
 *
 * 历法全部经 `@iching/core/calendar`（#588）：
 * - 年干支、月建按交节时刻换（`fourPillarsOf`），节气名取所在的节气（`term-moment`）。节气时刻是北京时间，
 *   所以这两样用同一瞬间的北京钟面比，不用起卦人钟面（core 的约定，见 `solarTermOf`）。
 * - 日辰、时辰读起卦人钟面；23 点仍属当天（`late-zi-same-day`），农历日同。
 * - 闰月写所闰的月份并标 `isLeapMonth`（上游沿用 tyme4ts 的负数月份）。
 * 两条口径的出处待补，见 `./provenance.ts` 的 `month-by-term-moment`、`day-by-wall-clock`。
 */
/** tyme4ts 的节气时刻按北京时间（UTC+8）给。 */
const SOLAR_TERM_ZONE = "+08:00";

export const deriveCalendarInfo = (date: Date, timeZone: string): CalendarInfo => {
	const clock = querentWallClock(date, timeZone);
	const beijing = querentWallClock(date, SOLAR_TERM_ZONE);
	const pillars = fourPillarsOf(beijing, clock, "late-zi-same-day");
	const lunar = lunarDateOf(clock, "late-zi-same-day");

	return {
		lunar: { year: lunar.year, month: lunar.month, day: lunar.day, isLeapMonth: lunar.isLeapMonth },
		solar: { year: clock.year, month: clock.month, day: clock.day },
		solarTerm: { name: solarTermOf(beijing, "term-moment") },
		sexagenary: {
			year: nameOf(pillars.year),
			month: nameOf(pillars.month),
			day: nameOf(pillars.day),
			hour: nameOf(pillars.hour),
		},
	};
};

const nameOf = (ganZhi: GanZhi): string => `${ganZhi.stem}${ganZhi.branch}`;
