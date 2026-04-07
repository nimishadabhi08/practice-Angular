/**
 * This class offers utilities for parsing JSON objects or other types of data.
 * 
 * @author Marco Calderon
 */


export class ParsingUtils {
  /**
   * Parse all the JSON objects from the object properties.
   * This is a non recursive function.
   * 
   * @param obj is the object to check (non recursive)
   * @returns the modified object which contains the parsed JSON objects.
   */


  public static getMatches(string, regex, index) {
    index || (index = 1); // default to the first capturing group
    var matches = [];
    var match;
    while (match = regex.exec(string)) {
      matches.push(match[0]);
    }
    return matches;
  }

  public static unescapeHTML(htmlStr) {
    if (htmlStr != null && htmlStr != "") {
      try {
        var codeRegex = /<code>([\s\S]*?)<\/code>/g;

        // Get an array containing the first capturing group for every match
        var matches = this.getMatches(htmlStr, codeRegex, 1);
        if (matches && matches.length > 0) {
          for (var i = 0; i <= matches.length - 1; i++) {
            var replaceCode = matches[i].replace("<code>", "").replace("</code>", "");
            htmlStr = htmlStr.replace(matches[i], "<code>" + this.unescapeHTML(replaceCode) + "</code>");
          }
        }
      }
      catch (e) {
        return htmlStr;
      }

      return htmlStr;
    }

    return htmlStr;

  }

