<script>
    import { app } from "./state.svelte.js";
    import { courses } from "./data.js";
    import { courseCountAbove, rowsOf, semesterIndexAt } from "./plan.js";
    import { averageOf, sumOf } from "./stats.js";
    import { SEMESTERS_VIEW } from "./icon.js";
    import SectionContainer from "./section-container.svelte";

    const MISSING_STAT = "-";
    const BAND_COUNT = 2;
    const KEYBOARD_STEPS = { ArrowUp: -1, ArrowDown: 1 };
    const NOT_DRAGGING = null;
    const PRIMARY_BUTTON = 0;
    const EMPTY_SEMESTER_ROWS = 1;

    let listElement = $state();
    let draggedBoundary = $state(NOT_DRAGGING);
    let draggedCourse = $state(NOT_DRAGGING);
    let draggedSemester = $state(NOT_DRAGGING);

    let semesters = $derived(app.plan.semesters);
    let rows = $derived(rowsOf(app.plan));

    const rowKey = (row) => row.code ?? `empty-${row.semester}`;

    const isRowDragged = (row) =>
        (draggedCourse !== NOT_DRAGGING && draggedCourse === row.code) || row.semester === draggedSemester;

    function statsOf(codes) {
        const semesterCourses = codes.map((code) => courses[code]);
        const difficulty = averageOf(semesterCourses, "difficulty");
        return {
            difficulty: difficulty === null ? MISSING_STAT : difficulty.toFixed(1),
            workload: Math.round(sumOf(semesterCourses, "workload")),
        };
    }

    function rowPositionAt(clientY) {
        const { top } = listElement.getBoundingClientRect();
        const rowHeight = listElement.firstElementChild.getBoundingClientRect().height;
        return (clientY - top) / rowHeight;
    }

    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

    function startCourseDrag(event, code) {
        if (event.button !== PRIMARY_BUTTON) return;
        event.preventDefault();
        draggedCourse = code;
    }

    function dragCourse(event) {
        if (draggedCourse === NOT_DRAGGING) return;
        const targetRow = clamp(Math.floor(rowPositionAt(event.clientY)), 0, rows.length - 1);
        app.moveCourseToRow(draggedCourse, targetRow);
    }

    function startSemesterDrag(event, index) {
        const startedOnButton = event.target.closest("button");
        if (event.button !== PRIMARY_BUTTON || startedOnButton) return;
        event.preventDefault();
        draggedSemester = index;
    }

    function dragSemester(event) {
        if (draggedSemester === NOT_DRAGGING) return;
        const target = semesterIndexAt(app.plan, draggedSemester, rowPositionAt(event.clientY));
        if (target === draggedSemester) return;
        app.moveSemester(draggedSemester, target);
        draggedSemester = target;
    }

    function startBoundaryDrag(event, index) {
        event.currentTarget.setPointerCapture(event.pointerId);
        draggedBoundary = index;
    }

    function dragBoundary(event, index) {
        if (draggedBoundary !== index) return;
        const boundaryRow = clamp(Math.round(rowPositionAt(event.clientY)), 0, rows.length);
        app.moveSemesterBoundary(index, courseCountAbove(rows, boundaryRow));
    }

    function courseEndOf(index) {
        return semesters.slice(0, index + 1).reduce((total, codes) => total + codes.length, 0);
    }

    function nudgeBoundary(event, index) {
        const step = KEYBOARD_STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        app.moveSemesterBoundary(index, courseEndOf(index) + step);
    }

    function handlePointerMove(event) {
        dragCourse(event);
        dragSemester(event);
    }

    function handlePointerEnd() {
        if (draggedCourse !== NOT_DRAGGING) app.dropEmptySemesters();
        draggedCourse = NOT_DRAGGING;
        draggedSemester = NOT_DRAGGING;
    }
</script>

<svelte:window onpointermove={handlePointerMove} onpointerup={handlePointerEnd} onpointercancel={handlePointerEnd} />

