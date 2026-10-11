<script>
    import { app } from "./state.svelte.js";
    import { courses } from "./data.js";
    import { trackSlugs } from "./icon.js";
    import Tooltip from "./tooltip.svelte";
    import styles from "../styles/bucket.module.css";

    let { track, req, count, tooltip, listed } = $props();

    let isCompleted = $derived(listed?.length === count);
    let progress = $derived(
        isCompleted ? "✓" : `(${listed?.length || 0}/${count})`,
    );
    let isActive = $derived(
        app.activeReq.track === track && app.activeReq.req === req,
    );
</script>

<section
    class="requirement"
    data-track={trackSlugs[track]}
    data-complete={isCompleted}
    data-active={isActive}
>
    <div class="heading">
        <button class="title" onclick={() => app.toggleRows(track, req)}>
            {req}&nbsp;{progress}
        </button>
        {#if tooltip}
            <span class="info-wrap has-tooltip">
                <button class="info" aria-label="About {req}">i</button>
                <Tooltip multiline={true}>
                    <div class="tooltip-body">{tooltip}</div>
                </Tooltip>
            </span>
        {/if}
    </div>
    <div class="{styles.bucket} box">
        <button
            class="filter"
            aria-label="Show only {req} courses"
            onclick={() => app.toggleRows(track, req)}
        ></button>
        {#each listed || [] as course}
            <button
                class="{styles.item} entry"
                onclick={() => app.toggleCourse(course)}
            >
                {courses[course]?.name || course}
            </button>
        {/each}
    </div>
</section>

<style>
    .requirement {
        display: flex;
        flex-direction: column;
        margin-right: var(--spacing-sm);
        font-size: var(--text-sm);
        text-align: center;
    }

    .heading {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--spacing-xs);
        padding: var(--spacing-xs) 0 var(--spacing-sm);
        font-size: var(--text-md);
    }

    .info-wrap {
        display: inline-flex;
    }

    .info {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1rem;
        height: 1rem;
        border: 1px solid var(--border-strong);
        border-radius: 50%;
        color: var(--text-faint);
        font-size: var(--text-xs);
        cursor: default;
    }

    .info:hover {
        border-color: var(--text-muted);
        color: var(--text-muted);
    }

    .tooltip-body {
        width: 12rem;
        text-align: center;
    }

    .box {
        border-color: var(--bucket-border, var(--track-accent));
    }

    .box:hover {
        border-color: var(--track-accent);
    }

    .requirement[data-active="true"] .box {
        border-color: var(--track-accent);
    }

    .box:hover,
    .requirement[data-active="true"] .box {
        box-shadow: inset 0 0 0 1px var(--track-accent), var(--shadow-raised);
    }

    .requirement[data-complete="true"] .box {
        background: var(--track-tint);
    }

    .requirement[data-active="true"] .box {
        box-shadow: inset 0 0 0 1px var(--track-accent), var(--shadow-drop-target);
    }

    .filter {
        position: absolute;
        inset: 0;
    }

    .entry {
        position: relative;
    }

    .entry:hover {
        opacity: 0.7;
    }
</style>
