// The NSH bundle in a bare QuickJS VM gives Bun's output byte for byte (fortune-algo #589).
//
// Inputs are the public golden's synthetic casts. QuickJS has no `Intl`, so each IANA zone is first turned
// into the fixed offset it has at that instant, here on the host, as an embedder without the zone would do;
// both sides then get the same inputs. The VM is QuickJS (quickjs-emscripten's release build), not NSH itself:
// NSH adds its own `Intl`, so the bare VM is the stricter host.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import variant from "@jitl/quickjs-wasmfile-release-sync";
import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten-core";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import * as source from "../packages/liuyao/src/index.ts";
import * as sourceData from "../packages/liuyao/src/data/index.ts";
import {
	type GoldenInput,
	publicGoldenInputs,
} from "../packages/liuyao/src/__tests__/fixtures/synthetic/public-golden.ts";
import { buildNshEngine } from "./build-nsh-engine.ts";
import { type NshEngine, parityOutput } from "./nsh-parity.ts";

const OFFSET = /^(?:Z|[+-]\d{2}:?\d{2})$/;

/** The fixed offset `timeZone` has at `instant`, read with the host's Intl. */
function offsetAt(instant: Date, timeZone: string): string {
	const clock = source.querentWallClock(instant, timeZone);
	const asUtc = Date.UTC(
		clock.year,
		clock.month - 1,
		clock.day,
		clock.hour,
		clock.minute,
		clock.second,
	);
	const minutes = Math.round((asUtc - instant.getTime()) / 60_000);
	const sign = minutes < 0 ? "-" : "+";
	const pad = (value: number) => String(Math.floor(value)).padStart(2, "0");
	return `${sign}${pad(Math.abs(minutes) / 60)}:${pad(Math.abs(minutes) % 60)}`;
}

const inputs: GoldenInput[] = publicGoldenInputs().map((input) =>
	OFFSET.test(input.timeZone)
		? input
		: { ...input, timeZone: offsetAt(new Date(input.datetime), input.timeZone) },
);

let out: string;
let bundle: string;

beforeAll(async () => {
	out = mkdtempSync(join(tmpdir(), "liuyao-nsh-"));
	bundle = await buildNshEngine({ out, declarations: false });
	// The harness goes into the VM as its own module, built like the engine and importing nothing.
	const harness = await Bun.build({
		entrypoints: [join(import.meta.dirname, "nsh-parity.ts")],
		outdir: out,
		naming: "nsh-parity.js",
		format: "esm",
		target: "browser",
	});
	if (!harness.success)
		throw new AggregateError(harness.logs, "bundling the parity harness failed");
}, 60_000);

afterAll(() => {
	rmSync(out, { recursive: true, force: true });
});

/**
 * Evaluates `expression` in a fresh QuickJS VM, with the bundle as `lib`, the harness's `parityOutput` and the
 * inputs as `inputs`, and returns the string it gives.
 */
async function inQuickJS(expression: string): Promise<string> {
	const modules: Record<string, string> = {
		"iching-liuyao.js": readFileSync(bundle, "utf8"),
		"nsh-parity.js": readFileSync(join(out, "nsh-parity.js"), "utf8"),
	};
	const QuickJS = await newQuickJSWASMModuleFromVariant(variant);
	const runtime = QuickJS.newRuntime();
	runtime.setModuleLoader((name) => {
		const code = modules[name.replace(/^\.\//, "")];
		if (code === undefined) throw new Error(`no module ${name}`);
		return code;
	});
	const vm = runtime.newContext();
	try {
		const inputsHandle = vm.newString(JSON.stringify(inputs));
		vm.setProp(vm.global, "__inputs", inputsHandle);
		inputsHandle.dispose();
		const driver = [
			'import * as lib from "iching-liuyao.js";',
			'import { parityOutput } from "nsh-parity.js";',
			"const inputs = JSON.parse(globalThis.__inputs);",
			`globalThis.__out = ${expression};`,
		].join("\n");
		const evaluated = vm.evalCode(driver, "driver.js", { type: "module" });
		if (evaluated.error) {
			const error: unknown = vm.dump(evaluated.error);
			evaluated.error.dispose();
			throw new Error(`QuickJS: ${JSON.stringify(error)}`);
		}
		evaluated.value.dispose();
		const result = vm.getProp(vm.global, "__out");
		const text = vm.typeof(result) === "string" ? vm.getString(result) : undefined;
		result.dispose();
		if (text === undefined) throw new Error("the QuickJS run left no output");
		return text;
	} finally {
		vm.dispose();
		runtime.dispose();
	}
}

describe("Given the NSH bundle", () => {
	test("When the inputs are read, Then every one has a fixed offset and all methods are there", () => {
		expect(inputs.every((input) => OFFSET.test(input.timeZone))).toBe(true);
		expect(new Set(inputs.map((input) => input.method))).toEqual(
			new Set(["hexagram", "coins", "numbers", "time", "manual"]),
		);
	});

	test("When Bun runs it, Then it gives the package source's output byte for byte", async () => {
		const bundled = (await import(bundle)) as NshEngine;
		const fromSource: NshEngine = { ...source, data: sourceData };
		expect(parityOutput(bundled, inputs)).toBe(parityOutput(fromSource, inputs));
	});

	test("When a bare QuickJS VM runs it, Then it gives Bun's output byte for byte", async () => {
		const bundled = (await import(bundle)) as NshEngine;
		const bun = parityOutput(bundled, inputs);
		const quickjs = await inQuickJS("parityOutput(lib, inputs)");
		const digest = (text: string) => new Bun.CryptoHasher("sha256").update(text).digest("hex");
		expect({ bytes: Buffer.byteLength(quickjs), sha256: digest(quickjs) }).toEqual({
			bytes: Buffer.byteLength(bun),
			sha256: digest(bun),
		});
		expect(quickjs).toBe(bun);
	}, 60_000);

	test("When a bare QuickJS VM checks time zones, Then fixed offsets pass and IANA names are refused", async () => {
		const checked = await inQuickJS(
			'JSON.stringify(["+08:00", "Asia/Shanghai"].map((zone) => lib.isValidQuerentTimeZone(zone)))',
		);
		expect(JSON.parse(checked)).toEqual([true, false]);
	});
});
