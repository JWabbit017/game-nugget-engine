import { Instance } from "../init.js";
import g from "./generic.js";

export class View {
  events = {
    preConstruct: null,
    postConstruct: null,
    onDeconstruct: null,
    a: null,
    b: null,
    up: null,
    down: null,
    misc: null,
  };

  /**
   * @summary If a function expression is provided instead of an element, it's stored in this variable until this.build() calls it and puts the HTML in this.element
   */
  construct = null;
  /**
   * @summary The HTML Node in use by this View
   */
  element = null;

  static app = Instance;
  static appDisplay = View.app.display;
  static appControls = View.appDisplay.controls;

  options = {
    requiresParameter: false,
    isInternalView: false,
    returnsFunction: false,
  };

  constructor(
    construct = null,
    events = {
      preConstruct: null,
      postConstruct: null,
      onDeconstruct: null,
      a: null,
      b: null,
      up: null,
      down: null,
      misc: null,
    },
  ) {
    this.construct = construct ?? this?.HTML;

    if (events) this.events = events;
  }

  assignEvents(
    events = {
      preConstruct: null,
      postConstruct: null,
      onDeconstruct: null,
      a: null,
      b: null,
      up: null,
      down: null,
      misc: null,
    },
  ) {
    if (events) {
      this.events.preConstruct = events?.preConstruct ?? this?.preConstruct;
      this.events.postConstruct = events?.postConstruct ?? this?.postConstruct;
      this.events.onDeconstruct = events?.onDeconstruct ?? this?.onDeconstruct;
      this.events.a = events?.a ?? this?.a;
      this.events.b = events?.b ?? this?.b;
      this.events.up = events?.up ?? this?.up;
      this.events.down = events?.down ?? this?.down;
      this.events.misc = events?.misc ?? this?.miscEvent;
    }

    for (const event in events) {
      this.events[event] = events[event];
    }
  }

  static a() {

  }

  static b() {

  }

  static up() {

  }

  static down() {

  }

  async #awaitpreConstruct(event) {
    try {
      if (typeof event !== "function")
        throw "preConstructEvent was passed but is not a function";

      this.preConstructValue = await event();
    } catch (err) {
      g.catchToDebug("preConstruct", err);
      appDisplay.postView("error", ["preConstruct", err]);
    }
  }

  async build() {
    if (this.events.preConstruct) await this.#awaitpreConstruct(this.events.preConstruct);

    if (typeof this.construct === "function") {
      this.element = await this.construct();
    } else this.element = this.construct;

    return this.element ?? false;
  }

  appendEvents() {
    if (this.events.a)
      View.appControls.a.addEventListener("click", this.events.a);
    if (this.events.b)
      View.appControls.b.addEventListener("click", this.events.b);

    if (this.events.up)
      View.appControls.up.addEventListener("click", this.events.up);
    if (this.events.down)
      View.appControls.down.addEventListener("click", this.events.down);

    if (this.events.misc)
      document.addEventListener("keydown", (event) => {
        this.events.misc(event);
      });
  }

  removeEvents() {
    // Turns out removeEventListener doesn't really seem to care if the event exists or not, so I can leave out the null checks
    View.appControls.a.removeEventListener("click", this.events.a);
    View.appControls.b.removeEventListener("click", this.events.b);

    View.appControls.up.removeEventListener("click", this.events.up);
    View.appControls.down.removeEventListener("click", this.events.down);

    document.removeEventListener("keydown", (event) => {
      this.events.misc(event);
    });
  }

  deconstruct() {
    this.removeEvents();

    if (this.events.onDeconstruct) this.events.onDeconstruct();

    const nodeRemove = this.element?.remove;

    if (nodeRemove) this.element.remove();
    else
      document.querySelector(`#${Instance.display?.activeViewName}`)?.remove();

    Instance.logger.log(
      `View '${Instance.display?.activeViewName ?? ""}' deconstructed`,
    );
  }
}
