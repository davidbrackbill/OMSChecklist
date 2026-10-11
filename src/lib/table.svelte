<script>
    import { app } from "./state.svelte.js";
    import { trackSlugs, SEMESTERS_VIEW } from "./icon.js";
    import TableToolbar from "./table-toolbar.svelte";
    import CourseTable from "./course-table.svelte";
    import chip from "../styles/chip.module.css";

    let isTableShown = $state(true);
    let searchQuery = $state("");

    let activeSlug = $derived(
        trackSlugs[app.activeReq.track]
            ?? trackSlugs[app.isSemestersView ? SEMESTERS_VIEW : app.activeTrack]
            ?? trackSlugs[SEMESTERS_VIEW],
    );
</script>

<div class="table-view" data-track={activeSlug}>
    {#if isTableShown}
        <TableToolbar bind:searchQuery onhide={() => (isTableShown = false)} />
        <CourseTable query={searchQuery} />
    {:else}
        <button class={chip.chip} onclick={() => (isTableShown = true)} title="Show table">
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
</style>
