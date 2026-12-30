---
name: bill-of-materials-analysis
description: Work through a small multi-level bill of materials to identify shared parts, surviving assembly paths and quantities after removing a component. Prepare a TierWeave test fixture.
---

# Review a shared part

Represent each direct link once as parent assembly followed by child component. Keep units per parent in a parallel array of positive integer strings. Combine repeated rows only when the units and revision agree. State any assumed quantity. Reject cycles and ambiguous part IDs before counting.

Return an input fixture like this one, keeping calculations outside the JSON.

```json
{"edges":[["bike","wheel"],["wheel","spoke"],["bike","spoke"]],"units":["2","24","1"],"target":"spoke","remove":["wheel","spoke"]}
```

Start at the target with one unit. For each parent, multiply each child count by the link quantity and add across children. Reuse a shared subassembly's count but include it along every incoming route. Repeat without the proposed link. Confirm that adding the link back would restore the original counts.

List assemblies that lose all units and those that retain units. Show before and after counts and one explanation for a retained route. The example changes the bike from 49 spokes to one spare and each wheel from 24 to zero. Identify unfinished branches. These are manual predictions without an engine run.
