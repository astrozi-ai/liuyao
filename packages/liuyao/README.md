# @iching/liuyao

Liu Yao (六爻) casting and plate facts. No interpretation.

Casting: `divineByCoins` (six sums 6–9, or 18 single-coin values 2/3), `divineByYarrow` (six values 6–9), `divineByNumbers`, `divineByTime`, `divineByManualYao` and `divineByHexagram` (by number, name, pinyin or alias, with moving lines), or `divine(request)` for any of them.

`divineByTime` follows 《梅花易數》: the lunar year's branch number (子 1 … 亥 12), the lunar month and the day give the upper trigram, adding the hour's branch number gives the lower trigram, and the same total gives the moving line. Minutes are not used. A leap month counts as the month it repeats, and 23:00 still counts as 子 of the same day; the book does not settle those two points.

`buildLiuyaoPlate(divination, datetime, timeZone)` arranges the plate: 纳甲, 世应, 六亲 (by the palace element, the changed hexagram included), 六神 (by the day stem), 伏神, 卦身, 旬空, the changed hexagram and common 神煞. The year, month, day and hour pillars, the solar term and the lunar date come from `@iching/core/calendar`: the month changes at the solar-term moment, and the day and hour read the querent's wall clock, with 23:00 still on the same day.

The caller always gives the moment and the querent's time zone (an IANA name or a fixed offset such as `+08:00`); the package reads neither the current time nor the device's zone.

```ts
import { buildLiuyaoPlate, divineByCoins } from "@iching/liuyao";

// The caller passes the casting moment and the querent's zone, here the current time in Shanghai.
const divination = divineByCoins({ throws: [7, 8, 9, 6, 7, 8] });
const plate = buildLiuyaoPlate(divination, new Date(), "Asia/Shanghai");
```

The palace, 纳甲, 六亲 and 六神 tables are under `@iching/liuyao/data`. Eight trigrams, the 64-hexagram structural table and classical texts live in `@iching/core/yijing`; the sequence grid and detail views live in `@iching/core/yijing/view`.

Every rule and table is listed in `src/provenance.ts`. None is sourced yet: they are `unresolved` (or `contested`) and are not settled defaults. ESM only; types included.

By [AstroZi](https://astrozi.ai) · Apache-2.0
