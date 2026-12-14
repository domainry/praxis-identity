import { afterEach } from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { url: "http://localhost" });

function ResizeObserverPolyfill() {}
ResizeObserverPolyfill.prototype.observe = () => {};
ResizeObserverPolyfill.prototype.unobserve = () => {};
ResizeObserverPolyfill.prototype.disconnect = () => {};

function PointerEventPolyfill(
  type: string,
  params: MouseEventInit & { pointerId?: number; pointerType?: string } = {},
) {
  const event = new dom.window.MouseEvent(type, params) as MouseEvent & {
    pointerId: number;
    pointerType: string;
  };
  Object.defineProperties(event, {
    pointerId: { value: params.pointerId ?? 1, configurable: true, enumerable: true, writable: true },
    pointerType: { value: params.pointerType ?? "mouse", configurable: true, enumerable: true, writable: true },
  });
  Object.setPrototypeOf(event, PointerEventPolyfill.prototype);
  return event;
}
PointerEventPolyfill.prototype = Object.create(dom.window.MouseEvent.prototype);
PointerEventPolyfill.prototype.constructor = PointerEventPolyfill;

if (!dom.window.Element.prototype.hasPointerCapture) {
  dom.window.Element.prototype.hasPointerCapture = () => false;
}
if (!dom.window.Element.prototype.setPointerCapture) {
  dom.window.Element.prototype.setPointerCapture = () => {};
}
if (!dom.window.Element.prototype.releasePointerCapture) {
  dom.window.Element.prototype.releasePointerCapture = () => {};
}
if (!dom.window.Element.prototype.scrollIntoView) {
  dom.window.Element.prototype.scrollIntoView = () => {};
}
if (!("ResizeObserver" in dom.window)) {
  Object.defineProperty(dom.window, "ResizeObserver", { value: ResizeObserverPolyfill, configurable: true });
}
if (!("PointerEvent" in dom.window)) {
  Object.defineProperty(dom.window, "PointerEvent", { value: PointerEventPolyfill, configurable: true });
}

Object.defineProperties(globalThis, {
  window: { value: dom.window, configurable: true },
  document: { value: dom.window.document, configurable: true },
  navigator: { value: dom.window.navigator, configurable: true },
  HTMLElement: { value: dom.window.HTMLElement, configurable: true },
  HTMLFormElement: { value: dom.window.HTMLFormElement, configurable: true },
  HTMLButtonElement: { value: dom.window.HTMLButtonElement, configurable: true },
  HTMLInputElement: { value: dom.window.HTMLInputElement, configurable: true },
  HTMLSelectElement: { value: dom.window.HTMLSelectElement, configurable: true },
  SVGElement: { value: dom.window.SVGElement, configurable: true },
  Element: { value: dom.window.Element, configurable: true },
  Node: { value: dom.window.Node, configurable: true },
  NodeFilter: { value: dom.window.NodeFilter, configurable: true },
  DocumentFragment: { value: dom.window.DocumentFragment, configurable: true },
  Event: { value: dom.window.Event, configurable: true },
  EventTarget: { value: dom.window.EventTarget, configurable: true },
  CustomEvent: { value: dom.window.CustomEvent, configurable: true },
  FocusEvent: { value: dom.window.FocusEvent, configurable: true },
  KeyboardEvent: { value: dom.window.KeyboardEvent, configurable: true },
  MouseEvent: { value: dom.window.MouseEvent, configurable: true },
  PointerEvent: { value: dom.window.PointerEvent ?? dom.window.MouseEvent, configurable: true },
  MutationObserver: { value: dom.window.MutationObserver, configurable: true },
  ResizeObserver: { value: ResizeObserverPolyfill, configurable: true },
  DOMRect: { value: dom.window.DOMRect ?? class DOMRect { constructor(public x = 0, public y = 0, public width = 0, public height = 0) {} }, configurable: true },
  getComputedStyle: { value: dom.window.getComputedStyle.bind(dom.window), configurable: true },
});

const { cleanup } = await import("@testing-library/react");

afterEach(() => cleanup());