<SectionContainer name={SEMESTERS_VIEW}>
    {#if semesters.length === 0}
        <p class="empty">Select courses in the table to build your plan.</p>
    {:else}
        <div class="plan">
            <p class="hint">Drag a course or a semester to move it, drag
        semesters to group courses, and use + to add in semesters.</p>

            <div class="layout">
                <ol class="courses" bind:this={listElement}>
                    {#each rows as row (rowKey(row))}
                        <li
                            class="row"
                            data-band={row.semester % BAND_COUNT}
                            data-empty={row.code === null}
                            data-dragging={isRowDragged(row)}
                        >
                            {#if row.code === null}
                                <span class="name placeholder">Empty semester</span>
                            {:else}
                                <span class="name" title={courses[row.code].name} onpointerdown={(event) => startCourseDrag(event, row.code)}>
                                    {courses[row.code].name}
                                </span>
                                <span class="actions">
                                    <button
                                        class="action"
                                        aria-label="Remove {courses[row.code].name} from the plan"
                                        onclick={() => app.toggleCourse(row.code)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"></path></svg>
                                    </button>
                                </span>
                            {/if}
                        </li>
                    {/each}
                </ol>

                <div class="semesters">
                    {#each semesters as codes, index (index)}
                        {@const stats = statsOf(codes)}
                        <div
                            class="semester"
                            data-band={index % BAND_COUNT}
                            data-dragging={draggedSemester === index}
                            style:--size={Math.max(codes.length, EMPTY_SEMESTER_ROWS)}
                            onpointerdown={(event) => startSemesterDrag(event, index)}
                        >
                            {#if codes.length > 0}
                                <span class="semester-stat">{stats.difficulty} difficulty</span>
                                <span class="semester-stat">{stats.workload} hrs/week</span>
                                <button
                                    class="handle"
                                    data-dragging={draggedBoundary === index}
                                    aria-label="Resize this group of courses"
                                    title="Drag to group courses, or use the up and down arrow keys"
                                    onpointerdown={(event) => startBoundaryDrag(event, index)}
                                    onpointermove={(event) => dragBoundary(event, index)}
                                    onpointerup={() => (draggedBoundary = NOT_DRAGGING)}
                                    onpointercancel={() => (draggedBoundary = NOT_DRAGGING)}
                                    onkeydown={(event) => nudgeBoundary(event, index)}
                                ></button>
                            {/if}
                            {#if index < semesters.length - 1}
                                <button
                                    class="take"
                                    aria-label="Add the next course to this semester"
                                    title="Add the next course to this semester"
                                    onclick={() => app.takeNextCourse(index)}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"></path></svg>
                                </button>
                            {/if}
                        </div>
                    {/each}
                </div>
            </div>
        </div>
    {/if}
</SectionContainer>

<style>
    .plan {
        --plan-row-height: 2.75rem;

        width: 100%;
        max-width: 40rem;
    }

    .empty,
    .hint {
        margin: 0 0 var(--spacing-sm);
        color: var(--text-muted);
        font-size: var(--text-sm);
        text-align: center;
    }

    .layout {
        display: flex;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        background: var(--card-surface);
        box-shadow: var(--shadow-raised);
    }

    .courses {
        flex: 1;
        min-width: 0;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .row {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        height: var(--plan-row-height);
        padding: 0 var(--spacing-sm);
        font-size: var(--text-sm);
    }

    .row[data-band="1"],
    .semester[data-band="1"] {
        background: var(--surface-sunken);
    }

    .row[data-dragging="true"] {
        background: var(--surface-hover);
        box-shadow: var(--shadow-raised);
    }

    .name {
        flex: 1;
        min-width: 0;
        cursor: grab;
        touch-action: none;
        user-select: none;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .actions {
        display: flex;
        flex-shrink: 0;
    }

    .action {
        display: flex;
        padding: var(--spacing-xs);
        border-radius: var(--spacing-xs);
        color: var(--text-muted);
    }

    .action:hover:not(:disabled) {
        background: var(--surface-hover);
        color: var(--text);
    }

    .action:disabled {
        opacity: 0.3;
        cursor: default;
    }

    .semesters {
        flex-shrink: 0;
        width: 9rem;
    }

    .semester {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: center;
        height: calc(var(--size) * var(--plan-row-height));
        padding: 0 var(--spacing-sm);
        border-left: 1px solid var(--border);
        font-size: var(--text-xs);
        cursor: grab;
        touch-action: none;
        user-select: none;
    }

    .semester[data-dragging="true"] {
        opacity: 0.6;
    }

    .semester-stat {
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
    }

    .handle {
        position: absolute;
        right: 1.75rem;
        bottom: calc(-1 * var(--spacing-sm));
        left: 0;
        z-index: var(--z-sticky);
        display: flex;
        align-items: center;
        justify-content: center;
        height: var(--spacing-md);
        cursor: ns-resize;
        touch-action: none;
    }

    .handle::before {
        content: "";
        width: 2rem;
        height: var(--spacing-xs);
        border-radius: var(--spacing-xs);
        background: var(--text-faint);
    }

    .take {
        position: absolute;
        right: var(--spacing-xs);
        bottom: calc(-1 * var(--spacing-sm));
        z-index: calc(var(--z-sticky) + 1);
        display: flex;
        align-items: center;
        justify-content: center;
        width: var(--spacing-md);
        height: var(--spacing-md);
        border: 1px solid var(--border-strong);
        border-radius: 50%;
        background: var(--card-surface);
        color: var(--text-muted);
    }

    .take:hover,
    .take:focus-visible {
        background: var(--surface-hover);
        color: var(--text);
    }

    .placeholder {
        color: var(--text-faint);
        cursor: default;
        touch-action: auto;
    }

    .handle:hover::before,
    .handle:focus-visible::before,
    .handle[data-dragging="true"]::before {
        background: var(--text);
    }
</style>
