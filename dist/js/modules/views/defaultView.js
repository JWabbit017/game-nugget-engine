import { Instance } from "../../init.js";
import g from "../generic.js";
import { View } from "../viewTemplate.js";

class DefaultView extends View {
  static selectedMenuItem = 1;

  constructor() {
    super(DefaultView.HTML, {
      postConstruct: DefaultView.applyArrow,
      a: DefaultView.requestParameterForView,
      up: DefaultView.menuUp,
      down: DefaultView.menuDown,
    });
  }

  static requestParameterForView() {
    Instance.debugHandler.debugPrompt(DefaultView.gotoSelected);
  }

  static getTarget() {
    const thisLocation = document
      .querySelector(".activeMenuItem")
      .getAttribute("data-location");
    return thisLocation;
  }

  static menuUp() {
    if (DefaultView.selectedMenuItem > 1) DefaultView.selectedMenuItem--;
    DefaultView.moveMenu();
  }

  static gotoSelected(value) {
    Instance.display.postView(DefaultView.getTarget(), value);
  }

  static menuDown() {
    if (DefaultView.selectedMenuItem < Instance.views.length)
      DefaultView.selectedMenuItem++;
    DefaultView.moveMenu();
  }

  static moveMenu() {
    Instance.debugHandler.createDebug("menu " + DefaultView.selectedMenuItem);
    DefaultView.applyArrow();
  }

  static applyArrow() {
    document.querySelector(".activeMenuItem")?.removeAttribute("class");
    document
      .querySelector(
        `#defaultView li:nth-of-type(${DefaultView.selectedMenuItem})`,
      )
      ?.setAttribute("class", "activeMenuItem");
  }

  static HTML() {
    const menu = g.newElement("div");
    menu.setAttribute("id", "defaultView");
    menu.setAttribute("class", "display-filter");

    const title = g.newElement("h2", "GNE v0.6.3");

    const list = g.newElement("ul");

    for (const view of Instance.views) {
      if (Instance.views.includes(view)) {
        const el = g.newElement("li", view);
        el.setAttribute("data-location", view);

        list.appendChild(el);
      }
    }

    menu.appendChild(title);
    menu.appendChild(list);

    return menu;
  }
}

export default new DefaultView();
