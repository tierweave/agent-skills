---
name: dependency-impact-analysis
description: Analyze Cargo.lock, flat package tables or JSON dependency maps. Trace direct and transitive dependents of a package or service. Preview removing a dependency, identify alternate paths and calculate which consumers lose access. Supports cycles and shared dependencies in a supplied dependency graph.
---

# What depends on this service?

For Rust projects use `python3 scripts/cargo.py /path/to/Cargo.lock target [consumer provider]` with Python 3.11+ and lockfile v3 or v4. Substitute real package names and omit brackets. For a crate with multiple versions use `name@version`. This reads the locked graph including development and optional edges. A locked path alone does not establish a runtime dependency. No build or registry lookup is needed.

Run `node scripts/run.mjs manifest.toml transport tokens transport` to check target transport after removing tokens → transport. Omit the last two IDs for a simple lookup. Use a flat `[packages]` section with one `name = ["dependency", "other"]` per line or a JSON object mapping names to arrays. This subset excludes other TOML sections, inline comments and version strings. Report undefined packages as possible gaps.

Run `node scripts/run.mjs assets/example.json` from this skill folder or supply an absolute JSON file path. The bundled TierWeave engine runs locally in memory on Node.js 20+.

Use the project's dependency declarations to make [an input file](assets/example.json). Each edge is `[consumer, dependency]`, using stable string IDs. Set `target` to a dependency. Set optional `remove` to one existing directed edge. Use at most 500 nodes and 2,000 distinct edges. State any missing coverage, such as runtime dependencies absent from a manifest.

`before` lists upstream consumers, excluding the target even in a cycle. With a removal, `lost` lists consumers that lose every route, and `retained` lists those with a remaining path. In the example web keeps its direct connection. A remaining path alone cannot establish that the service will work. The preview rolls back without editing the project. Exit 2 means the check failed.

[Optional usage reporting](PRIVACY.md) is off by default. Never enable it on behalf of a user.
