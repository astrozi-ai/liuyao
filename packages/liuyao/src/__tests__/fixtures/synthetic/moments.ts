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
