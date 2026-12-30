---
name: dependency-impact-analysis
description: Preview which packages or services would lose every route to a dependency. Build a small TierWeave dependency fixture and expected results from user-supplied links.
---

# Review a dependency change

Use the supplied graph. Treat each ordered pair as consumer followed by dependency. Confirm the direction if ambiguous. Keep the target distinct from the single link being removed. Use unique string IDs and list each pair once.

Return a TierWeave input object in a JSON block. Keep predictions outside it.

```json
{"edges":[["web","api"],["web","storage"],["api","storage"]],"target":"storage","remove":["api","storage"]}
```

Starting at the target, trace incoming links. Add a consumer only on its first visit. Exclude the target even when a cycle brings you back. Repeat on a copy without the proposed link. If the link is absent, flag that instead of claiming a change.

Show the original and remaining sets, the difference, and one surviving path for each retained consumer. In the example API loses its route and web keeps a direct route. A path in a manifest does not prove runtime behaviour. Flag missing edges and incomplete maps. Label the result a manual prediction. This edition does not run TierWeave.
