# VisualML lesson review

Combined review order from main at `206ca35` is foundation, tree investigation, random forest, XGBoost and KNN. Each branch includes its predecessors. Do not merge a dependent change until the base is approved and rechecked.

## Chrome captures

|Lesson|Desktop|Mobile|
|---|---|---|
|Prior tree|[1440](before-decisionTree1440.png)|[390](before-decisionTree390.png)|
|Decision Tree|[1440](after-decisionTree1440.png)|[390](after-decisionTree390.png)|
|Random Forest|[1440](after-randomForest1440.png)|[390](after-randomForest390.png)|
|XGBoost|[1440](after-xgboost1440.png)|[390](after-xgboost390.png)|
|KNN|[1440](after-knn1440.png)|[390](after-knn390.png)|

## Numerical checks

Synthetic normalized two-dimensional binary classification. Seeds 42, 91 and 123. Shuffle within each class, hold out floor(class size / 5), fit the remainder. No learned scaling. KNN uses K=3. Boosting uses a learning rate of 0.3. Forest disagreement counts rows receiving votes for both classes. Results describe these fixtures only. Reproduce with `npm test -- engine/__tests__/lesson-validation.test.ts --silent=false` on the combined branch.

|Method|Preset|Seed|Trees|Train n|Train accuracy|Held-out n|Held-out accuracy|Train loss|Held-out loss|Mixed votes held out|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|forest|overlap|42|1|400|88.50%|100|82.00%|—|—|0|
|forest|overlap|42|5|400|92.00%|100|85.00%|—|—|29|
|forest|overlap|42|25|400|90.50%|100|85.00%|—|—|50|
|knn|overlap|42|—|400|89.50%|100|87.00%|—|—|—|
|forest|overlap|91|1|400|86.50%|100|88.00%|—|—|0|
|forest|overlap|91|5|400|90.00%|100|89.00%|—|—|33|
|forest|overlap|91|25|400|92.00%|100|89.00%|—|—|59|
|knn|overlap|91|—|400|91.00%|100|92.00%|—|—|—|
|forest|overlap|123|1|400|89.25%|100|83.00%|—|—|0|
|forest|overlap|123|5|400|93.25%|100|86.00%|—|—|41|
|forest|overlap|123|25|400|93.75%|100|85.00%|—|—|69|
|knn|overlap|123|—|400|91.50%|100|84.00%|—|—|—|
|forest|circles|42|1|480|94.79%|120|93.33%|—|—|0|
|forest|circles|42|5|480|98.96%|120|98.33%|—|—|20|
|forest|circles|42|25|480|99.58%|120|98.33%|—|—|54|
|forest|circles|91|1|480|97.92%|120|99.17%|—|—|0|
|forest|circles|91|5|480|98.96%|120|99.17%|—|—|28|
|forest|circles|91|25|480|99.58%|120|99.17%|—|—|66|
|forest|circles|123|1|480|97.08%|120|95.83%|—|—|0|
|forest|circles|123|5|480|99.38%|120|97.50%|—|—|16|
|forest|circles|123|25|480|99.38%|120|98.33%|—|—|40|
|boost|nested|42|1|640|89.38%|160|85.62%|0.5084|0.5392|—|
|boost|nested|42|5|640|98.28%|160|91.25%|0.2551|0.3471|—|
|boost|nested|42|25|640|99.22%|160|93.75%|0.0654|0.2682|—|
|boost|nested|91|1|641|88.92%|159|82.39%|0.5109|0.5210|—|
|boost|nested|91|5|641|92.04%|159|88.68%|0.2621|0.2857|—|
|boost|nested|91|25|641|99.22%|159|97.48%|0.0703|0.0974|—|
|boost|nested|123|1|640|86.72%|160|91.25%|0.5161|0.4981|—|
|boost|nested|123|5|640|90.62%|160|90.62%|0.2694|0.2402|—|
|boost|nested|123|25|640|99.22%|160|100.00%|0.0773|0.0589|—|
|boost|moons|42|1|480|92.08%|120|95.00%|0.5062|0.4933|—|
|boost|moons|42|5|480|97.92%|120|97.50%|0.2155|0.2140|—|
|boost|moons|42|25|480|100.00%|120|98.33%|0.0164|0.0671|—|
|knn|moons|42|—|480|99.79%|120|99.17%|—|—|—|
|boost|moons|91|1|480|93.54%|120|90.83%|0.4951|0.4997|—|
|boost|moons|91|5|480|93.54%|120|90.83%|0.2238|0.2566|—|
|boost|moons|91|25|480|100.00%|120|98.33%|0.0163|0.0568|—|
|knn|moons|91|—|480|100.00%|120|100.00%|—|—|—|
|boost|moons|123|1|480|93.12%|120|89.17%|0.4999|0.5157|—|
|boost|moons|123|5|480|93.12%|120|89.17%|0.2244|0.2609|—|
|boost|moons|123|25|480|100.00%|120|99.17%|0.0168|0.0519|—|
|knn|moons|123|—|480|100.00%|120|100.00%|—|—|—|
