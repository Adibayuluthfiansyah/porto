export function trackSections(
  article: HTMLElement,
  sections: HTMLElement[],
  select: (id: string) => void,
  progress?: HTMLProgressElement,
) {
  let frame = 0;
  let current = "";
  let margin = 0;

  function update() {
    frame = 0;
    const rect = article.getBoundingClientRect();
    const end = rect.bottom <= innerHeight + 1 && rect.top < 0;
    const active = end ? sections.at(-1) : sections.findLast(
      section => section.getBoundingClientRect().top <= margin + 2,
    );
    const id = active?.id ?? "";
    if (current !== id) {
      current = id;
      select(id);
    }
    if (progress) {
      progress.value = rect.height <= innerHeight ? 1 :
        Math.max(0, Math.min(1, -rect.top / (rect.height - innerHeight)));
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function measure() {
    margin = parseFloat(getComputedStyle(article).scrollMarginTop) || 0;
    schedule();
  }
  const resize = new ResizeObserver(measure);
  resize.observe(article);
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", schedule, { passive: true });
  measure();
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    window.removeEventListener("resize", measure);
    window.removeEventListener("scroll", schedule);
  };
}
