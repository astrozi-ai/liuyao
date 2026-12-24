/**
 * 测试用的起卦时刻，全是合成的：不是谁的生辰，也不是谁的起卦，只为测时区换算、晚子时换日和装卦取的。
 * 多数沿用 AstroZi 上游 liuyao-core 测试里的取值。
 */

/** 2025-01-15 15:30 UTC：北京 23:30（晚子时），纽约 10:30（冬令时）。 */
export const LATE_ZI_IN_BEIJING_UTC = "2025-01-15T15:30:00.000Z";
/** 同一瞬间写成北京钟面带偏移。 */
export const LATE_ZI_IN_BEIJING_OFFSET = "2025-01-15T23:30:00+08:00";
/** 同一瞬间写成 +08:00 偏移的另一个钟面（用来测偏移解析，不对应北京钟面）。 */
export const SAME_DAY_AT_PLUS_EIGHT = "2025-01-15T15:30:00+08:00";
/** 不带偏移的写法。 */
export const NO_OFFSET = "2025-01-15T15:30:00";
/** 分钟写成 60 的偏移，不算偏移。 */
export const IMPOSSIBLE_OFFSET = "2025-01-15T15:30:00+08:60";
/** 2025-01-15 17:30 UTC：北京次日 01:30。 */
export const AFTER_MIDNIGHT_IN_BEIJING_UTC = "2025-01-15T17:30:00.000Z";
/** 宿主时区的 2025-01-15 10:30，装卦测试的固定起卦时刻。 */
export const HOST_MORNING = "2025-01-15T10:30:00";
/** 2024 立春在北京 16:27（UTC 08:27）；UTC 10:00 已过立春，UTC 钟面却还在 16:27 之前。 */
export const AFTER_LICHUN_2024_UTC = "2024-02-04T10:00:00Z";
/**
 * 《梅花易數》卷一两个时间起卦例，各取一个农历年支、月、日、时都相同的现代时刻：
 * 觀梅占「辰年十二月十七日申時」得革、初爻动变咸；牡丹占「巳年三月十六日卯時」得姤、五爻动变鼎。
 */
export const MEIHUA_TIME_EXAMPLES = [
	{ name: "觀梅占", datetime: "2025-01-16T16:00:00+08:00", original: 49, moving: 1, changed: 31 },
	{ name: "牡丹占", datetime: "2025-04-13T06:00:00+08:00", original: 44, moving: 5, changed: 50 },
] as const;
/** 同一个申时的开头和末尾。 */
export const SAME_SHEN_HOUR = ["2025-01-16T15:00:00+08:00", "2025-01-16T16:59:00+08:00"] as const;
/** 2024 立春之后、正月初一（2 月 10 日）之前：干支年已是甲辰，农历还是癸卯年十二月。 */
export const AFTER_LICHUN_BEFORE_NEW_YEAR = "2024-02-05T12:00:00+08:00";
/** 2023 年闰二月二十。 */
export const LEAP_SECOND_MONTH = "2023-04-10T12:00:00+08:00";
