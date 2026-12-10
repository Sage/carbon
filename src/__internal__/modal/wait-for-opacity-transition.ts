import {
  MODAL__ANIMATION_DELAY,
  MODAL__ANIMATION_DURATION,
} from "./modal.constants";

const getOpacityAnimations = (node: HTMLElement) =>
  node
    .getAnimations()
    .filter(
      (animation) =>
        "transitionProperty" in animation &&
        animation.transitionProperty === "opacity",
    );

const waitForOpacityAnimations = async (node: HTMLElement) => {
  let animations = getOpacityAnimations(node);

  // Animations can start while we wait (e.g. a replayed transition), so re-query until none are left
  while (animations.length) {
    await Promise.all(
      animations.map((animation) =>
        animation.finished.catch((error: unknown) => {
          // Cancelling (e.g. closing mid-entry) rejects finished with AbortError. That is not a failure, so ignore it and rethrow anything else
          if (!(error instanceof DOMException && error.name === "AbortError")) {
            throw error;
          }
        }),
      ),
    );
    animations = getOpacityAnimations(node);
  }
};

// CSSTransition calls this after applying the active class. Reading animations
// flushes styles, so the browser includes the transition's delay and duration.
const waitForOpacityTransition = async (
  node: HTMLElement | null,
  done: () => void,
): Promise<void> => {
  if (!node) {
    done();
    return;
  }

  if (typeof node.getAnimations !== "function") {
    // Web Animations API unavailable: fall back to the CSS delay + duration
    setTimeout(done, MODAL__ANIMATION_DELAY + MODAL__ANIMATION_DURATION);
    return;
  }

  try {
    await waitForOpacityAnimations(node);
  } finally {
    // done() always runs so the modal cannot get stuck; unexpected errors still surface
    done();
  }
};

export default waitForOpacityTransition;
