<script>
    import { trackUrls, trackSlugs } from "./icon.js";
    import TrackIcon from "./track-icon.svelte";

    let { name, children } = $props();

    let url = $derived(trackUrls[name]);
</script>

<section class="section" data-track={trackSlugs[name]}>
    <h2 class="heading">
        <span class="title">
            <svelte:element
                this={url ? "a" : "span"}
                class="icon"
                href={url}
                target={url ? "_blank" : undefined}
                rel={url ? "noopener noreferrer" : undefined}
                aria-label={url ? `Open the ${name} specialization page` : undefined}
            >
                <TrackIcon {name} />
            </svelte:element>
            {name}
        </span>
    </h2>
    <div class="content">
        {@render children?.()}
    </div>
</section>

<style>
    .section {
        margin-bottom: var(--spacing-md);
        padding: var(--spacing-md);
    }

    .heading {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: var(--spacing-sm);
        margin: 0 0 var(--spacing-sm);
        font-size: var(--text-xl);
        font-weight: var(--weight-medium);
        line-height: 2rem;
    }

    .title {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        color: var(--track-title);
    }

    .icon {
        --track-icon-size: 1.5rem;

        display: flex;
        margin-right: var(--spacing-xs);
    }

    a.icon:hover,
    a.icon:focus-visible {
        opacity: 0.7;
    }

    .content {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
    }
</style>
