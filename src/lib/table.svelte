<script>
    import { courses } from "./data.js";
    import { compareNullsLast } from "./stats.js";
    import {
        activeCourses,
        toggleCourse,
        activeRows,
        getFromStorage,
        setToStorage,
        activeReq,
        activeTrack,
        isSemestersView,
        clearCourses,
        STORAGE_KEYS,
    } from "./state.js";
    import { trackSlugs, SEMESTERS_VIEW } from "./icon.js";
    import { reviewUrl } from "./urls.js";
    import { exportPlan } from "./export.js";
    import { COLUMNS, REVIEWS_COLUMN_KEY, DEFAULT_SORT, isColumnKey } from "./columns.js";
    import SearchBox from "./search-box.svelte";
    import Tooltip from "./tooltip.svelte";

    const SEARCH_PLACEHOLDER = "Search by course, code, or alias";
    const NO_RESULTS_MESSAGE = "No results found";
    const MISSING_VALUE = "-";
    const DECIMAL_PLACES = 1;
    const DATA_COLUMNS = COLUMNS.filter((column) => column.key !== REVIEWS_COLUMN_KEY);

    const storedSort = getFromStorage(STORAGE_KEYS.tableSort, DEFAULT_SORT);
    const initialSort = isColumnKey(storedSort.column) ? storedSort : DEFAULT_SORT;

    let isTableShown = $state(true);
    let searchQuery = $state("");
    let sortColumn = $state(initialSort.column);
    let sortDirection = $state(initialSort.direction);

    let isConfirmingClear = $state(false);

    let activeSlug = $derived(
        trackSlugs[$activeReq.track]
            ?? trackSlugs[$isSemestersView ? SEMESTERS_VIEW : $activeTrack]
            ?? trackSlugs[SEMESTERS_VIEW],
    );

    function confirmClear() {
        clearCourses();
        isConfirmingClear = false;
    }

    function cancelClearOnEscape(event) {
        if (event.key === "Escape") isConfirmingClear = false;
    }

    const matchesQuery = (course, query) =>
        [course.name, course.id, ...(course.aliases ?? [])].some((text) =>
            text.toLowerCase().includes(query),
        );

    let visibleCourses = $derived.by(() => {
        const query = searchQuery.trim().toLowerCase();
        return Object.values(courses)
            .filter((course) => $activeRows.has(course.id))
            .filter((course) => !query || matchesQuery(course, query))
            .sort((a, b) =>
                compareNullsLast(a[sortColumn], b[sortColumn], sortDirection),
            );
    });

    function toggleSort(column) {
        if (sortColumn === column.key) {
            sortDirection = sortDirection === "asc" ? "desc" : "asc";
        } else {
            sortColumn = column.key;
            sortDirection = column.defaultDirection;
        }
        setToStorage(STORAGE_KEYS.tableSort, {
            column: sortColumn,
            direction: sortDirection,
        });
    }

    const arrowDirection = (column) =>
        sortColumn === column.key ? sortDirection : column.defaultDirection;

    const formatValue = (value) =>
        typeof value === "number"
            ? value.toFixed(DECIMAL_PLACES)
            : (value ?? MISSING_VALUE);

    const clearFilter = () => activeReq.set({});
</script>

<svelte:window onkeydown={cancelClearOnEscape} />

