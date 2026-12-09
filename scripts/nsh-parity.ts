// What the NSH parity test runs on both sides: the same casting inputs, the full divination and plate of each,
// and the package's data tables, written as one JSON string. Bun and a bare QuickJS VM must return it byte for
// byte. This file imports nothing, so it can be bundled into the QuickJS VM on its own.
import type * as Liuyao from "../packages/liuyao/src/index.ts";
import type * as LiuyaoData from "../packages/liuyao/src/data/index.ts";
import type { GoldenInput } from "../packages/liuyao/src/__tests__/fixtures/synthetic/public-golden.ts";

/** The bundle's surface: the root entry plus `data`. */
export type NshEngine = typeof Liuyao & { data: typeof LiuyaoData };

function divine(lib: NshEngine, input: GoldenInput) {
	switch (input.method) {
		case "coins":
			return lib.divineByCoins({ throws: input.throws });
		case "numbers":
			return lib.divineByNumbers({ numbers: input.numbers });
		case "time":
			return lib.divineByTime({ datetime: input.datetime, timeZone: input.timeZone });
		case "manual":
			return lib.divineByManualYao({ manualYao: input.manualYao });
		case "hexagram":
			return lib.divineByHexagram({
				hexagramId: input.hexagramId,
				movingPositions: input.movingPositions,
			});
	}
}

/** Every input cast and arranged in full, then the data tables, as one JSON string. */
export function parityOutput(lib: NshEngine, inputs: readonly GoldenInput[]): string {
	const plates = inputs.map((input) => {
		const divination = divine(lib, input);
		const plate = lib.buildLiuyaoPlate(divination, new Date(input.datetime), input.timeZone);
		return { input, divination, plate };
	});
	// A module namespace lists its exports in code-point order; a test runner's stand-in object may not.
	const data = Object.fromEntries(
		Object.keys(lib.data)
			.sort()
			.map((name) => [name, lib.data[name as keyof typeof lib.data]]),
	);
	return JSON.stringify({ plates, data });
}
