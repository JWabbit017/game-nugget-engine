import { Instance } from "../init.js";
import g from "./generic.js";

export default class DebugHandler {
  loc;

  constructor(place) {
    this.loc = place;

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "t" &&
        document.querySelector("#debug") === null &&
        Instance.display.currentView.id !== "terminal"
      ) {
        this.#createCommandInterface();
      }
    });
  }

  debugPresent() {
    return document.querySelector("#debug") === null ? false : true;
  }

  /**
   * @summary Creates a temporary debug message on the display.
   * @param {string} text The debug message.
   * @param {boolean} queue If this message is to be queued behind other debugs currently on page. Defaults to false.
   */
  createDebug(text, queue = false) {
    Instance.logger.log(`----DEBUG: ${text}`);

    if (Instance.optionEnabled("debugOutput")) {
      if (this.debugPresent() && queue) {
        const pingForDebug = setInterval(() => {
          if (!this.debugPresent()) {
            this.#postDebug(text);
            clearInterval(pingForDebug);
          }
        }, 100);
      } else {
        this.#postDebug(text);
      }
    }
  }

  #postDebug(text) {
    const debug = g.newElement("span", `<${text}>`);
    debug.setAttribute("id", "debug");
    debug.setAttribute("class", "display-filter");

    this.loc.appendChild(debug);

    setTimeout(() => {
      if (g.isValidObject(document.querySelector("#debug")))
        document.querySelector("#debug").remove();
    }, 1000);
  }

  debugPrompt(responseFunc) {
    if (!this.debugPresent()) this.#createCommandInterface(true, responseFunc);
  }

  #createCommandInterface(prompted = false, responseFunc = null) {
    const command = g.newElement("aside");
    command.setAttribute("id", "debug");
    command.setAttribute("class", "display-filter");

    const input = g.newElement("input");
    input.setAttribute("type", "text");
    input.setAttribute("autofocus", "true");

    const go = g.newElement("button", "GO");

    // Doing it this way because of some weird scope issue I can't be bothered to look into
    if (!prompted) {
      go.addEventListener("click", () => {
        this.#debugCommands(input.value ?? null);
        command.remove();
      });
    } else {
      go.addEventListener("click", () => {
        responseFunc(input.value ?? null);
        command.remove();
      });
    }

    command.appendChild(input);
    command.appendChild(go);

    this.loc.appendChild(command);
  }

  #debugCommands(input) {
    try {
      if (input !== "" && input !== null) {
        const goto = input.matchAll(/^(\w+)\s(\w+)(?:\s!(\w+))?/gi) ?? null;

        const results = [...goto][0];
        const commandName = results[1];
        const commandValue = results[2];
        const commandParameter = results[3];

        Instance.logger.log("Inline Terminal executed: " + goto);

        if (
          !Instance.optionEnabled("commandsEnabled") &&
          commandName !== "config"
        ) {
          return;
        }

        switch (commandName) {
          case "goto":
            this.#goto(commandValue, commandParameter);
            break;
          case "show":
            this.#show(commandValue, commandParameter);
            break;
          case "throw":
            throw commandValue;
          case "config":
            this.#config(commandValue, commandParameter);
            break;
          default:
            throw (
              "command " +
              commandName +
              " not recognised. Valid commands: [goto, show, throw, config]"
            );
        }
      }
    } catch (err) {
      g.catchToDebug("debugCommands", err);
      return;
    }
  }

  #goto(commandValue, commandParameter = null) {
    switch (commandValue) {
      case "pokemonList":
        Instance.display.postView(commandValue);
        setTimeout(() => {
          for (let i = 1; i < Number(commandParameter ?? 1); i++) {
            Instance.display.currentImport.down();
          }
        }, 600);
        break;
      default:
        Instance.display.postView(commandValue, commandParameter ?? null);
        break;
    }
  }

  #show(commandValue, commandParameter) {
    Instance.display.postView("error", [
      `${commandValue}${commandParameter !== undefined ? "." : ""}${
        commandParameter ?? ""
      }`,
      Instance.display[commandParameter] !== undefined
        ? Instance.display[commandValue][commandParameter]
        : Instance.display[commandValue],
    ]);
  }

  #config(commandValue, commandParameter) {
    Instance.setOption(commandValue, commandParameter);
    this.createDebug("set " + commandValue + " to " + commandParameter);
  }
}
