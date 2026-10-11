<script>
    import Semester from "./semester.svelte";
    import SectionContainer from "./section-container.svelte";
    import { app } from "./state.svelte.js";
    import { getFromStorage, setToStorage, STORAGE_KEYS } from "./storage.js";
    import { dndzone } from "svelte-dnd-action";

    const maxSemesters = 20;
    const NO_ANIMATION_MS = 0;

    let pinned = $state(getFromStorage(STORAGE_KEYS.pinnedSemesters, {}));

    function updateSemesters(activeCourses, pinnedData) {
        if (!activeCourses.size) {
            return [[]];
        }
        let res = new Array(maxSemesters).fill().map((_) => []);
        let seen = new Set();

        for (const [semester, courses] of Object.entries(pinnedData || {})) {
            for (const [i, course] of courses.entries()) {
                if (activeCourses.has(course)) {
                    res[semester].push(course);
                    seen.add(course);
                } else if (courses.length > 1) {
                    courses.splice(i, 1);
                } else {
                    delete pinned[semester];
                }
            }
        }

        let i = 0;
        function add(course) {
                const emptyPinnedIndex = Object.keys(pinned).find(
                (idx) => pinned[idx].length === 0,
            );
            if (emptyPinnedIndex !== undefined) {
                pinned[emptyPinnedIndex].push(course);
                res[emptyPinnedIndex].push(course);
                return;
            }

            if (i in pinned || res[i].length) {
                i++;
                add(course);
            } else res[i++] = [course];
        }
        activeCourses.difference(seen).forEach(add);

        return res;
    }

    function dndClick() {
        const hasEmptyBucket = Object.values(pinned).some(
            (bucket) => bucket.length === 0,
        );
        if (hasEmptyBucket) return;

        const nextIndex =
            Math.max(...Object.keys(pinned).map(Number), active.length - 1) + 1;
        pinned[nextIndex] = [];
        pinned = pinned;
    }

    const dndConsider = (_) => {};

    const dndFinalize = (e) => {
        const items = e.detail.items;
        if (items.length > 0) {
            const nextIndex =
                Math.max(
                    ...Object.keys(pinned).map(Number),
                    active.length - 1,
                ) + 1;
            pinned[nextIndex] = items.map((o) => o.code);
            pinned = pinned;
        }
    };
    $effect(() => {
        setToStorage(STORAGE_KEYS.pinnedSemesters, pinned);
    });
    let semesters = $derived(updateSemesters(app.activeCourses, pinned));
    let active = $derived(semesters.filter((a) => a.length));
</script>

<SectionContainer name="Semesters">
    {#each semesters as codes, index}
        {#if codes.length > 0}
            <Semester bind:pinned {codes} {index} />
        {/if}
    {/each}
    {#each Object.keys(pinned) as pinnedIndex}
        {#if pinned[pinnedIndex].length === 0}
            <Semester bind:pinned codes={[]} index={parseInt(pinnedIndex)} />
        {/if}
    {/each}
    {#if !active.length && !Object.keys(pinned).length}
        <Semester bind:pinned codes={[]} index={0} />
    {/if}
    <div
        class="add"
        role="button"
        tabindex="0"
        use:dndzone={{
            items: [],
            flipDurationMs: NO_ANIMATION_MS,
            dropTargetStyle: { "box-shadow": "var(--shadow-drop-target)" },
        }}
        onconsider={dndConsider}
        onfinalize={dndFinalize}
        onclick={dndClick}
        onkeydown={(event) => event.key === "Enter" && dndClick()}
        title="Add new semester bucket or drag courses here"
    >
        <span class="plus">+</span>
    </div>
</SectionContainer>

<style>
    .add {
        display: flex;
        align-items: center;
        justify-content: center;
        width: var(--bucket-width);
        min-width: var(--bucket-width);
        height: var(--bucket-height);
        min-height: var(--bucket-height);
        margin-top: var(--spacing-sm);
        margin-right: var(--spacing-md);
        border: 2px dashed var(--border-strong);
        border-radius: 0.25rem;
        background: var(--surface-sunken);
        cursor: pointer;
    }

    .add:hover {
        background: var(--surface-hover);
    }

    .plus {
        color: var(--text-muted);
        font-size: var(--text-xl);
        line-height: 2rem;
    }
</style>
