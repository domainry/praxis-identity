import { afterEach } from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", { url: "http://localhost" });

Object.defineProperties(globalThis, {
  window: { value: dom.window, configurable: true },
  document: { value: dom.window.document, configurable: true },
  navigator: { value: dom.window.navigator, configurable: true },
  HTMLElement: { value: dom.window.HTMLElement, configurable: true },
  Node: { value: dom.window.Node, configurable: true },
  NodeFilter: { value: dom.window.NodeFilter, configurable: true },
  Event: { value: dom.window.Event, configurable: true },
  EventTarget: { value: dom.window.EventTarget, configurable: true },
  CustomEvent: { value: dom.window.CustomEvent, configurable: true },
  FocusEvent: { value: dom.window.FocusEvent, configurable: true },
  KeyboardEvent: { value: dom.window.KeyboardEvent, configurable: true },
  MouseEvent: { value: dom.window.MouseEvent, configurable: true },
  PointerEvent: { value: dom.window.PointerEvent ?? dom.window.MouseEvent, configurable: true },
  MutationObserver: { value: dom.window.MutationObserver, configurable: true },
  getComputedStyle: { value: dom.window.getComputedStyle.bind(dom.window), configurable: true },
});

const { cleanup } = await import("@testing-library/react");

afterEach(() => cleanup());
