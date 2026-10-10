<script>
    import Req from "./req.svelte";
    import SectionContainer from "./section-container.svelte";
    import { specs } from "./data.js";
    import { activeCourses } from "./state.js";
    import { assignToBuckets } from "./buckets.js";

    let { track } = $props();

    let requirements = $derived(specs[track]);
    let bucketCourses = $derived(assignToBuckets($activeCourses, requirements));
</script>

<SectionContainer name={track}>
    {#each Object.values(requirements) as { category: req, count, tooltip }, i}
        <Req {track} {req} {count} {tooltip} listed={bucketCourses[i]} />
    {/each}
</SectionContainer>
