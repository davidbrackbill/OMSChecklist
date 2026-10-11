<script>
    let {
        text = "",
        position = "bottom-center",
        variant = "default",
        multiline = false,
        children,
    } = $props();
</script>

<div class="tooltip" data-position={position} data-multiline={multiline} data-variant={variant}>
    {#if multiline}
        {@render children?.()}
        <span class="arrow"></span>
    {:else}
        {text}
    {/if}
</div>

<style>
    :global(.has-tooltip) {
        position: relative;
    }

    :global(.has-tooltip:hover) > .tooltip,
    :global(.has-tooltip:focus-visible) > .tooltip {
        opacity: 1;
    }

    .tooltip {
        position: absolute;
        top: 100%;
        margin-top: var(--spacing-xs);
        padding: var(--spacing-xs) var(--spacing-sm);
        border-radius: var(--spacing-xs);
        background: var(--tooltip-surface);
        color: var(--tooltip-text);
        font-size: var(--text-xs);
        line-height: 1rem;
        white-space: nowrap;
        opacity: 0;
        pointer-events: none;
        z-index: var(--z-tooltip);
    }

    .tooltip[data-variant="danger"] {
        background: var(--danger-surface);
        color: var(--danger-text);
    }

    .tooltip[data-position="bottom-center"] {
        left: 50%;
        transform: translateX(-50%);
    }

    .tooltip[data-position="bottom-right"] {
        right: 0;
    }

    .tooltip[data-multiline="true"] {
        padding: var(--spacing-sm) 0.75rem;
        border-radius: var(--radius);
        box-shadow: var(--shadow-raised);
        white-space: normal;
    }

    .arrow {
        position: absolute;
        top: calc(-1 * var(--spacing-xs));
        left: 50%;
        width: var(--spacing-sm);
        height: var(--spacing-sm);
        background: inherit;
        transform: translateX(-50%) rotate(45deg);
    }
</style>
