/** Defines [name] once: the same file loads both as the panel's module and as an extra script on every page. */
export function define(name: string, ctor: CustomElementConstructor): void {
  if (!customElements.get(name)) customElements.define(name, ctor);
}
