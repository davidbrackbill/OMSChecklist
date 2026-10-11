<script>
    import { trackIcons, isMaskIcon } from "./icon.js";

    let { name } = $props();
    let source = $derived(trackIcons[name]);
</script>

{#if isMaskIcon(source)}
    <span class="track-icon mask" style:mask-image="url({source})"></span>
{:else}
    <img class="track-icon" src={source} alt="" />
{/if}

<style>
    .track-icon {
        display: block;
        width: var(--track-icon-size);
        height: var(--track-icon-size);
        object-fit: contain;
    }

    .mask {
        width: var(--mask-icon-size, var(--track-icon-size));
        height: var(--mask-icon-size, var(--track-icon-size));
        background: currentColor;
        mask-position: center;
        mask-repeat: no-repeat;
        mask-size: contain;
    }
</style>
