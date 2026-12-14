import mockDOMRect, { cleanupDOMRectMock } from "./mock-dom-rect";

afterEach(cleanupDOMRectMock);

test("matches data-component by default", () => {
  const component = document.createElement("div");
  component.setAttribute("data-component", "anchor");
  const role = document.createElement("div");
  role.setAttribute("data-role", "anchor");

  mockDOMRect(240, 40, "anchor");

  expect(component.getBoundingClientRect()).toMatchObject({
    width: 240,
    height: 40,
  });
  expect(role.getBoundingClientRect()).toMatchObject({ width: 0, height: 0 });
});

test("matches data-role when requested", () => {
  const component = document.createElement("div");
  component.setAttribute("data-component", "anchor");
  const role = document.createElement("div");
  role.setAttribute("data-role", "anchor");

  mockDOMRect(240, 40, "anchor", "data-role");

  expect(role.getBoundingClientRect()).toMatchObject({
    width: 240,
    height: 40,
  });
  expect(component.getBoundingClientRect()).toMatchObject({
    width: 0,
    height: 0,
  });
});

test("restores the original method after repeated mock setup", () => {
  const original = Element.prototype.getBoundingClientRect;
  mockDOMRect(240, 40, "anchor");
  mockDOMRect(320, 60, "anchor");

  cleanupDOMRectMock();

  expect(Element.prototype.getBoundingClientRect).toBe(original);
});
