import { Instance } from "../init.js";

export default class g {
  /**
   * @param {any} input
   * @returns {boolean} True if input is not null and not undefined, else returns false.
   */
  static isValidObject(input) {
    if (input !== undefined && input !== null) {
      return true;
    }
    return false;
  }

  static isValidNumber(input) {
    if (!isNaN(input) && isFinite(input)) {
      return true;
    }
    return false;
  }

  /**
   * @param {string} el The name of the element to create.
   * @param {string} content The text content to append if applicable.
   * @returns {Node}
   */
  static newElement(el, content = null) {
    const newEl = document.createElement(el);
    content !== null ? newEl.append(document.createTextNode(content)) : false;

    return this.isValidObject(newEl) ? newEl : false;
  }

  /**
   * @summary Applies in-engine exception handling to an Error.
   * @param {string} funcName The name of the function where the exception originated.
   * @param {Error} err The full error passed to the catch block.
   */
  static catchToDebug(funcName, err) {
    Instance.debugHandler.createDebug(funcName + " error");
    Instance.display.lastError = err;
  }

  /**
   * @summary Makes a fetch request to a given address
   * @param {string} address JSON-serving endpoint to make the request to
   * @param {string} fetchMethod HTTPS request method to use. Defaults to GET
   * @returns {Promise<object>} Promise containing response data
   */
  static async Request(address, fetchMethod = "GET") {
    try {
      const response = await fetch(address, { method: fetchMethod });
      const data = await response.json();
      if (data !== undefined) {
        return data;
      } else {
        throw new Error("Response is undefined");
      }
    } catch (err) {
      Instance.display.postView("error", ["NETWORKING", err]);
      console.error(err);
    }
  }
}
