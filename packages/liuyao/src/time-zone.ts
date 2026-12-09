/**
 * 起卦人所在时区的「墙上时间」。
 *
 * 六爻起卦、取月建日辰都看起卦人当地的钟点，不看运行代码的机器在哪个时区。
 * 时区写法：IANA 名称（如 "Asia/Shanghai"），或固定偏移（"+08:00"、"-0530"、"Z"）。
 * 时区由调用方给；本包不读运行设备的时区（客户端自己取设备时区再传进来）。
 * 与 `@iching/core/time` 的出生时刻不同，这里取当地钟面原样（含夏令时），不扣成标准时间。
 */
import type { WallClockTime } from "@iching/core/time";

// 固定偏移：小时 00–23、分钟 00–59，"+08:00" 或紧凑写法 "+0800"。
const OFFSET_PATTERN = /^(?:Z|([+-])([01]\d|2[0-3]):?([0-5]\d))$/;
const OFFSET_LIKE = /^[+-]/;
const ISO_OFFSET_SUFFIX = /(Z|[+-](?:[01]\d|2[0-3]):?[0-5]\d)$/;

/** ISO 时间串末尾带的偏移（"Z" 或 "+08:00"）；没有偏移时返回 null。 */
export function isoOffsetOf(isoDatetime: string): string | null {
	return ISO_OFFSET_SUFFIX.exec(isoDatetime.trim())?.[1] ?? null;
}

/** 这个瞬间在起卦人时区里的年月日时分秒。时区写错会抛 RangeError。 */
export function querentWallClock(date: Date, timeZone: string): WallClockTime {
	if (Number.isNaN(date.getTime())) {
		throw new RangeError("Invalid datetime provided.");
	}
	const offset = OFFSET_PATTERN.exec(timeZone);
	if (offset) return wallClockAtOffset(date, offset);
	if (OFFSET_LIKE.test(timeZone)) {
		throw new RangeError(`Invalid time zone offset: ${timeZone}`);
	}
	return wallClockInZone(date, timeZone);
}

/** 起卦人时区是否可用：合法的固定偏移，或运行环境认识的 IANA 名称。 */
export function isValidQuerentTimeZone(timeZone: string): boolean {
	try {
		querentWallClock(new Date(0), timeZone);
		return true;
	} catch {
		return false;
	}
}

function wallClockAtOffset(date: Date, match: RegExpExecArray): WallClockTime {
	const [, sign, hours = "0", minutes = "0"] = match;
	const offsetMinutes = (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes));
	const shifted = new Date(date.getTime() + offsetMinutes * 60_000);
	return {
		year: shifted.getUTCFullYear(),
		month: shifted.getUTCMonth() + 1,
		day: shifted.getUTCDate(),
		hour: shifted.getUTCHours(),
		minute: shifted.getUTCMinutes(),
		second: shifted.getUTCSeconds(),
	};
}

function wallClockInZone(date: Date, timeZone: string): WallClockTime {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		second: "numeric",
	}).formatToParts(date);
	const read = (type: Intl.DateTimeFormatPartTypes) =>
		Number(parts.find((part) => part.type === type)?.value);
	return {
		year: read("year"),
		month: read("month"),
		day: read("day"),
		hour: read("hour") % 24,
		minute: read("minute"),
		second: read("second"),
	};
}