  public static escapeHTML(htmlStr) {
    if (htmlStr != null && htmlStr != "") {
      return htmlStr
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    return "";

  }

  public static unescapeumlauts(htmlStr) {
    if (htmlStr != null && htmlStr != "") {
      htmlStr = htmlStr.toString().replace(/&#228;/g, "ä");
      htmlStr = htmlStr.toString().replace(/&#246;/g, "ö");
      htmlStr = htmlStr.toString().replace(/&#252;/g, "ü");
      htmlStr = htmlStr.toString().replace(/&#223;/g, "ß");
      htmlStr = htmlStr.toString().replace(/&#196;/g, "Ä");
      htmlStr = htmlStr.toString().replace(/&#214;/g, "Ö");
      htmlStr = htmlStr.toString().replace(/&#220;/g, "Ü");

      htmlStr = htmlStr.toString().replace(/&#224;/g, "à");
      htmlStr = htmlStr.toString().replace(/&#232;/g, "è");
      htmlStr = htmlStr.toString().replace(/&#236;/g, "ì");
      htmlStr = htmlStr.toString().replace(/&#242;/g, "ò");
      htmlStr = htmlStr.toString().replace(/&#249;/g, "ù");
      htmlStr = htmlStr.toString().replace(/&#192;/g, "À");
      htmlStr = htmlStr.toString().replace(/&#200;/g, "È");
      htmlStr = htmlStr.toString().replace(/&#204;/g, "Ì");
      htmlStr = htmlStr.toString().replace(/&#210;/g, "Ò");
      htmlStr = htmlStr.toString().replace(/&#217;/g, "Ù");
      htmlStr = htmlStr.toString().replace(/&#225;/g, "á");
      htmlStr = htmlStr.toString().replace(/&#233;/g, "é");
      htmlStr = htmlStr.toString().replace(/&#237;/g, "í");
      htmlStr = htmlStr.toString().replace(/&#243;/g, "ó");
      htmlStr = htmlStr.toString().replace(/&#250;/g, "ú");
      htmlStr = htmlStr.toString().replace(/&#253;/g, "ý");
      htmlStr = htmlStr.toString().replace(/&#193;/g, "Á");
      htmlStr = htmlStr.toString().replace(/&#201;/g, "É");
      htmlStr = htmlStr.toString().replace(/&#205;/g, "Í");
      htmlStr = htmlStr.toString().replace(/&#211;/g, "Ó");

      htmlStr = htmlStr.toString().replace(/&#218;/g, "Ú");
      htmlStr = htmlStr.toString().replace(/&#221;/g, "Ý");
      htmlStr = htmlStr.toString().replace(/&#226;/g, "â");
      htmlStr = htmlStr.toString().replace(/&#234;/g, "ê");
      htmlStr = htmlStr.toString().replace(/&#238;/g, "î");
      htmlStr = htmlStr.toString().replace(/&#244;/g, "ô");
      htmlStr = htmlStr.toString().replace(/&#251;/g, "û");
      htmlStr = htmlStr.toString().replace(/&#194;/g, "Â");
      htmlStr = htmlStr.toString().replace(/&#202;/g, "Ê");
      htmlStr = htmlStr.toString().replace(/&#206;/g, "Î");
      htmlStr = htmlStr.toString().replace(/&#212;/g, "Ô");
      htmlStr = htmlStr.toString().replace(/&#219;/g, "Û");
      htmlStr = htmlStr.toString().replace(/&#227;/g, "ã");
      htmlStr = htmlStr.toString().replace(/&#241;/g, "ñ");
      htmlStr = htmlStr.toString().replace(/&#245;/g, "õ");
      htmlStr = htmlStr.toString().replace(/&#195;/g, "Ã");
      htmlStr = htmlStr.toString().replace(/&#209;/g, "Ñ");
      htmlStr = htmlStr.toString().replace(/&#213;/g, "Õ");

      htmlStr = htmlStr.toString().replace(/&#235;/g, "ë");
      htmlStr = htmlStr.toString().replace(/&#239;/g, "ï");

      htmlStr = htmlStr.toString().replace(/&#255;/g, "ÿ");

      htmlStr = htmlStr.toString().replace(/&#203;/g, "Ë");
      htmlStr = htmlStr.toString().replace(/&#207;/g, "Ï");

      htmlStr = htmlStr.toString().replace(/&#376;/g, "Ÿ");
      htmlStr = htmlStr.toString().replace(/&#229;/g, "å");
      htmlStr = htmlStr.toString().replace(/&#197;/g, "Å");

      htmlStr = htmlStr.toString().replace(/&#230;/g, "æ");
      htmlStr = htmlStr.toString().replace(/&#198;/g, "Æ");
      htmlStr = htmlStr.toString().replace(/&#339;/g, "œ");
      htmlStr = htmlStr.toString().replace(/&#338;/g, "Œ");
      htmlStr = htmlStr.toString().replace(/&#231;/g, "ç");
      htmlStr = htmlStr.toString().replace(/&#199;/g, "Ç");
      htmlStr = htmlStr.toString().replace(/&#240;/g, "ð");
      htmlStr = htmlStr.toString().replace(/&#208;/g, "Ð");
      htmlStr = htmlStr.toString().replace(/&#248;/g, "ø");
      htmlStr = htmlStr.toString().replace(/&#216;/g, "Ø");
      htmlStr = htmlStr.toString().replace(/&#191;/g, "¿");
      htmlStr = htmlStr.toString().replace(/&#161;/g, "¡");
      return htmlStr;
    }

    return htmlStr;

  }

  public static parseJsonObjects(obj: any) {
    if (!obj) {
      return {};
    }
    var self = this;
    if (typeof obj === 'string') {
      // Remove any invalid character in the JSON string
      // This will prevent any unwanted issues related mostly for user entered text.
      obj = obj.replace(/\ufffd/gu, '');
      obj = obj.replace(/\u0001/gu, '');
      obj = obj.replace(/[\u0000-\u0008|\u000E-\u001F|\u007F-\u00A0|\uFFF0-\uFFFF|\u000B-\u000C]+/g, '');

      var handleProperties = function (objJson) {
        for (let key in objJson) {
          // checking if it's nested
          if (objJson.hasOwnProperty(key) && (typeof objJson[key] === "object")) {
            handleProperties(objJson[key])
          } else {
            //console.log(key);
            var arrayKeys = ["notes",
              "Notes",
              "NewValue",
              "OldValue",
              "RevisionText",
              "Description",
              "description",
              "Doc",
              "KB",
              "ciNotes",
              "CINotes"
            ]

            if (arrayKeys.includes(key)) {
              objJson[key] = self.unescapeHTML(objJson[key]);
            }

            if (key == "description" || key == "Description" || key == "ciDescription")
              objJson[key] = ParsingUtils.unescapeumlauts(objJson[key]);

            if (key == "notebit") {
              // For cloud we have notebit but in entire project we used NoteBit so due to that Popup notes does not working.
              // So instead of change in entire project. Change it here.
              objJson["NoteBit"] = objJson[key];
              delete objJson[key];

            }
          }
        }
      }

      var jsonObj = JSON.parse(obj);
      handleProperties(jsonObj);
      return jsonObj;

    }

    const keys = Object.keys(obj);
    for (const k of keys) {
      if (this.isJsonObjectOrArray(obj[k])) {
        obj[k] = JSON.parse(obj[k]);
      }
    }

    return obj;
  }

  /**
   * Parse all the JSON objects from the object properties.
   * This is the recursive version of {@link ParsingUtils.parseJsonObjects}
   * 
   * @param obj is the object to check (non recursive)
   */
  public static parseAllJsonObjects(obj: any) {
    // Remove any invalid character in the JSON string
    // This will prevent any unwanted issues related mostly for user entered text.
    obj = obj.replace(/\ufffd/gu, '');
    obj = obj.replace(/\u0001/gu, '');

    const parsedObj = JSON.parse(obj);

    if (!parsedObj || typeof parsedObj !== 'object') {
      return;
    }

    if (Array.isArray(obj)) {

    }
    else {
      const keys = Object.keys(obj);
      for (const k of keys) {
        if (this.isJsonObjectOrArray(obj[k])) {
          obj[k] = this.parseAllJsonObjects(obj[k]);
        }
      }
    }
  }

  /**
   * Checks whether a string contains a form of a JSON object.
   * 
   * @param str is the string to check
   * @returns true if it is an object, otherwise false.
   */
  public static isJsonObjectOrArray(str: string) {
    try {
      const obj = JSON.parse(str);
      return typeof obj === 'object';
    }
    catch (err) {
      return false;
    }
  }

  /**
   * Cleans up a string to avoid saving invalid characters into the endpoint.
   * 
   * This will prevent further errors while trying to parse into JSON objects, since
   * the parser will error out when a non-printable character is present on the data.
   * 
   * @param str is the string to be cleaned up
   * 
   * @returns a clean up version of the string.
   */
  public static cleanUp(str: string) {
    if (!str) {
      return '';
    }

    let cleaned = str;

    if (typeof str as any !== 'string') {
      cleaned = str.toString();
    }

    // This regular expression includes some non printable characters. If more should be added (according to the language set)
    // they can be included here. See https://unicode-table.com for a complete reference of unicode characters.
    cleaned = cleaned.replace(/[\u0000-\u0008|\u000E-\u001F|\u007F-\u00A0|\uFFF0-\uFFFF|\u000B-\u000C]+/g, '');
    return cleaned;
  }

  public static escapeUnicode(str: string) {

  }

  public static unescapeUnicode(str: string) {

  }
}
