# TierWeave Graph Review

Which consumers lose their last path to a shared dependency? Which assemblies still use a part after a change? Which proposed links violate a graph schema?

This instruction-only edition of the three TierWeave skills helps you work through a small example and prepare a test case for local evaluation. It uses the data you supply in the conversation. It includes no executable engine, tools or network connections. Results are reasoned predictions, not database test results.

Try one of these requests with synthetic data.

- Web depends on API and storage. API depends on storage. Which consumers lose storage if we cut the API link to storage?
- Each bicycle has two wheels, each wheel has 24 spokes, and there is one spare spoke on the frame. How many spokes remain if the wheels change to a solid design?
- A factory is a company. A company can make a product. Check both directions of the proposed link between a factory and a product.

Each skill produces a small, editable TierWeave JSON fixture and separate expected results. Keep confidential project details out of shared examples. This edition is for evaluation and testing only.
