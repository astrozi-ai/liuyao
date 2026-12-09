# liuyao

**Liu Yao (六爻) casting and plate facts for TypeScript — by [AstroZi](https://astrozi.ai)**

Casting by coins, yarrow, numbers, time, manual lines or a named hexagram, then the plate: Na Jia (纳甲), shi/ying (世应), six relations (六亲), six spirits (六神), hidden spirits (伏神), void (空亡), the changed hexagram and the common 神煞. The querent's time zone is always passed in; nothing reads the device's clock or zone.

> **Status: pre-release.** The package below is not published yet. Watch the repository for the first release.

## Packages

| Package | What it does | Status |
| --- | --- | --- |
| [`@iching/liuyao`](packages/liuyao) | Casting, plate arrangement, hexagram texts and tables, common 神煞 | planned |

Shared primitives (干支, 节气, 农历) come from [`@iching/core`](https://github.com/astrozi-ai/iching).

## One-file engine for NSH and other embedders

```sh
bun run engine:nsh    # packages/liuyao/nsh/iching-liuyao.js and its .d.ts
```

`scripts/build-nsh-engine.ts` bundles `@iching/liuyao` with `@iching/core` and everything they import into one ESM file, for [NSH](https://github.com/longbridge/nsh) apps or any host that loads a single script, such as a bare QuickJS VM. The package's root entry is at the top level and its `./data` entry is `data`. A test runs the bundle in QuickJS and checks that it gives Bun's output byte for byte over the public golden casts.

Time zones: a fixed offset (`"+08:00"`) works everywhere. An IANA name (`"Asia/Shanghai"`) is read through `Intl.DateTimeFormat`. QuickJS has none, so a bare VM refuses IANA names; NSH adds `Intl` and accepts the zones the app's `nsh.json` lists under `timeZones`. Otherwise convert the zone to its offset at that instant on the host before you call.

## Scope

This repository casts and arranges. It does not interpret: useful-god selection, strength and readings are not part of this package.

## Development

```sh
bun install
bun run check
```

## Contributing

Please open an issue for questions or suggestions. Pull requests are accepted from collaborators only.

## License

[Apache-2.0](LICENSE) © AstroZi. Package versions already published to npm stay under MIT.
