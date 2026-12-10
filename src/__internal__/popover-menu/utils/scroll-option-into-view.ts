/** Reveal an option without scrolling any ancestors of its listbox. */
const scrollOptionIntoView = (option?: HTMLElement | null) => {
  const list = option?.closest<HTMLElement>('[role="listbox"]');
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
