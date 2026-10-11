<script>
    import { courses } from "./data.js";
    import { flip } from "svelte/animate";
    import { dndzone } from "svelte-dnd-action";
    import { averageOf, sumOf } from "./stats.js";
    import Tooltip from "./tooltip.svelte";
    import styles from "../styles/bucket.module.css";

    const FLIP_DURATION_MS = 100;
    const DROP_TARGET_STYLE = { "box-shadow": "var(--shadow-drop-target)" };
    const MISSING_STAT = "-";
    const WORKLOAD_EMOJIS = [[11, "💨"], [17, "⌚"], [25, "⌛"]];
    const WORKLOAD_EMOJI_OVERFLOW = "⏳";
    const DIFFICULTY_EMOJIS = [[2.8, "😴"], [3.5, "🤓"], [4.3, "😤"]];
    const DIFFICULTY_EMOJI_OVERFLOW = "🫠";

    let { codes, index, pinned = $bindable() } = $props();

    let items = $derived(
        codes
            .filter((code) => courses[code])
            .map((code) => ({ code, id: code })),
    );

    const dndConsider = (event) => {
        items = event.detail.items;
    };

    const dndFinalize = (event) => {
        items = event.detail.items;
        if (items.length === 0) delete pinned[index];
        else pinned[index] = items.map((item) => item.code);
        pinned = pinned;
    };

    const emojiFor = (value, thresholds, overflow) =>
        thresholds.find(([limit]) => value < limit)?.[1] ?? overflow;

    let semesterCourses = $derived(items.map((item) => courses[item.code]));
    let difficulty = $derived(averageOf(semesterCourses, "difficulty"));
    let workload = $derived(Math.floor(sumOf(semesterCourses, "workload")));
    let difficultyText = $derived(difficulty === null ? MISSING_STAT : difficulty.toFixed(1));
    let difficultyEmoji = $derived(
        difficulty === null ? "" : emojiFor(difficulty, DIFFICULTY_EMOJIS, DIFFICULTY_EMOJI_OVERFLOW),
    );
    let workloadEmoji = $derived(emojiFor(workload, WORKLOAD_EMOJIS, WORKLOAD_EMOJI_OVERFLOW));
</script>

<div class="semester">
    <div class="has-tooltip">
        <section
            class="{styles.bucket} box"
            use:dndzone={{
                items,
                flipDurationMs: FLIP_DURATION_MS,
                dropTargetStyle: DROP_TARGET_STYLE,
            }}
            onconsider={dndConsider}
            onfinalize={dndFinalize}
        >
            {#each items as item (item.id)}
                <div
                    class="{styles.item} entry"
                    animate:flip={{ duration: FLIP_DURATION_MS }}
                >
                    {courses[item.code].name}
                </div>
            {/each}
        </section>
        <Tooltip multiline={true} position="bottom-right">
            <div class="tooltip-body">
                <div class="tooltip-title">Semester {index + 1}</div>
                <div class="tooltip-line">
                    {difficultyText} average difficulty {difficultyEmoji}
                </div>
                <div>{workload} hours per week {workloadEmoji}</div>
            </div>
        </Tooltip>
    </div>
    <div class="stats">
        <div>{difficultyEmoji}{difficultyText}</div>
        <div>{workloadEmoji}{workload}</div>
    </div>
</div>

<style>
    .semester {
        display: flex;
        flex-direction: column;
        margin-right: var(--spacing-md);
        margin-bottom: 0.125rem;
        font-size: var(--text-sm);
    }

    .box {
        margin-top: var(--spacing-sm);
        border-color: var(--border-contrast);
    }

    .box:hover {
        box-shadow: inset 0 0 0 1px var(--border-contrast), var(--shadow-raised);
    }

    .entry:hover {
        border-radius: var(--radius);
        box-shadow: inset 0 0 0 1px var(--border-strong);
    }

    .tooltip-body {
        width: 10rem;
        text-align: center;
    }

    .tooltip-title {
        margin-bottom: var(--spacing-xs);
        font-weight: var(--weight-semibold);
    }

    .tooltip-line {
        margin-bottom: var(--spacing-xs);
    }

    .stats {
        display: flex;
        align-items: center;
        gap: var(--spacing-xs);
        margin-top: calc(-1 * var(--spacing-xs));
        font-size: var(--text-xs);
    }
</style>
