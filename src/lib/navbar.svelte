<script>
    import {
        activeSections,
        toggleSection,
        pinnedSections,
        pinSection,
        clearSpecs,
    } from "./state.js";
    import { trackIcons, isMaskIcon } from "./icon.js";
    import TrackIcon from "./track-icon.svelte";
    import { theme, toggleTheme, THEMES } from "./theme.js";
    import { dataUpdatedAt } from "./data.js";
    import Tooltip from "./tooltip.svelte";

    const USEFUL_LINKS = [
        { name: "OMSCS Homepage", url: "https://omscs.gatech.edu/" },
        { name: "Degree Requirements", url: "https://omscs.gatech.edu/degree-requirements" },
        { name: "Current Courses", url: "https://omscs.gatech.edu/current-courses" },
        { name: "Specializations", url: "https://omscs.gatech.edu/program-info/specializations" },
        { name: "OMSCentral", url: "https://www.omscentral.com/" },
        { name: "OMSHub", url: "https://www.omshub.org/" },
        { name: "r/OMSCS", url: "https://www.reddit.com/r/OMSCS/" },
    ];
    const GITHUB_URL = "https://github.com/davidbrackbill/omscs_spec";
    const DATA_SOURCES_NOTE = "Aggregates OMSHub and OMSCentral";

    let linksOpen = $state(false);
    let isDark = $derived($theme === THEMES.dark);
    let updatedOn = $derived(
        new Date(dataUpdatedAt).toLocaleDateString(undefined, { timeZone: "UTC" }),
    );

    function closeLinksOnOutsideClick(event) {
        if (!event.target.closest(".links")) linksOpen = false;
    }

    function togglePin(name) {
        const wasPinned = $pinnedSections.has(name);
        pinSection(name);
        if (wasPinned) toggleSection(name);
    }
</script>

<svelte:window onclick={closeLinksOnOutsideClick} />

<svelte:head>
    {#each Object.values(trackIcons).filter((image) => !isMaskIcon(image)) as image}
        <link rel="preload" href={image} as="image" type="image/webp" />
    {/each}
</svelte:head>

<header class="navbar">
    <nav class="tabs">
        <div class="clear-group has-tooltip">
            <button class="clear" onclick={clearSpecs} aria-label="Clear tabs">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            </button>
            <Tooltip text="Clear tabs" variant="danger" />
        </div>

        {#each Object.keys(trackIcons) as name}
            <div class="tab has-tooltip">
                <button
                    class="tab-button"
                    data-spec={name}
                    data-active={$activeSections.has(name)}
                    aria-label={name}
                    aria-pressed={$activeSections.has(name)}
                    onclick={() => toggleSection(name)}
                    ondblclick={() => togglePin(name)}
                >
                    <TrackIcon {name} />
                    {#if $pinnedSections.has(name)}
                        <span class="pin">📌</span>
                    {/if}
                </button>
                <Tooltip text={name} />
            </div>
        {/each}
    </nav>

    <div class="controls">
        <div class="updated has-tooltip">
            Reviews last updated: {updatedOn}
            <Tooltip text={DATA_SOURCES_NOTE} />
        </div>

        <div class="links">
            <div class="has-tooltip">
                <button
                    class="icon-button"
                    aria-label="Useful links"
                    aria-expanded={linksOpen}
                    onclick={() => (linksOpen = !linksOpen)}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="16" x2="12" y2="12"></line>
                        <line x1="12" y1="8" x2="12.01" y2="8"></line>
                    </svg>
                </button>
                {#if !linksOpen}
                    <Tooltip text="Useful Links" />
                {/if}
            </div>
            {#if linksOpen}
                <ul class="menu">
                    {#each USEFUL_LINKS as link}
                        <li>
                            <a href={link.url} target="_blank" rel="noopener noreferrer">
                                {link.name}
                            </a>
                        </li>
                    {/each}
                </ul>
            {/if}
        </div>

        <div class="github has-tooltip">
            <a
                class="icon-button"
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
            >
                <span class="github-icon"></span>
            </a>
            <Tooltip text="Github" />
        </div>

        <div class="has-tooltip">
            <button
                class="icon-button"
                onclick={toggleTheme}
                aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            >
                {#if isDark}
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="4"></circle>
                        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path>
                    </svg>
                {:else}
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                    </svg>
                {/if}
            </button>
            <Tooltip text={isDark ? "Light theme" : "Dark theme"} position="bottom-right" />
        </div>
    </div>
</header>

<style>
    .navbar {
        --icon-size: 1.25rem;
        --utility-icon-size: 1rem;

        position: relative;
        display: flex;
        align-items: center;
        width: 100%;
        padding: 0.75rem var(--spacing-md);
        background: var(--color-sidebar-bg);
        box-shadow: var(--shadow-navbar);
        z-index: var(--z-navbar);
    }

    .tabs {
        display: flex;
        flex: 1;
        align-items: center;
        justify-content: center;
        gap: var(--spacing-sm);
    }

    .clear-group {
        margin-right: var(--spacing-lg);
    }

    .tab:last-child {
        margin-left: var(--spacing-lg);
    }

    .clear {
        display: flex;
        align-items: center;
        color: var(--text-muted);
        opacity: 0.7;
    }

    .clear:hover,
    .clear:focus-visible {
        opacity: 1;
    }

    .tab-button {
        --track-icon-size: var(--icon-size);
        --mask-icon-size: var(--utility-icon-size);

        position: relative;
        display: flex;
        align-items: center;
        opacity: 0.7;
    }

    .tab-button:hover,
    .tab-button:focus-visible,
    .tab-button[data-active="true"] {
        opacity: 1;
    }

    .pin {
        position: absolute;
        top: calc(-1 * var(--spacing-xs));
        right: calc(-1 * var(--spacing-xs));
        font-size: var(--text-xs);
    }

    .controls {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-left: auto;
    }

    .updated,
    .links,
    .github {
        display: none;
    }

    .updated {
        color: var(--text-faint);
        font-size: var(--text-xs);
        cursor: help;
    }

    .links {
        position: relative;
    }

    .icon-button {
        display: flex;
        align-items: center;
        color: var(--text-faint);
    }

    .icon-button:hover {
        color: var(--text-muted);
    }

    .github-icon {
        width: 1rem;
        height: 1rem;
        background: currentColor;
        mask: url("/github.svg") center / contain no-repeat;
    }

    .menu {
        position: absolute;
        right: 0;
        z-index: 50;
        width: 14rem;
        margin: var(--spacing-sm) 0 0;
        padding: var(--spacing-xs) 0;
        list-style: none;
        border: 1px solid var(--border);
        border-radius: 0.375rem;
        background: var(--surface);
        box-shadow: var(--shadow-raised);
    }

    .menu li + li {
        border-top: 1px solid var(--border);
    }

    .menu a {
        display: block;
        padding: var(--spacing-sm) var(--spacing-md);
        color: var(--text);
        font-size: var(--text-sm);
        text-decoration: none;
    }

    .menu a:hover {
        background: var(--surface-sunken);
    }

    @media (min-width: 1024px) {
        .navbar {
            --icon-size: 1.5rem;
        }

        .tabs {
            flex: none;
            justify-content: flex-start;
            gap: var(--spacing-md);
            margin: 0 var(--spacing-xl) 0 7rem;
        }

        .updated,
        .links,
        .github {
            display: block;
        }
    }
</style>
