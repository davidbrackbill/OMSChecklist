<script>
  import { trackSlugs } from './icon.js';

  let { name, children } = $props();
</script>

<section class="section" data-track={trackSlugs[name]}>
  <h2 class="heading">
    <span class="title">{name}</span>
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
    color: var(--track-accent);
  }

  .content {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }
</style>
