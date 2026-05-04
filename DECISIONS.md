# Agent Run Panel Decisions

## 1) Agent thoughts (visibility)
- **What I decided**: I show both coordinator and per-task thoughts, but each thoughts section is collapsed by default with a count in the toggle.
- **Why**: I want analysts to focus first on outcomes and task progress while still making model reasoning discoverable when trust validation is needed.
- **What would cause me to reconsider**: If user research shows analysts actively use thoughts to catch reasoning mistakes, I would auto-expand thoughts on failed tasks.

## 2) Parallel task layout
- **What I decided**: I render consecutive tasks in the same non-null `parallel_group` inside a bracketed group with a shared left border and label badge, and on large screens I switch to a 3-column grid.
- **Why**: This makes concurrency visually obvious at a glance while preserving readability on smaller screens with stacked cards.
- **What would cause me to reconsider**: If analysts mostly use tablets or runs often have more than 4 parallel tasks, I would adjust away from a fixed 3-column layout.

## 3) Partial outputs (`is_final: false`)
- **What I decided**: I display only the newest output text at any moment, keep a small `streaming...` indicator for intermediates, and replace in place when final output arrives.
- **Why**: Analysts typically care about the current best answer rather than draft history, so this minimizes noise and matches familiar streaming patterns.
- **What would cause me to reconsider**: If analysts need to audit draft progression, I would add a collapsible output history view.

## 4) Cancelled / `sufficient_data` visual treatment
- **What I decided**: I present these tasks as **Sufficient data** with the `◎` icon, slate accents, and the coordinator message inline.
- **Why**: I want this state to read as neutral and resolved rather than as an error or celebratory success.
- **What would cause me to reconsider**: If users are confused about why work stopped, I would add explanatory hover text stating that the coordinator had enough data to proceed.

## 5) Task dependency display
- **What I decided**: I render dependencies as a compact inline text label (`↳ after ...`) and do not draw a graph.
- **Why**: This keeps the dashboard dense and readable while still exposing execution ordering context.
- **What would cause me to reconsider**: If analysts ask to audit why synthesis proceeded despite cancelled dependencies, I would add richer dependency explanations.
