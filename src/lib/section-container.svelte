<script>
    import { toggleSection, pinSection, pinnedSections } from "./state.js";
    import { trackIcons, trackUrls, trackSlugs } from "./icon.js";

    let { name, children } = $props();

    function handleTitleClick(event) {
        if (event.ctrlKey || event.metaKey) pinSection(name);
        else toggleSection(name);
    }
</script>

<section class="section" data-track={trackSlugs[name]}>
    <h2 class="heading">
        <button
            class="title"
            onclick={handleTitleClick}
            ondblclick={() => pinSection(name)}
        >
            <span class="icon">
                <img src={trackIcons[name]} alt="" />
                {#if $pinnedSections.has(name)}
                    <span class="pin">📌</span>
                {/if}
            </span>
            {name}
        </button>
        {#if trackUrls[name]}
            <a
                class="link"
                href={trackUrls[name]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open the {name} specialization page"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                </svg>
            </a>
        {/if}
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
        color: var(--track-accent);
        transition: opacity 0.15s;
    }

    .title:hover {
        opacity: 0.8;
    }

    .icon {
        position: relative;
        margin-right: var(--spacing-xs);
    }

    .icon img {
        width: 1.5rem;
        height: 1.5rem;
        object-fit: contain;
    }

    .pin {
        position: absolute;
        top: calc(-1 * var(--spacing-xs));
        right: calc(-1 * var(--spacing-xs));
        font-size: var(--text-xs);
    }

    .link {
        display: flex;
        color: var(--text-muted);
        opacity: 0;
        transition: opacity 0.15s;
    }

    .heading:hover .link,
    .link:focus-visible {
        opacity: 0.6;
    }

    .link:hover {
        opacity: 1;
    }

    .content {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
    }
</style>
