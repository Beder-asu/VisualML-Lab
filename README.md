# VisualML Lab

An interactive, browser-based environment for exploring how machine-learning algorithms learn.

[![CI](https://github.com/Beder-asu/VisualML-Lab/actions/workflows/ci.yml/badge.svg)](https://github.com/Beder-asu/VisualML-Lab/actions/workflows/ci.yml)

[Open the live application](https://mllab-one.vercel.app) · [Explore the EDA cheat sheet](https://mllab-one.vercel.app/eda-cheatsheet)

![VisualML Lab home page](./output/playwright/home-desktop.png)

![Decision Tree lesson after one training step](./output/playwright/decision-tree-step.png)

<details>
<summary>Mobile Decision Tree view</summary>

![Decision Tree lesson at a 390px mobile viewport](./output/playwright/decision-tree-mobile.png)

</details>

## Why this project exists

Most introductory machine-learning material shows an equation, a finished chart, or a library call. That leaves the training process itself largely invisible.

VisualML Lab turns that process into something learners can control. Users can advance an algorithm one step at a time, change its parameters, inspect the resulting loss or decision boundary, and compare the visualization with Python and JavaScript implementations.

The project is both an educational product and an engineering experiment in keeping numerical code, interactive rendering, and explanatory content understandable as the number of lessons grows.

## What you can explore

| Lesson | What the visualization exposes | Adjustable inputs |
| --- | --- | --- |
| Linear Regression | The fitted line and loss on the preset synthetic linear dataset | Learning rate, iteration limit |
| Logistic Regression | A classification boundary, predictions, and convergence behavior on the preset two-feature Iris dataset | Learning rate, iteration limit |
| Support Vector Machine | The evolving linear decision boundary and hinge-loss training on preset synthetic blobs | Learning rate, regularization, iteration limit |
| Decision Tree | Build, compare a split and trace a prediction on Iris or Two Moons | Depth, criterion, minimum samples and threshold preview |
| Random Forest | Inspect votes and individual trees on Overlapping Blobs or Concentric Circles | Up to 50 trees, nine per page |
| XGBoost | Replay corrections on Nested Clusters or Two Moons | Learning rate and up to 30 rounds |
| KNN | Drag a query on Two Moons or Overlapping Blobs | Odd K from 1 through 9 |

Across the lessons, users can:

- play, pause, step, and reset training;
- tune parameters and see their effect immediately;
- inspect loss history, model state, and decision regions;
- use keyboard shortcuts for repeated experiments;
- read the concept explanation and switch between Python and JavaScript examples; and
- explore a searchable EDA reference covering 14 visualization types and when to avoid each one.

All datasets and computations run in the browser. The deployed application does not require an API or user account.

## Engineering approach

```mermaid
flowchart LR
    Route[Lesson route] --> Dispatcher[Lazy layout dispatcher]
    Dispatcher --> Gradient[Gradient-descent layout]
    Dispatcher --> Tree[Decision-tree layout]
    Gradient --> Controller[Training controller]
    Controller <--> Worker[Web Worker]
    Worker --> Engine[ML engine public API]
    Tree --> TreeController[Tree controller]
    TreeController --> TreeEngine[Decision-tree engine]
    Engine --> Views[Loss and boundary views]
    TreeEngine --> TreeViews[Tree and region views]
    Gradient --> Base[Shared lesson shell]
    Tree --> Base
```

The implementation separates four concerns:

1. **Numerical engine** — algorithm steps, datasets, validation, serialization, and decision-boundary calculations live outside React.
2. **Execution control** — iterative regression and SVM steps run through a Web Worker so repeated computation does not block the interface. Decision Tree currently uses a dedicated step-based controller on the main thread.
3. **Lesson layouts** — a lazy dispatcher selects either the shared gradient-descent layout or the tree-specific dual visualization.
4. **Presentation** — `BaseLayout` owns the common concept panel, controls, code panel, keyboard behavior, help, and error states.

This boundary is intentional: UI code consumes the integrated engine rather than importing experimental implementations from `port/`. The ensemble lessons use the integrated code in `engine/forest.ts` and `engine/boost.ts`. Files under `port/` remain experimental.

## Design decisions worth noting

- **Step-based execution:** every lesson supports deliberate inspection instead of only showing a final fitted model.
- **Worker isolation:** gradient-based training crosses a serializable worker boundary, keeping rendering responsive.
- **Different models, different views:** Decision Tree has its own layout because a hierarchy and rectangular regions cannot be explained well by reusing a loss-chart layout.
- **Deterministic embedded datasets:** lessons are repeatable and require no runtime data download.
- **Progressive loading:** lesson families and the EDA reference are split from the initial bundle.
- **Defensive deployment headers:** Vercel applies a Content Security Policy, frame denial, MIME sniffing protection, and a strict-origin referrer policy.

Additional rationale is recorded in [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md).

## Verification

Verified on 2026-10-18:

| Check | Result |
| --- | --- |
| Engine unit and property tests | 81 passing |
| React component, hook, integration, accessibility, and property tests | 408 passing |
| Browser smoke test | Passing in Chromium: open Decision Tree, change maximum depth, step once, and verify both visualizations update |
| Production TypeScript and Vite build | Passing |
| Continuous integration | Engine tests, UI tests, browser smoke tests, and production build on pushes to `main` and on pull requests |
| Live Decision Tree interaction | Verified: stepping changes the tree depth, node count, and decision regions |
| Responsive browser audit | Homepage and Decision Tree verified at 390px with no horizontal overflow |
| Production dependency audit | No critical, high, or moderate advisories; four low-severity KaTeX-chain advisories remain pending a tested major upgrade |

The UI test configuration isolates modules between files so component mocks cannot leak across suites. A previous wall-clock “performance” assertion was removed because it measured jsdom and supplied a one-node fixture while claiming to represent 255 nodes; it was not defensible evidence of browser performance.

## Current limits

The November 6 functional-review fixes and their retained regression checks are documented in [Functional review fixes](./docs/FUNCTIONAL_REVIEW_FIXES.md), including desktop/mobile before-and-after browser references. The updated local verification passed 85 engine tests, 431 UI tests, 8 production-browser tests, and the production build. `npm run test:e2e` now builds before testing the production preview.

- Seven lessons are available. The ensembles are bounded educational implementations for two normalized features and binary labels.
- Visualizations use small, embedded 2D datasets for clarity, not large-scale model training.
- The Decision Tree controller still computes on the main thread, unlike the worker-backed gradient lessons.
- The browser suite covers core training and usability regressions in Chromium, Firefox, and WebKit. Physical-device and screen-reader checks are separate.
- KaTeX requires a major-version upgrade to clear the remaining low-severity dependency advisories; that upgrade should be tested rather than forced.

## Technology

- React 19 and TypeScript
- Vite and Tailwind CSS
- D3 hierarchy utilities and SVG/canvas rendering
- Web Workers
- React Router
- React Markdown and KaTeX
- Vitest, React Testing Library, and fast-check

## Run locally

Prerequisites: a current Node.js release and npm.

```bash
git clone https://github.com/Beder-asu/VisualML-Lab.git
cd VisualML-Lab
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Validate changes

```bash
npm test
npm run test:ui
npx playwright install chromium firefox webkit
npm run test:e2e
```

The browser command builds the production app and runs it in Chromium, Firefox, and WebKit.
On Linux, use `npx playwright install --with-deps chromium firefox webkit` to install system dependencies too.
To use installed Chrome locally, set `PLAYWRIGHT_CHANNEL=chrome` and run `npm run test:e2e -- --project=chromium`.

See the [usability and geometry verification](./docs/USABILITY_REVIEW_FIXES.md) for viewport comparisons, zoom evidence, and regression coverage.

## Repository map

```text
engine/                    Integrated ML engine and worker
port/                      Experimental algorithm ports; not product features
src/components/            Shared controls and visualizations
src/hooks/                 Training, worker, keyboard, and tree controllers
src/pages/layouts/         Algorithm-family lesson layouts
src/data/                  Lesson and EDA reference content
docs/                      Layout extension and API guides
e2e/                       Playwright browser smoke tests
output/playwright/         Verified README screenshots
```

To add a lesson, start with [the layout extension guide](./docs/ADDING_NEW_LAYOUTS.md). The shared shell is documented in [the BaseLayout API reference](./docs/BASELAYOUT_API.md).