<div class="table-view" data-track={activeSlug}>
    {#if isTableShown}
        <div class="toolbar">
            {#if $activeReq.track}
                <button class="chip filter" onclick={clearFilter} title="Clear filter">
                    {$activeReq.track}: {$activeReq.req}
                    <span class="dismiss">✕</span>
                </button>
            {/if}

            <div class="search-slot">
                <SearchBox bind:value={searchQuery} placeholder={SEARCH_PLACEHOLDER} />
            </div>

            <div class="actions">
                <button class="chip hide-table" onclick={() => (isTableShown = false)} title="Hide table">
                    Hide Table ↓
                </button>
                {#if isConfirmingClear}
                    <div class="confirm" role="alertdialog" aria-label="Confirm clearing courses">
                        <span class="confirm-text">Clear {$activeCourses.size} {$activeCourses.size === 1 ? "course" : "courses"}?</span>
                        <button class="chip confirm-yes" onclick={confirmClear}>Clear</button>
                        <button class="chip" onclick={() => (isConfirmingClear = false)}>Cancel</button>
                    </div>
                {:else}
                    <div class="has-tooltip">
                        <button
                            class="chip icon-chip danger"
                            onclick={() => (isConfirmingClear = true)}
                            disabled={$activeCourses.size === 0}
                            aria-label="Clear courses"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M3 6h18"></path>
                                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                            </svg>
                        </button>
                        <Tooltip text="Clear courses" variant="danger" position="bottom-right" />
                    </div>
                {/if}
                <div class="export has-tooltip">
                    <button
                        class="chip icon-chip"
                        onclick={() => exportPlan($activeTrack, $activeCourses)}
                        aria-label="Export currently shown tabs as JSON"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"></path>
                            <path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"></path>
                        </svg>
                    </button>
                    <Tooltip text="Export as JSON" position="bottom-right" />
                </div>
            </div>
        </div>

        <div class="scroll">
            <table>
                <thead>
                    <tr>
                        {#each COLUMNS as column}
                            <th
                                data-column={column.key}
                                data-numeric={column.numeric}
                                aria-sort={sortColumn === column.key
                                    ? sortDirection === "asc" ? "ascending" : "descending"
                                    : "none"}
                            >
                                <button class="sort" onclick={() => toggleSort(column)}>
                                    {#if !column.numeric}{column.label}{/if}
                                    <span
                                        class="arrow"
                                        data-active={sortColumn === column.key}
                                        data-direction={arrowDirection(column)}
                                    ></span>
                                    {#if column.numeric}{column.label}{/if}
                                </button>
                            </th>
                        {/each}
                    </tr>
                </thead>
                <tbody>
                    {#each visibleCourses as course (course.id)}
                        <tr data-selected={$activeCourses.has(course.id)}>
                            {#each DATA_COLUMNS as column, index}
                                <td
                                    data-column={column.key}
                                    data-numeric={column.numeric}
                                    title={formatValue(course[column.key])}
                                >
                                    {#if index === 0}
                                        <button
                                            class="row-toggle"
                                            aria-pressed={$activeCourses.has(course.id)}
                                            onclick={() => toggleCourse(course.id)}
                                        >
                                            {formatValue(course[column.key])}
                                        </button>
                                    {:else}
                                        {formatValue(course[column.key])}
                                    {/if}
                                </td>
                            {/each}
                            <td data-column={REVIEWS_COLUMN_KEY} data-numeric="true" title={course.numReviews}>
                                <a
                                    class="review-link"
                                    href={reviewUrl(course.name)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {course.numReviews}
                                </a>
                            </td>
                        </tr>
                    {:else}
                        <tr class="empty">
                            <td colspan={COLUMNS.length}>{NO_RESULTS_MESSAGE}</td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </div>
    {:else}
        <button class="chip" onclick={() => (isTableShown = true)} title="Show table">
            Show Table ↑
        </button>
    {/if}
</div>

<style>
    .table-view {
        display: flex;
        flex-direction: column;
        height: 100%;
    }

    .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--spacing-sm);
        margin-bottom: var(--spacing-sm);
        padding: 0 var(--spacing-md);
    }

    .search-slot {
        flex: 1 1 100%;
        order: 3;
    }

    .actions {
        display: flex;
        gap: var(--spacing-xs);
        margin-left: auto;
    }

    .chip {
        display: inline-flex;
        align-items: center;
        gap: var(--spacing-sm);
        padding: var(--spacing-xs) var(--spacing-sm);
        border: 1px solid var(--border-strong);
        border-radius: 9999px;
        background: var(--surface-sunken);
        font-size: var(--text-xs);
        font-weight: var(--weight-medium);
        white-space: nowrap;
    }

    .chip:hover {
        background: var(--surface-hover);
    }

    .icon-chip {
        padding: var(--spacing-xs) var(--spacing-sm);
        color: var(--text-muted);
    }

    .icon-chip:hover {
        color: var(--text);
    }

    .icon-chip.danger:hover:not(:disabled) {
        background: var(--danger-wash);
    }

    .icon-chip:disabled {
        opacity: 0.4;
        cursor: default;
    }

    .confirm {
        display: flex;
        align-items: center;
        gap: var(--spacing-xs);
    }

    .confirm-text {
        margin-right: var(--spacing-xs);
        font-size: var(--text-xs);
        color: var(--text-muted);
        white-space: nowrap;
    }

    .chip.confirm-yes {
        border-color: var(--danger-surface);
        background: var(--danger-surface);
        color: var(--danger-text);
    }

    .chip.confirm-yes:hover {
        background: var(--danger-surface);
        filter: brightness(1.1);
    }

    .chip.filter {
        background: var(--track-wash);
    }

    .chip.filter:hover {
        background: var(--track-wash);
        filter: brightness(0.95);
    }

    .dismiss {
        color: var(--text-faint);
    }

    .chip:hover .dismiss {
        color: var(--text-muted);
    }

    .export {
        display: none;
    }

    .scroll {
        flex: 1;
        min-height: 0;
        padding: 0 var(--spacing-md);
        overflow-y: auto;
        scrollbar-color: var(--scrollbar-thumb) transparent;
        scrollbar-width: thin;
    }

    table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 0;
        border-radius: var(--radius);
        background: var(--card-surface);
        box-shadow: var(--shadow-raised);
    }

    thead {
        position: sticky;
        top: 0;
        z-index: var(--z-sticky);
    }

    th {
        padding: 0;
        border-top: 1px solid var(--table-header-border);
        border-bottom: 1px solid var(--table-header-border);
        border-left: 1px solid var(--border-strong);
        border-right: 1px solid var(--border-strong);
        background: var(--track-wash);
        font-size: var(--text-sm);
        font-weight: var(--weight-medium);
        white-space: nowrap;
    }

    th:first-child {
        border-left-color: var(--table-header-border);
        border-top-left-radius: var(--radius);
    }

    th:last-child {
        border-right-color: var(--table-header-border);
        border-top-right-radius: var(--radius);
    }

    .sort {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        width: 100%;
        padding: var(--spacing-sm);
    }

    th[data-numeric="true"] .sort {
        justify-content: flex-end;
    }

    .arrow {
        width: 0.75rem;
        height: 0.75rem;
        background: currentColor;
        mask: url("/arrow.svg") center / contain no-repeat;
        opacity: 0;
    }

    .arrow[data-direction="desc"] {
        transform: scaleY(-1);
    }

    .arrow[data-active="true"] {
        opacity: 1;
    }

    th:hover .arrow[data-active="false"] {
        opacity: 0.5;
    }

    tbody {
        font-size: var(--text-sm);
    }

    tr {
        position: relative;
    }

    tbody tr:hover {
        background: var(--surface-sunken);
    }

    tr[data-selected="true"] {
        font-weight: var(--weight-semibold);
    }

    td {
        max-width: 0;
        padding: var(--spacing-xs) var(--spacing-sm);
        border-right: 1px solid var(--border);
        border-bottom: 1px solid var(--border);
        overflow: hidden;
        text-overflow: ellipsis;
        vertical-align: top;
        white-space: nowrap;
    }

    td:last-child {
        border-right: none;
    }

    td[data-numeric="true"] {
        font-variant-numeric: tabular-nums;
        text-align: right;
    }

    tbody tr:last-child td:first-child {
        border-bottom-left-radius: var(--radius);
    }

    tbody tr:last-child td:last-child {
        border-bottom-right-radius: var(--radius);
    }

    .row-toggle {
        display: block;
        width: 100%;
        overflow: hidden;
        text-align: left;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: inherit;
    }

    .row-toggle::after {
        content: "";
        position: absolute;
        inset: 0;
    }

    .review-link {
        position: relative;
        z-index: 1;
        color: var(--text-muted);
        text-decoration: underline;
        text-decoration-color: var(--border-strong);
        text-underline-offset: 2px;
    }

    .review-link:hover {
        color: var(--text);
        text-decoration-color: currentColor;
    }

    .empty td {
        padding: var(--spacing-xl) 0;
        color: var(--text-faint);
        text-align: center;
    }

    th[data-column="name"] { width: 40%; min-width: 120px; max-width: 300px; }
    th[data-column="id"] { width: 12%; min-width: 60px; max-width: 80px; }
    th[data-column="rating"] { width: 12%; min-width: 50px; max-width: 70px; }
    th[data-column="difficulty"] { width: 12%; min-width: 60px; max-width: 80px; }
    th[data-column="workload"] { width: 12%; min-width: 60px; max-width: 80px; }
    th[data-column="numReviews"] { width: 12%; min-width: 50px; max-width: 70px; }

    @media (max-width: 900px) {
        [data-column="workload"] { display: none; }
    }

    @media (max-width: 750px) {
        [data-column="difficulty"] { display: none; }
    }

    @media (max-width: 600px) {
        [data-column="rating"] { display: none; }
    }

    @media (max-width: 450px) {
        [data-column="numReviews"] { display: none; }
    }

    @media (min-width: 1024px) {
        .hide-table {
            display: none;
        }

        .export {
            display: block;
        }

        .chip {
            font-size: var(--text-sm);
            padding: var(--spacing-xs) 0.75rem;
        }

        .search-slot {
            flex: 1 1 6rem;
            order: 0;
            max-width: 28rem;
        }
    }
</style>
