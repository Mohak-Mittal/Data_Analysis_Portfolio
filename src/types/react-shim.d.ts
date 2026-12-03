/**
 * Compact React type declarations used by `npm run typecheck`.
 * They cover the React surface this project uses. DOM attributes are intentionally loose.
 * To use the full official types: `npm i -D @types/react @types/react-dom` and delete this file.
 */
declare namespace React {
  type Key = string | number;
  type ReactNode = any;
  type ReactElement = any;
  type CSSProperties = Record<string, string | number | undefined>;
  type SVGAttributes<T = unknown> = Record<string, any> & { __t?: T };
  type ComponentType<P = any> = (props: P) => any;
  type FC<P = any> = ComponentType<P>;
  interface RefObject<T> { current: T }
}
declare module 'react' {
  export = React;
}
declare namespace React {
  function useState<T>(init: T | (() => T)): [T, (v: T | ((prev: T) => T)) => void];
  function useState<T = undefined>(): [T | undefined, (v: T | undefined) => void];
  function useEffect(fn: () => void | (() => void), deps?: readonly unknown[]): void;
  function useLayoutEffect(fn: () => void | (() => void), deps?: readonly unknown[]): void;
  function useRef<T>(init: T): RefObject<T>;
  function useRef<T>(init: T | null): RefObject<T | null>;
  function useMemo<T>(fn: () => T, deps: readonly unknown[]): T;
  function useCallback<T extends (...a: any[]) => any>(fn: T, deps: readonly unknown[]): T;
  function useId(): string;
  function lazy<P>(load: () => Promise<{ default: ComponentType<P> }>): ComponentType<P>;
  const Suspense: ComponentType<{ fallback?: ReactNode; children?: ReactNode }>;
  const StrictMode: ComponentType<{ children?: ReactNode }>;
  const Fragment: ComponentType<{ children?: ReactNode }>;
  class Component<P = any, S = any> {
    constructor(props: P);
    props: P;
    state: S;
    setState(s: Partial<S>): void;
  }
}
declare namespace JSX {
  type Element = any;
  type ElementType = any;
  interface ElementChildrenAttribute { children: {} }
  interface IntrinsicAttributes { key?: string | number | null }
  interface DomProps {
    [name: string]: any;
    onClick?: (e: any) => void;
    onChange?: (e: any) => void;
    onSubmit?: (e: any) => void;
    onKeyDown?: (e: any) => void;
    onPointerDown?: (e: any) => void;
    onPointerMove?: (e: any) => void;
    onPointerUp?: (e: any) => void;
    onPointerLeave?: (e: any) => void;
    onPointerEnter?: (e: any) => void;
    onPointerCancel?: (e: any) => void;
    onFocus?: (e: any) => void;
    onBlur?: (e: any) => void;
  }
  interface IntrinsicElements { [tag: string]: DomProps }
}
declare module 'react/jsx-runtime' {
  export namespace JSX {
    type Element = globalThis.JSX.Element;
    type ElementType = globalThis.JSX.ElementType;
    type ElementChildrenAttribute = globalThis.JSX.ElementChildrenAttribute;
    type IntrinsicAttributes = globalThis.JSX.IntrinsicAttributes;
    type IntrinsicElements = globalThis.JSX.IntrinsicElements;
  }
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}
declare module 'react-dom/client' {
  export function createRoot(el: Element): { render(node: any): void; unmount(): void };
}
