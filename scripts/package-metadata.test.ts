// Guards the metadata every published package must carry, so a release
// cannot go out without its license, repository link or public access.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const root = join(import.meta.dirname, "..");
const packageDirs = readdirSync(join(root, "packages"), { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => entry.name);

describe.each(packageDirs)("packages/%s", (dir) => {
	const pkgPath = join(root, "packages", dir);
	const pkg = JSON.parse(readFileSync(join(pkgPath, "package.json"), "utf8"));

	test("is scoped under @iching", () => {
		expect(pkg.name).toMatch(/^@iching\//);
	});

	test("is Apache-2.0 and ships the repository's LICENSE and its README", () => {
		expect(pkg.license).toBe("Apache-2.0");
		expect(readFileSync(join(pkgPath, "LICENSE"))).toEqual(readFileSync(join(root, "LICENSE")));
		expect(existsSync(join(pkgPath, "README.md"))).toBe(true);
	});

	// Provenance comes from `npm publish --provenance` at release, not publishConfig: npm and bun refuse
	// publishConfig.provenance on a local publish (fortune-algo ADR-0005 §3).
	test("points at this repository and publishes publicly", () => {
		expect(pkg.repository.url).toBe("git+https://github.com/astrozi-ai/liuyao.git");
		expect(pkg.repository.directory).toBe(`packages/${dir}`);
		expect(pkg.publishConfig).toEqual({ access: "public" });
	});

	test("is an export with a source.json for this name and version", () => {
		const source = JSON.parse(readFileSync(join(pkgPath, "source.json"), "utf8"));
		expect(source.schemaVersion).toBe(1);
		expect([source.package, source.version]).toEqual([pkg.name, pkg.version]);
		expect(source.source.dirty).toBe(false);
		expect(source.tree.algorithm).toBe("sha256");
	});

	test("publishes built ESM and declarations for every subpath, never its source", () => {
		expect(pkg.private).toBeUndefined();
		expect(pkg.files).toEqual(["dist", "README.md", "LICENSE", "NOTICE"]);
		expect(pkg.scripts.build).toBe("tsc -p tsconfig.build.json");
		for (const entry of Object.values<{ types: string; import: string }>(pkg.exports)) {
			expect(entry.types).toMatch(/^\.\/dist\/.+\.d\.ts$/);
			expect(entry.import).toMatch(/^\.\/dist\/.+\.js$/);
		}
	});
});
