---
name: knowledge-graph-validation
description: Review proposed knowledge graph triples for reversed direction, unknown endpoints or type violations under multiple inheritance. Prepare a TierWeave import fixture and expected rejection reasons.
---

# Review a proposed graph import

Use the schema supplied by the user. Do not invent permission from the examples being checked. If the intended schema is missing, ask for the relevant endpoint types, parents and permitted triples.

Return an input fixture with parents declared first, then rules using type names, nodes mapping each ID to its type, and proposed edges using node IDs. Keep the assessment separate.

```json
{"types":{"Company":[],"Factory":["Company"],"Product":[]},"rules":[["Company","Makes","Product"]],"nodes":{"mill":"Factory","paper":"Product"},"edges":[["mill","Makes","paper"],["paper","Makes","mill"]]}
```

Flag unknown parents and inheritance cycles. For each endpoint include the node's type and all its ancestors. A row is covered if a rule matches the relation and both endpoint type sets in their stated order. Check missing nodes first. If only the reverse direction matches, flag it without altering the input.

Give zero-based row indices with reasons and the matching rule for each accepted row. In the example row zero inherits the Company rule and row one is reversed. Label predictions as manual. This edition performs no import or database execution.
