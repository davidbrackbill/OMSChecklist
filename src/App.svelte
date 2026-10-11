<script>
    import {
        activeTrack,
        isSemestersView,
        getFromStorage,
        setToStorage,
        STORAGE_KEYS,
    } from "./lib/state.js";
    import { createPanelResizer } from "./lib/resize.js";
    import Navbar from "./lib/navbar.svelte";
    import Track from "./lib/track.svelte";
    import Semesters from "./lib/semesters.svelte";
    import Table from "./lib/table.svelte";

    const DEFAULT_LEFT_PANEL_PERCENT = 45;
    const MIN_LEFT_PANEL_PERCENT = 20;
    const MAX_LEFT_PANEL_PERCENT = 80;

    let leftPanelWidth = $state(
        getFromStorage(STORAGE_KEYS.leftPanelWidth, DEFAULT_LEFT_PANEL_PERCENT),
    );

    const panelResizer = createPanelResizer({
        onResize: (newWidth) => {
            leftPanelWidth = newWidth;
        },
        onEnd: () => setToStorage(STORAGE_KEYS.leftPanelWidth, leftPanelWidth),
        minPercent: MIN_LEFT_PANEL_PERCENT,
        maxPercent: MAX_LEFT_PANEL_PERCENT,
    });
</script>

<div class="app">
    <Navbar />

    <main class="layout" style="--left-panel: {leftPanelWidth}%">
        <section class="courses">
            {#if $isSemestersView}
                <Semesters />
            {:else if $activeTrack}
                <Track track={$activeTrack} />
            {:else}
                <div class="welcome">
                    <h1>Welcome to OMSCS Checklist</h1>
                    <p>Choose a track in the menu above to get started.</p>
                    <p>Click courses in the table to check them off.</p>
                </div>
            {/if}
        </section>

        <button
            class="resizer"
            aria-label="Resize panels"
            onmousedown={panelResizer.startResize}
        ></button>

        <section class="table-panel">
            <Table />
        </section>
    </main>
</div>

<style>
    .app {
        display: flex;
        flex-direction: column;
        height: 100vh;
        height: 100dvh;
    }

    .layout {
        display: flex;
        flex: 1;
        flex-direction: column;
        min-height: 0;
        padding: var(--spacing-sm) 0 var(--spacing-lg);
    }

    .courses {
        flex: 1;
        min-height: 0;
        margin: 0 var(--spacing-sm);
        padding: 0 var(--spacing-md);
        overflow-y: auto;
    }

    .table-panel {
        flex-shrink: 0;
        max-height: 50vh;
        padding-top: var(--spacing-md);
        overflow: hidden;
    }

    .resizer {
        display: none;
    }

    .welcome {
        margin: var(--spacing-md);
        padding: var(--spacing-lg) var(--spacing-lg) var(--spacing-xl);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        background: var(--surface-raised);
        text-align: center;
        font-size: var(--text-sm);
        color: var(--text-muted);
    }

    .welcome h1 {
        margin: 0 0 var(--spacing-md);
        color: var(--text);
        font-size: var(--text-lg);
        font-weight: var(--weight-semibold);
    }

    .welcome p {
        margin: 0 0 var(--spacing-sm);
    }

    @media (min-width: 1024px) {
        .layout {
            flex-direction: row;
            padding-bottom: var(--spacing-md);
        }

        .courses {
            flex: none;
            width: var(--left-panel);
            min-width: 0;
            max-height: 100%;
            margin: 0 var(--spacing-sm);
            padding: 0;
            scrollbar-gutter: stable;
        }

        .resizer {
            display: block;
            flex-shrink: 0;
            width: var(--spacing-sm);
            cursor: col-resize;
        }

        .table-panel {
            flex: 1;
            min-width: 0;
            max-height: 100%;
            margin: 0 var(--spacing-sm) 0 var(--spacing-xs);
            padding-top: var(--spacing-sm);
        }
    }
</style>
