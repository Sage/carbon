import waitForOpacityTransition from "./wait-for-opacity-transition";

const makeAnimation = (
  finished: Promise<unknown>,
  transitionProperty = "opacity",
) => ({ transitionProperty, finished }) as unknown as Animation;

const makeNode = (...batches: Animation[][]) => {
  const getAnimations = jest.fn();
  batches.forEach((batch) => getAnimations.mockReturnValueOnce(batch));
  getAnimations.mockReturnValue([]);
  return { getAnimations } as unknown as HTMLElement;
};

afterEach(() => {
  jest.useRealTimers();
});

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

test("calls done immediately when there is no node", () => {
  const done = jest.fn();
  waitForOpacityTransition(null, done);
  expect(done).toHaveBeenCalledTimes(1);
});

test("falls back to a timer when getAnimations is unavailable", () => {
  jest.useFakeTimers();
  const done = jest.fn();
  waitForOpacityTransition({} as HTMLElement, done);
  jest.advanceTimersByTime(399);
  expect(done).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1);
  expect(done).toHaveBeenCalledTimes(1);
});

test("calls done when there are no opacity animations", async () => {
  const done = jest.fn();
  const node = makeNode([
    makeAnimation(Promise.resolve(), "transform"),
    { finished: Promise.resolve() } as unknown as Animation,
  ]);
  waitForOpacityTransition(node, done);
  await flush();
  expect(done).toHaveBeenCalledTimes(1);
});

test("waits for opacity animations to finish", async () => {
  const done = jest.fn();
  let finish: () => void = () => {};
  const node = makeNode([
    makeAnimation(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    ),
  ]);
  waitForOpacityTransition(node, done);
  await flush();
  expect(done).not.toHaveBeenCalled();
  finish();
  await flush();
  expect(done).toHaveBeenCalledTimes(1);
});

test("re-checks for animations started while waiting", async () => {
  const done = jest.fn();
  const node = makeNode(
    [makeAnimation(Promise.resolve())],
    [makeAnimation(Promise.resolve())],
  );
  waitForOpacityTransition(node, done);
  await flush();
  expect(node.getAnimations).toHaveBeenCalledTimes(3);
  expect(done).toHaveBeenCalledTimes(1);
});

test("treats a cancelled animation as finished", async () => {
  const done = jest.fn();
  const node = makeNode([
    makeAnimation(Promise.reject(new DOMException("cancelled", "AbortError"))),
  ]);
  waitForOpacityTransition(node, done);
  await flush();
  expect(done).toHaveBeenCalledTimes(1);
});

test("calls done and surfaces unexpected errors", async () => {
  const done = jest.fn();
  const node = makeNode([makeAnimation(Promise.reject(new Error("boom")))]);
  await expect(waitForOpacityTransition(node, done)).rejects.toThrow("boom");
  expect(done).toHaveBeenCalledTimes(1);
});
