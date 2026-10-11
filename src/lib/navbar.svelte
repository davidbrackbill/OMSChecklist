<script>
  import { app } from './state.svelte.js';
  import { trackIcons, isMaskIcon, SEMESTERS_VIEW } from './icon.js';
  import TrackIcon from './track-icon.svelte';
  import { theme } from './theme.svelte.js';
  import { dataUpdatedAt } from './data.js';
  import Tooltip from './tooltip.svelte';

  const USEFUL_LINKS = [
    { name: 'OMSCS Homepage', url: 'https://omscs.gatech.edu/' },
    { name: 'Degree Requirements', url: 'https://omscs.gatech.edu/degree-requirements' },
    { name: 'Current Courses', url: 'https://omscs.gatech.edu/current-courses' },
    { name: 'Specializations', url: 'https://omscs.gatech.edu/program-info/specializations' },
    { name: 'OMSCentral', url: 'https://www.omscentral.com/' },
    { name: 'OMSHub', url: 'https://www.omshub.org/' },
    { name: 'r/OMSCS', url: 'https://www.reddit.com/r/OMSCS/' },
  ];
  const GITHUB_URL = 'https://github.com/davidbrackbill/omscs_spec';
  const DATA_SOURCES_NOTE = 'Aggregates OMSHub and OMSCentral';

  let linksOpen = $state(false);
  let dismissedTooltip = $state(null);
  let updatedOn = $derived(new Date(dataUpdatedAt).toLocaleDateString(undefined, { timeZone: 'UTC' }));

  function closeLinksOnOutsideClick(event) {
    if (!event.target.closest('.links')) linksOpen = false;
  }

  const trackNames = Object.keys(trackIcons).filter((name) => name !== SEMESTERS_VIEW);
</script>

<svelte:window onclick={closeLinksOnOutsideClick} />

<svelte:head>
  {#each Object.values(trackIcons).filter((image) => !isMaskIcon(image)) as image (image)}
    <link rel="preload" href={image} as="image" type="image/webp" />
  {/each}
</svelte:head>

<header class="navbar">
  <nav class="tabs">
    {#each trackNames as name (name)}
      <div
        class="has-tooltip"
        class:dismissed={dismissedTooltip === name}
        onpointerleave={() => (dismissedTooltip = null)}
      >
        <button
          class="tab-button"
          data-spec={name}
          data-active={!app.isSemestersView && app.activeTrack === name}
          aria-label={name}
          aria-pressed={!app.isSemestersView && app.activeTrack === name}
          onclick={() => {
            dismissedTooltip = name;
            app.selectTrack(name);
          }}
        >
          <TrackIcon {name} />
        </button>
        <Tooltip text={name} />
      </div>
    {/each}

    <div
      class="semesters-toggle has-tooltip"
      class:dismissed={dismissedTooltip === SEMESTERS_VIEW}
      onpointerleave={() => (dismissedTooltip = null)}
    >
      <button
        class="tab-button"
        data-spec={SEMESTERS_VIEW}
        data-active={app.isSemestersView}
        aria-label="Semesters"
        aria-pressed={app.isSemestersView}
        onclick={() => {
          dismissedTooltip = SEMESTERS_VIEW;
          app.toggleSemestersView();
        }}
      >
        <TrackIcon name={SEMESTERS_VIEW} />
      </button>
      <Tooltip text="Semesters" />
    </div>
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
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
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
          {#each USEFUL_LINKS as link (link.url)}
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
      <a class="icon-button" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
        <span class="github-icon"></span>
      </a>
      <Tooltip text="Github" />
    </div>

    <div class="has-tooltip">
      <button
        class="icon-button"
        onclick={() => theme.toggle()}
        aria-label={theme.isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        {#if theme.isDark}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="12" r="4"></circle>
            <path
              d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
            ></path>
          </svg>
        {:else}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
          </svg>
        {/if}
      </button>
      <Tooltip text={theme.isDark ? 'Light theme' : 'Dark theme'} position="bottom-right" />
    </div>
  </div>
</header>

<style>
  .navbar {
    --icon-size: 1.5rem;
    --utility-icon-size: 1rem;

    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    padding: var(--spacing-sm) var(--spacing-md) 0;
    background: var(--color-sidebar-bg);
    border-bottom: 1px solid var(--border);
    z-index: var(--z-navbar);
  }

  .tabs {
    display: flex;
    flex: 1;
    align-self: stretch;
    align-items: stretch;
    justify-content: center;
    gap: var(--spacing-xs);
  }

  .tabs > div {
    display: flex;
  }

  .semesters-toggle {
    margin-left: var(--spacing-lg);
  }

  .has-tooltip.dismissed > :global(.tooltip) {
    display: none;
  }

  .tab-button {
    --track-icon-size: var(--icon-size);
    --mask-icon-size: var(--utility-icon-size);

    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--spacing-xs) var(--spacing-sm);
    border: 1px solid var(--border);
    border-bottom: none;
    border-radius: var(--radius) var(--radius) 0 0;
    background: var(--tab-surface);
    opacity: var(--idle-tab-opacity);
    filter: var(--idle-tab-filter);
  }

  .tab-button[data-active='true'] {
    margin-bottom: -1px;
    background: var(--tab-active-surface);
  }

  .tab-button:hover,
  .tab-button:focus-visible,
  .tab-button[data-active='true'] {
    opacity: 1;
    filter: none;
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
    mask: url('/github.svg') center / contain no-repeat;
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
      --icon-size: 1.75rem;
    }

    .tabs {
      flex: none;
      justify-content: flex-start;
      gap: var(--spacing-xs);
      margin: 0 var(--spacing-xl) 0 7rem;
    }

    .updated,
    .links,
    .github {
      display: block;
    }
  }
</style>
