// Bundles @iching/liuyao (with @iching/core and what it imports) into one ESM file for NSH apps and any other
// embedder that loads a single script, such as a bare QuickJS VM: the package's root entry at the top level and
// its `./data` entry as `data`, with the declarations next to it. The output is a build product (git-ignored):
// the package sources stay the only authority.
//
// Time zones: fixed offsets ("+08:00") need nothing from the host. An IANA name is read through
// `Intl.DateTimeFormat`; QuickJS has no `Intl` of its own, so in a bare VM only fixed offsets work, and in NSH
// a zone works when the app's nsh.json lists it under `timeZones`. Anything else is refused with a RangeError.
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const pkg = join(root, "packages/liuyao");

export const NSH_ENGINE_FILE = "iching-liuyao.js";

export interface NshBuildOptions {
	/** Output directory; emptied first. */
	out: string;
	/** Emit `.d.ts` files with the package's own build config (the release build does; parity tests skip it). */
	declarations: boolean;
}

/** Builds the bundle into `out` and returns the path of the bundled file. */
export async function buildNshEngine({ out, declarations }: NshBuildOptions): Promise<string> {
	rmSync(out, { recursive: true, force: true });
	mkdirSync(out, { recursive: true });
	const entry = join(out, "entry.ts");
	await Bun.write(
		entry,
		[
			`export * from ${JSON.stringify(join(pkg, "src/index.ts"))};`,
			`export * as data from ${JSON.stringify(join(pkg, "src/data/index.ts"))};`,
			"",
		].join("\n"),
	);

	const built = await Bun.build({
		entrypoints: [entry],
		outdir: out,
		naming: NSH_ENGINE_FILE,
		format: "esm",
		target: "browser",
	});
	rmSync(entry);
	if (!built.success) {
		for (const log of built.logs) console.error(log);
		throw new Error("bundling @iching/liuyao failed");
	}

	if (declarations) {
		// Declarations come from the package's own build config, so the NSH bundle and the npm build agree.
		const tsc = Bun.spawnSync(
			[
				"bunx",
				"tsc",
				"-p",
				join(pkg, "tsconfig.build.json"),
				"--emitDeclarationOnly",
				"--outDir",
				join(out, "types"),
			],
			{ cwd: root, stdout: "inherit", stderr: "inherit" },
		);
		if (tsc.exitCode !== 0) throw new Error("emitting @iching/liuyao declarations failed");
		await Bun.write(
			join(out, "iching-liuyao.d.ts"),
			['export * from "./types/index";', 'export * as data from "./types/data/index";', ""].join(
				"\n",
			),
		);
	}
	return join(out, NSH_ENGINE_FILE);
}

if (import.meta.main) {
	const file = await buildNshEngine({ out: join(pkg, "nsh"), declarations: true });
	console.info(`nsh engine: ${file}`);
}
