# Meals and benefits | December 20, 2026

## Review scope

25 original AI-assisted recipes, including 15 additions. 16 have no-cook methods, 7 have microwave methods and 3 have stovetop methods. Banana oats has two methods. Some entries are variations on a shared base to reuse groceries. Budget ranking uses user quotes. No local market price, stock, nutrition or allergen guarantee.

All rows below received a desk review of ingredient form, preparation, equipment, shared storage advice and a substitution. The linked references support techniques or pairings. They do not validate FreshRoute quantities, timings, yields, prices or substitutions. The original directions and estimated times still need kitchen testing. Request dietitian and food safety review, including microwave timing, canned fish choices, allergens and cross-contact, and fluent Spanish review. No clinical sign-off or individual dietary recommendations.

| Recipe IDs | Source checked and application |
| --- | --- |
| chickpea-sandwich, lemon-chick-roll, two-bean-bread, corn-chick-bread | [UMD hosted cookbook, chickpea salad](https://extension.umd.edu/sites/extension.umd.edu/files/2021-04/MO-NUPA-TeenCookbook.pdf#page=55) supports fork mashing. Use drained ready-to-eat legumes. |
| bean-corn-salad, corn-bean-roll, corn-chick-salad, two-bean-salad | [UMD Beans 5 Ways](https://extension.umd.edu/resource/beans-5-ways) covers canned beans, salads and tortillas. Check wrap label for ready-to-eat use. |
| tuna-chickpea-bowl, corn-tuna-wrap, tuna-bean-bread, tuna-corn-salad | [UMD canned fish](https://extension.umd.edu/resource/canned-chicken-and-fish-5-ways) supports salads and sandwich fillings. Check fish exclusion and drain canned tuna. |
| banana-oats | [UMD banana oatmeal](https://extension.umd.edu/programs/family-consumer-sciences/snap-ed/eat-smart/recipes/banana-nut-oatmeal) supports rolled oats with mashed fruit. Follow the oat package and microwave one serving at a time. |
| yogurt-banana, peanut-yogurt | [UMD parfait](https://extension.umd.edu/programs/family-consumer-sciences/snap-ed/eat-smart/recipes/perfect-parfait) supports yogurt and fruit. Both require refrigeration. |
| peanut-banana-wrap, peanut-bread | [UMD peanut butter and banana topping](https://extension.umd.edu/programs/family-consumer-sciences/snap-ed/eat-smart/recipes/simple-sweet-potato-toast) supports the pairing. Check peanut and wheat exclusions. |
| bean-sweet-potato | [UMD microwaved sweet potatoes](https://extension.umd.edu/programs/family-consumer-sciences/snap-ed/eat-smart/recipes/maple-sweet-potatoes) supports piercing and checking for tenderness. Timing varies with size and wattage. |
| rice-bean-bowl, rice-corn, rice-chick, rice-duo, rice-tomato | [UMD rice and beans](https://extension.umd.edu/resource/beans-5-ways) supports cooked rice with beans. Require shelf-stable fully cooked rice and package directions for heating in a bowl. |
| tomato-chickpea-pasta, red-lentil-tomato-soup | [UMD pantry staples](https://www.extension.umd.edu/resource/plan-shop-and-eat-smart-stock-staple-foods) covers pasta, canned tomatoes and lentil soup. Follow package cooking times, cook lentils completely and never swap in dry beans. |

## Six education checks

[FoodSafety.gov](https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety) covers handwashing, produce rinsing, separation, microwave heating and cooling limits. [Cold storage chart](https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts) gives food-specific timelines. [USDA reheating](https://ask.fsis.usda.gov/article/What-methods-of-reheating-food-are-safe) supports heating leftovers to 165°F. [Federal food guidance](https://www.realfood.gov/) supports a variety of produce, protein and whole grains. The UMD pantry staples article above informs both shopping and produce tips. Substitutions are optional suggestions only. Recheck labels and revise the list manually if swapping.

## Maryland program checks

- [DHS application](https://dhs.maryland.gov/supplemental-nutrition-assistance-program/applying-for-the-food-supplement-program/) and [income standards](https://dhs.maryland.gov/documents/FIA/Manuals/Supplemental%20Nutrition%20Assistance%20Program%20%28SNAP%29/600%20Standards/600%20Standards%20for%20Income%20and%20Deductions%20SEPT%202026.pdf) support the SNAP application route and household screening. No fixed threshold in the app.
- [Maryland WIC appointments](https://health.maryland.gov/phpa/wic/pages/wic-contact-us.aspx) and [USDA certification guidance](https://wicworks.fns.usda.gov/sites/default/files/media/document/Certification%20and%20Eligibility%20Resource%20and%20Best%20Practices%20Guide%20-%20508%20FINAL.pdf) cover categories, residency, income and nutrition risk.
- [Maryland Market Money](https://www.marylandmarketmoney.org/howmmmworks) identifies benefit types and participating locations. Confirm local limits.
- The [2026 Senior FMNP announcement](https://mda.maryland.gov/news/press-releases/online-application-senior-farmers-market-nutrition-program-now-open) supports the age, income and spending season details. Refer people to their [local Area Agency on Aging](https://aging.maryland.gov/about/area-agencies-aging) for the next enrollment period. Recheck before the 2027 season. [Maryland Food Bank](https://mdfoodbank.org/find-food/) is an additional referral.

## Integration and verification

Use the meal branch planner, product navigation and My Week metadata, shared local-events and OutcomeFeedback, and data branch schedule validation. Keep both branches' regression tests. Preserve the optional v3 meal day and saved resource confirmedPickup dates when editing saved records. One date per item, rolling seven Maryland days, print/PDF includes the week. Legacy text export is unchanged. A user-confirmed day is self-reported. Fresh published times come from the directory and cannot confirm a reservation. Verify a real provider after the data merge. Never count local test responses as observed impact.

Run npm test, npx tsc -p tsconfig.meals.json, npm run build:pages, then node tests/meal-browser.mjs with playwright-core and Edge installed. The browser test uses a synthetic provider, checks both languages, phone and desktop widths, session events, saving, reload and print media. Run npm run typecheck with product configuration merged. The standalone baseline lacks Vite client types and local hosting configuration.
