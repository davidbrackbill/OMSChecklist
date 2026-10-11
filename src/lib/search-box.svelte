<script>
    let { value = $bindable(""), placeholder } = $props();
</script>

<div class="search">
    <svg
        class="icon"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
    >
        <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
    </svg>
    <input type="text" bind:value {placeholder} aria-label={placeholder} />
    {#if value}
        <button class="clear" aria-label="Clear search" onclick={() => (value = "")}>
            ✕
        </button>
    {/if}
</div>

<style>
    .search {
        position: relative;
        width: 100%;
    }

    input {
        width: 100%;
        padding: var(--spacing-xs) var(--spacing-lg) var(--spacing-xs) 2.5rem;
        border: 1px solid var(--border-strong);
        border-radius: 9999px;
        background: var(--surface);
        color: var(--text);
        font: inherit;
        transition: box-shadow 0.15s;
    }

    input::placeholder {
        color: var(--text-faint);
    }

    input:focus {
        outline: none;
        box-shadow: 0 0 0 2px var(--focus-ring);
    }

    .icon {
        position: absolute;
        top: 50%;
        left: 0.75rem;
        width: 1rem;
        height: 1rem;
        color: var(--text-faint);
        transform: translateY(-50%);
        pointer-events: none;
    }

    .clear {
        position: absolute;
        top: 50%;
        right: 0.75rem;
        color: var(--text-faint);
        transform: translateY(-50%);
    }

    .clear:hover {
        color: var(--text-muted);
    }

    @media (max-width: 1023px) {
        input {
            padding-block: var(--spacing-sm);
            font-size: var(--text-sm);
        }
    }
</style>
