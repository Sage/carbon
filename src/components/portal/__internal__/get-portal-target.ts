/** Local destinations (for example nested menus) must stay within the context boundary. */
const getPortalTarget = (
  portalTarget?: HTMLElement,
  preferredTarget?: HTMLElement | null,
): HTMLElement => {
  if (
    preferredTarget &&
    (!portalTarget || portalTarget.contains(preferredTarget))
  ) {
    return preferredTarget;
  }
  return portalTarget ?? document.body;
};

export default getPortalTarget;
