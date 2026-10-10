const RESIZING_CURSOR = 'col-resize';

export function createPanelResizer({ onResize, onEnd, minPercent = 20, maxPercent = 80 }) {

  const clampPercent = (percent) => Math.min(Math.max(percent, minPercent), maxPercent);

  function handleMouseMove(event) {
    onResize(clampPercent((event.clientX / window.innerWidth) * 100));
  }

  function stopResizing() {
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', stopResizing);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    onEnd?.();
  }

  function startResize(event) {
    event.preventDefault();
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', stopResizing);
    document.body.style.cursor = RESIZING_CURSOR;
    document.body.style.userSelect = 'none';
  }

  return { startResize };
}
