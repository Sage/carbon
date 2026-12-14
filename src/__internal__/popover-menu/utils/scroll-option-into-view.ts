/** Reveal an option within its menu's scrolling list, including grouped options. */
const scrollOptionIntoView = (option?: HTMLElement | null) => {
  // Headings contain unbounded listboxes; the enclosing menu owns scrolling.
  // Starting at the nearest wrapper also keeps nested menus independent.
  const list = option
    ?.closest('[data-component="scroll-wrapper"]')
    ?.querySelector<HTMLElement>(':scope > [role="listbox"]');
  if (!option || !list) return;

  const bounds = list.getBoundingClientRect();
  const item = option.getBoundingClientRect();
  const top = bounds.top + list.clientTop;
  const bottom = top + list.clientHeight;
  const above = item.top - top;
  const below = item.bottom - bottom;

  // Leave visible options alone, including tall options spanning the viewport.
  // Otherwise reveal the nearest edge, matching scrollIntoView's "nearest".
  if (above < 0 && below < 0) {
    list.scrollTop += Math.max(above, below);
  } else if (above > 0 && below > 0) {
    list.scrollTop += Math.min(above, below);
  }
};

export default scrollOptionIntoView;
