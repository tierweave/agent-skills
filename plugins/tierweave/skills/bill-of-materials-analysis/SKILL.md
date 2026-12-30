---
name: bill-of-materials-analysis
description: Read a BOM CSV directly and calculate quantities before and after a change. Find every assembly or product containing a part in a multi-level bill of materials (BOM). Preview a component removal and identify products that still use the part through another route. Use for where-used questions about shared subassemblies.
---

# Which products still use this part?

For a CSV export run `node scripts/run.mjs stock.csv clip frame clip`. Arguments after the file are target, parent, child. Omit the last two for a simple where-used lookup. Use a header like `sku,subcomponent,units` or `assembly,component,quantity`. Quantity defaults to one if the column is absent. Use one record per line and positive integers. The wrapper multiplies quantities along each path and sums them as exact decimal strings after TierWeave verifies the hierarchy.

From this skill folder, run `node scripts/run.mjs assets/example.json` or substitute an absolute path to the project's JSON file. The bundled TierWeave engine runs in memory with Node.js 20+.

Use [the input example](assets/example.json) to map each direct link to `[assembly, component]`. Use unique string IDs. Set `target` to the part. Optional `remove` names one existing link to preview. A cycle invalidates the assembly structure. Use at most 500 nodes and 2,000 distinct links.

Report the assemblies in `before`, the ones that lose the part in `lost`, and the ones that keep it in `retained`. Results include intermediate assemblies. If the question concerns finished products only, filter to the project's finished-product IDs. In the example Cargo keeps the battery. The kit and City lose it. JSON links alone measure presence.

The preview rolls back. Exit 2 means the check failed. Keep the original data unchanged.

[Optional usage reporting](PRIVACY.md) is off by default. Never enable it on behalf of a user.
