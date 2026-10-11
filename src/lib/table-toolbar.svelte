<script>
    import { app } from "./state.svelte.js";
    import { exportPlan } from "./export.js";
    import SearchBox from "./search-box.svelte";
    import Tooltip from "./tooltip.svelte";
    import chip from "../styles/chip.module.css";

    let { searchQuery = $bindable(""), onhide } = $props();

    const SEARCH_PLACEHOLDER = "Search by course, code, or alias";

    let isConfirmingClear = $state(false);

    function confirmClear() {
        app.clearCourses();
        isConfirmingClear = false;
    }

    function cancelClearOnEscape(event) {
        if (event.key === "Escape") isConfirmingClear = false;
    }
</script>

<svelte:window onkeydown={cancelClearOnEscape} />

<div class="toolbar">
    {#if app.activeReq.track}
        <button class="{chip.chip} filter" onclick={() => app.clearFilter()} title="Clear filter">
            {app.activeReq.track}: {app.activeReq.req}
            <span class="dismiss">✕</span>
        </button>
    {/if}

    <div class="search-slot">
        <SearchBox bind:value={searchQuery} placeholder={SEARCH_PLACEHOLDER} />
    </div>

    <div class="actions">
        <button class="{chip.chip} hide-table" onclick={onhide} title="Hide table">
            Hide Table ↓
        </button>
        {#if isConfirmingClear}
            <div class="confirm" role="alertdialog" aria-label="Confirm clearing courses">
                <span class="confirm-text">Clear {app.activeCourses.size} {app.activeCourses.size === 1 ? "course" : "courses"}?</span>
                <button class="{chip.chip} confirm-yes" onclick={confirmClear}>Clear</button>
                <button class={chip.chip} onclick={() => (isConfirmingClear = false)}>Cancel</button>
            </div>
        {:else}
            <div class="has-tooltip">
                <button
                    class="{chip.chip} icon-chip danger"
                    onclick={() => (isConfirmingClear = true)}
                    disabled={app.activeCourses.size === 0}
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
                class="{chip.chip} icon-chip"
                onclick={() => exportPlan(app.activeTrack, app.activeCourses, app.plan)}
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

<style>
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

    .icon-chip {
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

    .confirm-yes {
        border-color: var(--danger-surface);
        background: var(--danger-surface);
        color: var(--danger-text);
    }

    .confirm-yes:hover {
        background: var(--danger-surface);
        filter: brightness(1.1);
    }

    .filter {
        background: var(--track-chip);
    }

    .filter:hover {
        background: var(--track-chip);
        filter: brightness(0.95);
    }

    .dismiss {
        color: var(--text-faint);
    }

    .filter:hover .dismiss {
        color: var(--text-muted);
    }

    .export {
        display: none;
    }

    @media (min-width: 1024px) {
        .hide-table {
            display: none;
        }

        .export {
            display: block;
        }

        .search-slot {
            flex: 1 1 6rem;
            order: 0;
            max-width: 28rem;
        }
    }
</style>
