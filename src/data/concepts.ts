export interface ConceptContent {
    title: string;
    markdown: string;
}

// Export the concept data for use in components
export const conceptData: Record<string, ConceptContent> = {
    randomForest: {
        title: "Random Forest",
        markdown: `**One point, many paths**

Each tree learns from a sample drawn with replacement. At each split it considers a random feature first. Different trees can disagree near the overlap.

**Try it** Move the diamond between the clusters. Step to add a tree, then select a thumbnail to trace its vote.

Every tree gets one vote, even on another page. A tied leaf chooses A. Equal forest votes show a tie. The share of votes is not a calibrated probability.`
    },
    xgboost: {
        title: "XGBoost",
        markdown: `**Learn in rounds**

Start with equal odds. Each small tree adjusts a running score. An orange bar raises the chance of B and a blue bar lowers it.

**Try it** Step through the rounds and watch the circled errors. Select an earlier round to replay it. An adjustment can help one group while hurting another.

A smaller learning rate takes shorter steps. Changing it restarts training because each tree depends on the previous scores.`
    },
    knn: {
        title: "KNN",
        markdown: `**Who is closest?**

Move the diamond to ask which class fits that location. The K nearest samples each have one vote. Distance is measured along two normalized axes.

**Try it** Keep the point still and increase K. More distant neighbors can change the result. Moving only the diamond leaves the colored regions fixed.

Equal distances are resolved by sample order. Odd K prevents a tied vote.`
    },
    linearRegression: {
        title: "Linear Regression",
        markdown: `
**Description:** Linear Regression models the relationship between features $X$ and a continuous output $y$ by fitting a line that minimizes the total squared error.

**How it works:**
1. Initialize weight vector $\\mathbf{w}$ to zeros
2. Iteratively update $\\mathbf{w}$ using **Gradient Descent** to minimize **Mean Squared Error (MSE)**

**Mean Squared Error (MSE):**
$\\text{MSE} = \\frac{1}{m}\\|\\tilde{X}\\mathbf{w} - \\mathbf{y}\\|^2$

**Gradient:**
We optimize half-MSE, $J = \\frac{1}{2m}\\|\\tilde{X}\\mathbf{w} - \\mathbf{y}\\|^2$, so the gradient is:
$\\nabla_w J = \\frac{1}{m} \\tilde{X}^T (\\tilde{X}\\mathbf{w} - \\mathbf{y})$

The chart reports full MSE (twice $J$), evaluated after each weight update.

**Update Rule:**
$\\mathbf{w} \\leftarrow \\mathbf{w} - \\alpha \\cdot \\nabla_w J$

**Prediction:** $\\hat{y} = \\tilde{X} \\mathbf{w}$
`
    },
    logisticRegression: {
        title: "Logistic Regression",
        markdown: `
**Description:** A binary classification model that estimates probabilities. It uses a linear equation wrapped in a **Sigmoid function** to output values in $[0, 1]$.

**How it works:**
1. Initialize weights $\\mathbf{w}$ to zeros
2. Iteratively update $\\mathbf{w}$ using Gradient Descent on **Binary Cross-Entropy Loss**

**Sigmoid Function:**
$\\sigma(z) = \\frac{1}{1 + e^{-z}}$

**Binary Cross-Entropy Loss:**
$\\mathcal{L} = -\\frac{1}{m}\\sum\\left[y_i \\log(\\hat{y}_i) + (1 - y_i)\\log(1 - \\hat{y}_i)\\right]$

**Gradient:**
$\\nabla_w = \\frac{1}{m} \\tilde{X}^T (\\hat{y} - \\mathbf{y})$

**Prediction:** Class 1 if $\\sigma(\\tilde{X}\\mathbf{w}) \\geq 0.5$, else Class 0.
`
    },
    svm: {
        title: "Support Vector Machine (SVM)",
        markdown: `
**Description:** SVM finds the optimal hyperplane separating two classes with the **maximum margin**. It uses a soft-margin formulation ($C$) to allow some misclassifications.

**How it works:**
1. Convert labels to $\\{-1, +1\\}$
2. Identify margin-violating points
3. Update weights $\\mathbf{w}$ and bias $b$ using Gradient Descent

**Decision Function:**
$f(\\mathbf{x}) = \\mathbf{x} \\cdot \\mathbf{w} + b$

**Hinge Loss Objective:**
$\\min_{\\mathbf{w}, b} \\|\\mathbf{w}\\|^2 + C \\sum \\max(0,\\ 1 - y_i f(\\mathbf{x}_i))$

**Gradient Update (for violators $y_i f(\\mathbf{x}_i) < 1$):**
$\\nabla_w = 2\\mathbf{w} - C \\sum y_i \\mathbf{x}_i$
$\\nabla_b = -C \\sum y_i$

**Prediction:** Class 1 if $f(\\mathbf{x}) \\geq 0$, else Class 0.
`
    },
    decisionTree: {
        title: "Decision Tree",
        markdown: `
**Description:** A Decision Tree learns decision rules by recursively partitioning the feature space into rectangular regions based on information gain.

**How it works:**
1. At each node, evaluate every feature + threshold split.
2. Pick the split that maximizes **information gain**.
3. Recursively repeat for left and right children.
4. Stop when pure, max depth reached, or min samples met.

**Impurity Metrics:**
Used to measure node purity (lower is better):
- **Gini:** $\\text{Gini}(S) = 1 - \\sum p_k^2$
- **Entropy:** $\\text{Entropy}(S) = -\\sum p_k \\log_2(p_k)$

**Information Gain:**
The reduction in impurity achieved by a split:
$\\text{Gain} = I(S) - \\frac{|S_L|}{|S|}I(S_L) - \\frac{|S_R|}{|S|}I(S_R)$

**Overfitting & Depth:**
Deeper trees capture complex patterns but can overfit. Controlled via:
- **Max Depth:** Limits tree levels.
- **Min Samples Split:** Minimum samples required to split.

**Prediction:** 
Traverse from root to leaf based on split rules and return the leaf's class prediction.
`
    },


};

export default conceptData;
