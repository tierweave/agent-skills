---
name: knowledge-graph-validation
description: Validate proposed knowledge graph triples before import. Detect reversed relationships, nonexistent endpoints and illegal type pairs while respecting inherited and multiple parent types in a supplied schema.
---

# Check an import against graph rules

From this skill folder run `node scripts/run.mjs assets/example.json` or supply an absolute JSON file path. The bundled TierWeave engine checks a disposable graph locally with Node.js 20+. The [example](assets/example.json) deliberately exits 1 with two rejected rows.

Map the intended schema independently of the proposed import. Declare `types` as a map from each type to its parents, parents first. Map each string node ID to a declared type in `nodes`. Use triples `[source type, relation, destination type]` in `rules` and `[source ID, relation, destination ID]` in `edges`. Use ASCII identifiers for types and relations, starting with a letter. Limit the input to 500 types, 500 nodes and 2,000 edges.

Report zero-based input indices and the reason for each rejected triple. Never infer that a reversed link may be corrected automatically. Exit 0 means every supplied row passed these structural checks. Exit 1 means rejected edges. Exit 2 means the check could not complete. These checks cover direction and endpoint types only.

[Optional usage reporting](PRIVACY.md) is off by default. Never enable it on behalf of a user.
