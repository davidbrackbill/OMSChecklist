<script>
    import { courses } from "./data.js";
    import { averageOf, sumOf } from "./stats.js";
    import { flip } from "svelte/animate";
    import { dndzone } from "svelte-dnd-action";
    import Tooltip from "./tooltip.svelte";

    /**
     * @typedef {Object} Props
     * @property {any} codes
     * @property {any} index
     * @property {any} pinned
     * @property {number} [flipDurationMs]
     * @property {any} [dropTargetStyle]
     */

    /** @type {Props} */
    let {
        codes,
        index,
        pinned = $bindable(),
        flipDurationMs = 100,
        dropTargetStyle = {
            "box-shadow": "var(--shadow-drop-target)",
        },
    } = $props();

    /* Svelte-dnd */
    // Give codes an id for svelte-dnd to use
    let items = $derived(
        codes.filter((code) => courses[code]).map((code) => ({ code, id: code })),
    );

    const dndConsider = (e) => {
        items = e.detail.items;
    };

    const dndFinalize = (e) => {
        items = e.detail.items;
        if (items.length === 0) delete pinned[index];
        else pinned[index] = items.map((o) => o.code);
        pinned = pinned;
    };

    /* Stats */
    const MISSING_STAT = "-";
    const coursesOf = (items) => items.map((item) => courses[item.code]);

    function getDifficulty(items) {
        const average = averageOf(coursesOf(items), "difficulty");
        return average === null ? MISSING_STAT : average.toFixed(1);
    }

    function getWorkload(items) {
        return Math.floor(sumOf(coursesOf(items), "workload"));
    }

    function getWorkloadEmoji(workload) {
        if (workload < 11) return "💨";
        if (workload < 17) return "⌚";
        if (workload < 25) return "⌛";
        return "⏳";
    }

    function getDifficultyEmoji(difficulty) {
        if (difficulty < 2.8) return "😴";
        if (difficulty < 3.5) return "🤓";
        if (difficulty < 4.3) return "😤";
        return "🫠";
    }
</script>

<div class="flex flex-col mr-4 text-sm mb-0.5">
    <div class="relative group">
        <section
            class="course-container border border-black hover:border-2 mt-2"
            use:dndzone={{ items, flipDurationMs, dropTargetStyle }}
            onconsider={dndConsider}
            onfinalize={dndFinalize}
        >
            {#each items as item (item.id)}
                <div
                    class="course-item hover:border rounded-lg"
                    animate:flip={{ duration: flipDurationMs }}
                >
                    {courses[item.code]["name"]}
                </div>
            {/each}
        </section>
        <Tooltip multiline={true} position="bottom-right">
            <div class="w-40 flex-col content-center justify-center">
                <div class="font-semibold mb-1 text-center">
                    Semester {index + 1}
                </div>
                <div class="mb-1 text-center">
                    {getDifficulty(items)}
                    average difficulty {getDifficultyEmoji(
                        getDifficulty(items),
                    )}
                </div>
                <div class="text-center">
                    {getWorkload(items)}
                    hours per week {getWorkloadEmoji(getWorkload(items))}
                </div>
            </div>
        </Tooltip>
    </div>
    <div class="semester-stats flex items-center gap-1 text-xs -mt-1">
        <div>
            {getDifficultyEmoji(getDifficulty(items))}{getDifficulty(items)}
        </div>
        <div>{getWorkloadEmoji(getWorkload(items))}{getWorkload(items)}</div>
    </div>
</div>
