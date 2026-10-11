<script>
    import Req from "./req.svelte";
    import SectionContainer from "./section-container.svelte";
    import { specs } from "./data.js";
    import { app } from "./state.svelte.js";
    import { assignToBuckets } from "./buckets.js";

    let { track } = $props();

    let requirements = $derived(specs[track]);
    let bucketCourses = $derived(assignToBuckets(app.activeCourses, requirements));
</script>

<SectionContainer name={track}>
    {#each Object.entries(requirements) as [req, { count, tooltip }], i}
        <Req {track} {req} {count} {tooltip} listed={bucketCourses[i]} />
    {/each}
</SectionContainer>
