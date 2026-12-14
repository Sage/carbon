const getDOMRect = (width: number, height: number): DOMRect => ({
  width,
  height,
  top: 0,
  left: 0,
  bottom: 0,
  right: 0,
  x: 0,
  y: 0,
  toJSON: () => {},
});

let originalGetBoundingClientRect: Element["getBoundingClientRect"] | undefined;

const mockDOMRect = (
  width: number,
  height: number,
  elementIdentifier: string,
  attribute: "data-component" | "data-role" = "data-component",
) => {
  originalGetBoundingClientRect ??= Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = jest.fn(function (
    this: HTMLElement,
  ) {
    if (this.getAttribute(attribute) === elementIdentifier) {
      return getDOMRect(width, height);
    }
    return getDOMRect(0, 0);
  });
};

export const cleanupDOMRectMock = () => {
  if (originalGetBoundingClientRect) {
    Element.prototype.getBoundingClientRect = originalGetBoundingClientRect;
    originalGetBoundingClientRect = undefined;
  }
};

export default mockDOMRect;
