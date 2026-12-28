# KindSplit

A browser-only, simulated giving tool for PetFinder.my – AI Fur Good. Open index.html with app.js, model.js, explore.js, explore.css and rescues.png alongside it. No server, keys, installation, network requests or external datasets are required. The three example pets have AI-generated photos. Custom cases use inline SVG. Browse profiles, preview itemized spending, then open My dashboard for simulated receipts. Funding is assigned in listed order. All prices and animals are fictional.

## Reproduce

Run KindSplit.ipynb from top to bottom in Python 3. It writes model.js in the notebook working directory. Replace the file beside index.html with that output to deploy the model. The app reads the exported empirical survival curves and implements the notebook's integer allocation recurrence in split(). Browser inputs support one to eight cases and RM 1–200 per gift. Gaps above RM 200 are outside the model domain. The test portfolios cover three cases, gaps of RM 8–50 and budgets of RM 10–50. Use caution outside that range.

## Check a build

1. Reset the demo. With RM 30 the allocation should be 3, 26, 1. Expand the comparison and check 1.93, 1.28, 1.21.
2. Choose Even split for 10, 10, 10. Return to Smart split.
3. Enter RM 200. Review should cap the gift at RM 78. Deselect every case to disable checkout.
4. Reset. Add Pepper with an RM 12 quiet campaign and choose RM 50. Expect 3, 26, 9, 12. Confirm once. Reload the tab with session storage enabled and check the receipt.
5. Reset before another demonstration.

## Deployment

Serve the repository root as a static site. Keep this demo separate from live fundraising. The balances are local and user-editable, and no actual settlement or authentication is implemented. Use only fictional inputs. The notebook includes simulation assumptions, paired benchmarks and a distribution shift test.

Created with OpenAI Codex assistance for [AI Fur Good](https://www.kaggle.com/competitions/petfinder-ai-fur-good).

