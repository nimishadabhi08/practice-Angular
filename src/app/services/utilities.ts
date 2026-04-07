
import { ElementRef, Injectable, OnDestroy } from '@angular/core';
import { HttpResponseBase, HttpResponse, HttpErrorResponse, HttpClient } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { KEYS } from './keys';

import FroalaEditor from 'froala-editor';
import { ToastrService } from 'ngx-toastr';
import { Tab } from '../shared/models/tab.model';
import { TabName } from '../shared/models/enums/tab-name.enumt';
import { ObjectType } from '../shared/models/enums/object-type.enum';
import { GlobalConstants } from '../core/helpers/global-constants';
import { TranslateService } from '@ngx-translate/core';
import { Subject, Subscription } from 'rxjs';
import { GeneralDisabledFeatures } from '../shared/models/enums/general-disabled-features.enum';
import { ParsingUtils } from '../portal/utils/parsing.utils';
import { Helpers } from '../core/helpers/customHelpers';
import { SharedServiceForEditor } from '../services/shared.service';
import { Table } from 'primeng/table';
import { DateFormatService } from './date-format.service';
import { merge } from 'lodash';

declare let jQuery: any;
declare let moment: any;
@Injectable()
export class Utilities implements OnDestroy {
  public static readonly captionAndMessageSeparator = ':';
  public static readonly noNetworkMessageCaption = 'No Network';
  public static readonly noNetworkMessageDetail = 'The server cannot be reached';
  public static readonly accessDeniedMessageCaption = 'Access Denied!';
  public static readonly accessDeniedMessageDetail = '';
  public static IsIEorEdge: boolean = /msie\s|trident\/|edge\//i.test(window.navigator.userAgent);
  public static IsCrome: boolean = (/Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor)) ||
    (navigator.userAgent.match('CriOS') !== null);

  APIKey: any = "AIzaSyCqOQ6G-36kedPuGjImasNKnUpho9eA_RA";
  CX: any = "0515553f602b632f8"

  public static cookies = {
    getItem: (sKey) => {
      return decodeURIComponent(
        document.cookie.replace(
          new RegExp('(?:(?:^|.*;)\\s*' + encodeURIComponent(sKey).replace(/[\-\.\+\*]/g, '\\$&') + '\\s*\\=\\s*([^;]*).*$)|^.*$'), '$1'))
        || null;
    },
    setItem: (sKey, sValue, vEnd, sPath, sDomain, bSecure) => {
      if (!sKey || /^(?:expires|max\-age|path|domain|secure)$/i.test(sKey)) {
        return false;
      }

      let sExpires = '';

      if (vEnd) {
        switch (vEnd.constructor) {
          case Number:
            sExpires = vEnd === Infinity ? '; expires=Fri, 31 Dec 9999 23:59:59 GMT' : '; max-age=' + vEnd;
            break;
          case String:
            sExpires = '; expires=' + vEnd;
            break;
          case Date:
            sExpires = '; expires=' + vEnd.toUTCString();
            break;
        }
      }

      document.cookie =
        encodeURIComponent(sKey) + '=' + encodeURIComponent(sValue) + sExpires + (sDomain ? '; domain=' + sDomain : '')
        + (sPath ? '; path=' + sPath : '') + (bSecure ? '; secure' : '');
      return true;
    },
    removeItem: (sKey, sPath, sDomain) => {
      if (!sKey) {
        return false;
      }
      document.cookie = encodeURIComponent(sKey) + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT' + (sDomain ? '; domain=' + sDomain : '')
        + (sPath ? '; path=' + sPath : '');
      return true;
    },
    hasItem: (sKey) => {
      return (new RegExp('(?:^|;\\s*)' + encodeURIComponent(sKey).replace(/[\-\.\+\*]/g, '\\$&') + '\\s*\\=')).test(document.cookie);
    },
    keys: () => {
      const aKeys = document.cookie.replace(/((?:^|\s*;)[^\=]+)(?=;|$)|^\s*|\s*(?:\=[^;]*)?(?:\1|$)/g, '').split(/\s*(?:\=[^;]*)?;\s*/);
      for (let nIdx = 0; nIdx < aKeys.length; nIdx++) { aKeys[nIdx] = decodeURIComponent(aKeys[nIdx]); }
      return aKeys;
    }
  };

  CurrentDate: any;
  historyDropdown: any[] = [];
  userList: any[] = [];
  user: any;

  private uploadingFile: boolean = false;
  private subscriptions = new Subscription();


  fullScreen: boolean = false;

  private componentMethodCallSource = new Subject<any>();

  // Observable string streams
  componentMethodCalled$ = this.componentMethodCallSource.asObservable();


  moment = moment;
  public dateFormatForMoment: string;

  constructor(
    private datePipe: DatePipe,
    protected helpers: Helpers,
    private _toastrService: ToastrService,
    private _translate: TranslateService,
    private _shared: SharedServiceForEditor,
    private _dateFormatService: DateFormatService
  ) {
    this.user = localStorage.getItem('current_user') != '' ? JSON.parse(localStorage.getItem('current_user')) : '';
    FroalaEditor.DefineIconTemplate('code_icon', '<i class="fa fa-code" style="font-size:20px"></i>');
    FroalaEditor.DefineIconTemplate('portal_icon', '<img style="width:20px" src="assets/images/icon.png">');
    FroalaEditor.DefineIconTemplate('full_screen', '<a data-full="false" style="margin-top: 5px;padding: 2px;height: 30px;color: inherit;float:right;" class="itportal_fullscreen btn btn-default btn-fab">Full Screen</a>');
    FroalaEditor.DefineIconTemplate('change_mode', '<i class="fa-solid fa-gamepad-modern itportal_changeMode" style="font-size:20px;display:none;"></i>');
    FroalaEditor.DefineIcon('code', {
      NAME: 'code',
      template: 'code_icon'
    });

    FroalaEditor.DefineIcon('portal', {
      NAME: 'portal',
      template: 'portal_icon'
    });

    FroalaEditor.RegisterCommand('insert_code', {
      title: 'Insert Code',
      icon: 'code',
      focus: true,
      undo: true,
      refreshAfterCallback: true,
      callback: function () {
        let output = prompt("Output");
        if (output) {
          this.events.focus();
          this.html.insert(`<pre><code>${ParsingUtils.escapeHTML(output)}</code></pre><p></p>`, true);
        }
      }
    });

    FroalaEditor.RegisterCommand('insert_portal_link', {
      title: 'Insert Portal Link',
      icon: 'portal',
      focus: true,
      undo: false,
      refreshAfterCallback: false,
      callback: function () {
        GlobalConstants.isPortalLinkModalModalOpen = true;
        jQuery("#searchPortalModal").show();
        jQuery('#searchPortalModal').appendTo('body').css({
          'display': 'block',
          'z-index': 1060
        });
      }
    });

    FroalaEditor.RegisterCommand('portal_fullscreen', {
      title: 'Full Screen',
      icon: 'portal_fullscreen',
      focus: true,
      undo: false,
      refreshAfterCallback: false,
      callback: function () {
        _shared.sendEditorFullScreenMessage("fullscreen");
      }
    });

    FroalaEditor.RegisterCommand('portal_change_mode', {
      title: 'Change Mode',
      icon: 'portal_change_mode',
      focus: true,
      undo: false,
      refreshAfterCallback: false,
      callback: function () {
        GlobalConstants.isChangeModeModalOpen = true;
        jQuery("#changePortalModal").show();
      }
    });

    FroalaEditor.DefineIcon('portal_fullscreen', {
      NAME: 'Portal Full Screen',
      template: 'full_screen',
    });


    FroalaEditor.DefineIcon('portal_change_mode', {
      NAME: 'Change Mode',
      template: 'change_mode',
    });

    this.getDateTimeFormat();

  }

  ngOnDestroy() {

  }

  public static timeoutList() {
    return [
      { id: 20, value: 'Idle Timeout: 20 Minutes (System Default)', order: 1 },
      { id: 5, value: 'Idle Timeout: 5 Minutes', order: 1 },
      { id: 15, value: 'Idle Timeout: 15 Minutes', order: 15 },
      { id: 30, value: 'Idle Timeout: 30 Minutes', order: 30 },
      { id: 45, value: 'Idle Timeout: 45 Minutes', order: 45 },
      { id: 60, value: 'Idle Timeout: 1 Hours', order: 60 },
      { id: 120, value: 'Idle Timeout: 2 Hours', order: 120 },
      { id: 240, value: 'Idle Timeout: 4 Hours', order: 240 },
      { id: 480, value: 'Idle Timeout: 8 Hours', order: 480 },
    ];
  }

  public static getHttpResponseMessage(data: HttpResponseBase | any): string[] {

    const responses: string[] = [];

    if (data instanceof HttpResponseBase) {

      if (this.checkNoNetwork(data)) {
        responses.push(`${this.noNetworkMessageCaption}${this.captionAndMessageSeparator} ${this.noNetworkMessageDetail}`);
      } else {
        const responseObject = this.getResponseBody(data);

        if (responseObject && (typeof responseObject === 'object' || responseObject instanceof Object)) {

          for (const key in responseObject) {
            if (key)
              responses.push(`${key}${this.captionAndMessageSeparator} ${responseObject[key]}`);
            else if (responseObject[key])
              responses.push(responseObject[key].toString());
          }
        }
      }

      if (!responses.length && this.getResponseBody(data))
        responses.push(`${data.statusText}: ${this.getResponseBody(data).toString()}`);
    }

    if (!responses.length)
      responses.push(data.toString());

    if (this.checkAccessDenied(data))
      responses.splice(0, 0, `${this.accessDeniedMessageCaption}${this.captionAndMessageSeparator} ${this.accessDeniedMessageDetail}`);


    return responses;
  }

  public static RedirectBack() {
    window.history.back();
  }

  public static copyToClipboard(value: string) {
    const copiedBox = document.createElement('textarea');
    copiedBox.style.position = 'fixed';
    copiedBox.style.left = '0';
    copiedBox.style.top = '0';
    copiedBox.style.opacity = '0';
    copiedBox.value = value;
    document.body.appendChild(copiedBox);
    copiedBox.focus();
    copiedBox.select();
    document.execCommand('copy');
    document.body.removeChild(copiedBox);
  }

  // tslint:disable-next-line: max-line-length
  public static findHttpResponseMessage(messageToFind: string, data: HttpResponse<any> | any, seachInCaptionOnly = true, includeCaptionInResult = false): string {

    const searchString = messageToFind.toLowerCase();
    const httpMessages = this.getHttpResponseMessage(data);

    for (const message of httpMessages) {
      const fullMessage = Utilities.splitInTwo(message, this.captionAndMessageSeparator);

      if (fullMessage.firstPart && fullMessage.firstPart.toLowerCase().indexOf(searchString) != -1) {
        return includeCaptionInResult ? message : fullMessage.secondPart || fullMessage.firstPart;
      }
    }

    if (!seachInCaptionOnly) {
      for (const message of httpMessages) {

        if (message.toLowerCase().indexOf(searchString) != -1) {
          if (includeCaptionInResult) {
            return message;
          } else {
            const fullMessage = Utilities.splitInTwo(message, this.captionAndMessageSeparator);
            return fullMessage.secondPart || fullMessage.firstPart;
          }
        }
      }
    }

    return null;
  }

  public static ErrorDetail(summary: string, error: any): any {

    let sessionExpire: boolean = false;
    let errorMessage: string = 'Something went wrong. Please try again.';

    const findHttpResponseMessage = Utilities.findHttpResponseMessage('error_description', error);
    // let httpMessages = this.getHttpResponseMessage(error);
    if (error == null) { } else if (this.IsUsernameNullError(error))
      sessionExpire = true;
    else if (findHttpResponseMessage)
      errorMessage = findHttpResponseMessage;
    else if (error.error.error) {
      if (error.error.error.message)
        errorMessage = error.error.error.message;
      else
        errorMessage = error.error.error;
    } else if (error.error) {
      if (error.error.message)
        errorMessage = error.error.message;
      else
        errorMessage = error.error;
    } else
      errorMessage = error.statusText + ' ' + error.status;

    return { summary: summary, errorMessage: errorMessage, sessionExpire: sessionExpire };
  }

  public static IsUsernameNullError(error: any): boolean {

    let IsUsernameNull: boolean = false;
    const __error: any = error;
    try {

      if (__error.error.error) {
        if (__error.error.error.message) {
          IsUsernameNull = this.IsSessionEndError(__error.error.error.message);
          if (IsUsernameNull) return IsUsernameNull;
        }
        IsUsernameNull = this.IsSessionEndError(__error.error.error);
        if (IsUsernameNull) return IsUsernameNull;
      }
      if (__error.error) {
        if (__error.error.message) {
          IsUsernameNull = this.IsSessionEndError(__error.error.message);
          if (IsUsernameNull) return IsUsernameNull;
        }
        IsUsernameNull = this.IsSessionEndError(__error.error);
        if (IsUsernameNull) return IsUsernameNull;
      }
      if (__error.message) {
        IsUsernameNull = this.IsSessionEndError(__error.message);
        if (IsUsernameNull) return IsUsernameNull;
      }
    } catch (err) { }
    return IsUsernameNull;
  }

  public static IsSessionEndError(error: string): boolean {
    const NullObject: string = 'object reference not set to an instance of an object.';
    const NullValue: string = 'value cannot be null';
    const NullIdentity: string = 'parameter name: username';

    try {
      if (error.toLowerCase().includes(NullObject)) return true;
    } catch (err) { }
    try {
      if (error.toLowerCase().includes(NullValue)) return true;
    } catch (err) { }
    try {
      if (error.toLowerCase().includes(NullIdentity)) return true;
    } catch (err) { }
    return false;
  }

  public static getResponseBody(response: HttpResponseBase) {
    if (response instanceof HttpResponse)
      return response.body;

    if (response instanceof HttpErrorResponse)
      return response.error || response.message || response.statusText;
  }

  public static checkNoNetwork(response: HttpResponseBase) {
    if (response instanceof HttpResponseBase) {
      return response.status == 0;
    }

    return false;
  }

  public static checkAccessDenied(response: HttpResponseBase) {
    if (response instanceof HttpResponseBase) {
      return response.status == 403;
    }

    return false;
  }

  public static checkNotFound(response: HttpResponseBase) {
    if (response instanceof HttpResponseBase) {
      return response.status == 404;
    }

    return false;
  }

  public static checkIsLocalHost(url: string, base?: string) {
    if (url) {
      const location = new URL(url, base);
      return location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    }

    return false;
  }

  public static getQueryParamsFromString(paramString: string) {

    if (!paramString)
      return null;

    const params: { [key: string]: string } = {};

    for (const param of paramString.split('&')) {
      const keyValue = Utilities.splitInTwo(param, '=');
      params[keyValue.firstPart] = keyValue.secondPart;
    }

    return params;
  }

  public static splitInTwo(text: string, separator: string): { firstPart: string, secondPart: string } {
    const separatorIndex = text.indexOf(separator);

    if (separatorIndex == -1)
      return { firstPart: text, secondPart: null };

    const part1 = text.substr(0, separatorIndex).trim();
    const part2 = text.substr(separatorIndex + 1).trim();

    return { firstPart: part1, secondPart: part2 };
  }

  public static safeStringify(object) {

    let result: string;

    try {
      result = JSON.stringify(object);
      return result;
    } catch (error) {

    }

    const simpleObject = {};

    for (const prop in object) {
      if (!object.hasOwnProperty(prop)) {
        continue;
      }
      if (typeof (object[prop]) == 'object') {
        continue;
      }
      if (typeof (object[prop]) == 'function') {
        continue;
      }
      simpleObject[prop] = object[prop];
    }

    result = '[***Sanitized Object***]: ' + JSON.stringify(simpleObject);

    return result;
  }

  public static JSonTryParse(value: string) {
    try {
      return JSON.parse(value);
    } catch (e) {
      if (value === 'undefined')
        return void 0;

      return value;
    }
  }

  public static TestIsObjectEmpty(obj: any) {
    for (const prop in obj) {
      if (obj.hasOwnProperty(prop)) {
        return false;
      }
    }

    return true;
  }

  public static TestIsUndefined(value: any) {
    return typeof value === 'undefined';
  }

  public static TestIsString(value: any) {
    return typeof value === 'string' || value instanceof String;
  }

  public static capitalizeFirstLetter(text: string) {
    if (text)
      return text.charAt(0).toUpperCase() + text.slice(1);
    else
      return text;
  }

  public static toTitleCase(text: string) {
    return text.replace(/\w\S*/g, (subString) => {
      return subString.charAt(0).toUpperCase() + subString.substr(1).toLowerCase();
    });
  }

  public static toLowerCase(items: string);
  // tslint:disable-next-line: unified-signatures
  public static toLowerCase(items: string[]);
  public static toLowerCase(items: any): string | string[] {

    if (items instanceof Array) {
      const loweredRoles: string[] = [];

      for (let i = 0; i < items.length; i++) {
        loweredRoles[i] = items[i].toLowerCase();
      }

      return loweredRoles;
    } else if (typeof items === 'string' || items instanceof String) {
      return items.toLowerCase();
    }
  }

  public static uniqueId() {
    return this.randomNumber(1000000, 9000000).toString();
  }

  public static randomNumber(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  public static baseUrl() {
    let base = '';

    if (window.location.origin)
      base = window.location.origin;
    else
      base = window.location.protocol + '//' + window.location.hostname + (window.location.port ? ':' + window.location.port : '');

    return base.replace(/\/$/, '');
  }

  public static printDateOnly(date: Date) {

    date = new Date(date);

    const dayNames = new Array('Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday');
    const monthNames =
      new Array('January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December');

    const dayOfWeek = date.getDay();
    const dayOfMonth = date.getDate();
    let sup = '';
    const month = date.getMonth();
    const year = date.getFullYear();

    if (dayOfMonth == 1 || dayOfMonth == 21 || dayOfMonth == 31) {
      sup = 'st';
    } else if (dayOfMonth == 2 || dayOfMonth == 22) {
      sup = 'nd';
    } else if (dayOfMonth == 3 || dayOfMonth == 23) {
      sup = 'rd';
    } else {
      sup = 'th';
    }

    const dateString = dayNames[dayOfWeek] + ', ' + dayOfMonth + sup + ' ' + monthNames[month] + ' ' + year;

    return dateString;
  }

  public static printTimeOnly(date: Date) {

    date = new Date(date);

    let period = '';
    let minute = date.getMinutes().toString();
    let hour = date.getHours();

    period = hour < 12 ? 'AM' : 'PM';

    if (hour == 0) {
      hour = 12;
    }
    if (hour > 12) {
      hour = hour - 12;
    }

    if (minute.length == 1) {
      minute = '0' + minute;
    }

    const timeString = hour + ':' + minute + ' ' + period;


    return timeString;
  }

  public static printDate(date: Date, separator = 'at') {
    return `${Utilities.printDateOnly(date)} ${separator} ${Utilities.printTimeOnly(date)}`;
  }

  public static printFriendlyDate(date: Date, separator = '-') {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
    const test = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (test.toDateString() == today.toDateString())
      return `Today ${separator} ${Utilities.printTimeOnly(date)}`;
    if (test.toDateString() == yesterday.toDateString())
      return `Yesterday ${separator} ${Utilities.printTimeOnly(date)}`;
    else
      return Utilities.printDate(date, separator);
  }

  public static printShortDate(date: Date, separator = '/', dateTimeSeparator = '-') {

    let day = date.getDate().toString();
    let month = (date.getMonth() + 1).toString();
    const year = date.getFullYear();

    if (day.length == 1)
      day = '0' + day;

    if (month.length == 1)
      month = '0' + month;

    return `${month}${separator}${day}${separator}${year} ${dateTimeSeparator} ${Utilities.printTimeOnly(date)}`;
  }

  public static parseDate(date) {

    if (date) {

      if (date instanceof Date) {
        return date;
      }

      if (typeof date === 'string' || date instanceof String) {
        if (date.search(/[a-su-z+]/i) == -1)
          date = date + 'Z';

        return new Date(date);
      }

      if (typeof date === 'number' || date instanceof Number) {
        return new Date(<any>date);
      }
    }
  }

  public static printDuration(start: Date, end: Date) {

    start = new Date(start);
    end = new Date(end);

    // get total seconds between the times
    let delta = Math.abs(start.valueOf() - end.valueOf()) / 1000;

    // calculate (and subtract) whole days
    const days = Math.floor(delta / 86400);
    delta -= days * 86400;

    // calculate (and subtract) whole hours
    const hours = Math.floor(delta / 3600) % 24;
    delta -= hours * 3600;

    // calculate (and subtract) whole minutes
    const minutes = Math.floor(delta / 60) % 60;
    delta -= minutes * 60;

    // what's left is seconds
    const seconds = delta % 60;  // in theory the modulus is not required


    let printedDays = '';

    if (days)
      printedDays = `${days} days`;

    if (hours)
      printedDays += printedDays ? `, ${hours} hours` : `${hours} hours`;

    if (minutes)
      printedDays += printedDays ? `, ${minutes} minutes` : `${minutes} minutes`;

    if (seconds)
      printedDays += printedDays ? ` and ${seconds} seconds` : `${seconds} seconds`;


    if (!printedDays)
      printedDays = '0';

    return printedDays;
  }

  public static getAge(birthDate, otherDate) {
    birthDate = new Date(birthDate);
    otherDate = new Date(otherDate);

    let years = (otherDate.getFullYear() - birthDate.getFullYear());

    if (otherDate.getMonth() < birthDate.getMonth() ||
      otherDate.getMonth() == birthDate.getMonth() && otherDate.getDate() < birthDate.getDate()) {
      years--;
    }

    return years;
  }

  public static searchArray(searchTerm: string, caseSensitive: boolean, ...values: any[]) {

    if (!searchTerm)
      return true;


    if (!caseSensitive)
      searchTerm = searchTerm.toLowerCase();

    for (const value of values) {

      if (value != null) {
        let strValue = value.toString();

        if (!caseSensitive)
          strValue = strValue.toLowerCase();

        if (strValue.indexOf(searchTerm) !== -1)
          return true;
      }
    }

    return false;
  }

  public static moveArrayItem(array: any[], oldIndex, newIndex) {

    while (oldIndex < 0) {
      oldIndex += this.length;
    }

    while (newIndex < 0) {
      newIndex += this.length;
    }

    if (newIndex >= this.length) {
      let k = newIndex - this.length;
      while ((k--) + 1) {
        array.push(undefined);
      }
    }

    array.splice(newIndex, 0, array.splice(oldIndex, 1)[0]);
  }

  public static expandCamelCase(text: string) {

    if (!text)
      return text;

    return text.replace(/([A-Z][a-z]+)/g, ' $1')
      .replace(/([A-Z][A-Z]+)/g, ' $1')
      .replace(/([^A-Za-z ]+)/g, ' $1');
  }

  public static testIsAbsoluteUrl(url: string) {

    const r = new RegExp('^(?:[a-z]+:)?//', 'i');
    return r.test(url);
  }

  public static convertToAbsoluteUrl(url: string) {

    return Utilities.testIsAbsoluteUrl(url) ? url : '//' + url;
  }

  public static removeNulls(obj: any) {
    const isArray: any = obj instanceof Array;

    for (const k in obj) {
      if (obj[k] === null) {
        isArray ? obj.splice(k, 1) : delete obj[k];
      } else if (typeof obj[k] == 'object') {
        Utilities.removeNulls(obj[k]);
      }

      if (isArray && obj?.length! == k) {
        Utilities.removeNulls(obj);
      }
    }

    return obj;
  }

  public static debounce(func: (...args) => any, wait: number, immediate?: boolean) {
    let timeout;

    return function () {
      const context = this;
      const args_ = arguments;

      const later = function () {
        timeout = null;
        if (!immediate)
          func.apply(context, args_);
      };

      const callNow = immediate && !timeout;

      clearTimeout(timeout);
      timeout = setTimeout(later, wait);

      if (callNow)
        func.apply(context, args_);
    };
  }

  public static getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  groupBy(array, f) {
    const groups = {};
    array.forEach(function (o) {
      const group = JSON.stringify(f(o));
      groups[group] = groups[group] || [];
      groups[group].push(o);
    });
    return Object.keys(groups).map(function (group) {
      return groups[group];
    });
  }

  // Get urls Function
  getUrl(Url) {
    switch (Url.title) {
      case 'Accounts': Url.link = '/app/accounts'; break;
      case 'KBs': Url.link = '/app/kbs'; break;
      case 'Agreements': Url.link = '/app/agreements'; break;
      case 'Documents': Url.link = '/app/documents'; break;
      case 'Configurations': Url.link = '/app/configurations'; break;
      case 'Contacts': Url.link = '/app/contacts'; break;
      case 'Devices': Url.link = '/app/devices'; break;
      case 'Forms': Url.link = '/app/forms'; break;
      case 'Lists': Url.link = '/app/lists'; break;
      case 'Sites': Url.link = '/app/sites'; break;
      case 'IP Networks': Url.link = '/app/ipnetworks'; break;
      case 'Facilities': Url.link = '/app/facilities'; break;
      case 'Companies': Url.link = '/app/companies'; break;
      case 'Cabinets': Url.link = '/app/cabinets'; break;
    }
    return Url;
  }

  // Date Dropdown Function
  dateDropdown(type) {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0'); // January is 0!
    const yyyy = d.getFullYear() - 1;
    const yyyy2 = d.getFullYear() - 2;
    const yyyy3 = d.getFullYear() - 3;
    const yyyy4 = d.getFullYear() - 4;
    const yyyy5 = d.getFullYear() - 5;
    const fyyyy = d.getFullYear() + 1;
    const fyyyy2 = d.getFullYear() + 2;
    const fyyyy3 = d.getFullYear() + 3;
    const fyyyy4 = d.getFullYear() + 4;
    const fyyyy5 = d.getFullYear() + 5;
    if (type === 'history')
      this.historyDropdown = [
        { label: 'Changes since last login', value: this.CurrentDate },
        { label: 'Changes in the last 1 day', value: this.datePipe.transform(d.setDate(d.getDate() - 1), 'MM/dd/yyyy') },
        { label: 'Changes in the last 2 days', value: this.datePipe.transform(d.setDate(d.getDate() - 1), 'MM/dd/yyyy') },
        { label: ' Changes in the last 3 days', value: this.datePipe.transform(d.setDate(d.getDate() - 1), 'MM/dd/yyyy') },
        { label: 'Changes in the last 5 days', value: this.datePipe.transform(d.setDate(d.getDate() - 2), 'MM/dd/yyyy') },
        { label: 'Changes in the last 1 week', value: this.datePipe.transform(d.setDate(d.getDate() - 3), 'MM/dd/yyyy') },
        { label: 'Changes in the last 2 weeks', value: this.datePipe.transform(d.setDate(d.getDate() - 7), 'MM/dd/yyyy') },
        { label: 'Changes in the last 3 weeks', value: this.datePipe.transform(d.setDate(d.getDate() - 7), 'MM/dd/yyyy') },
        { label: 'Changes in the last 1 month', value: this.datePipe.transform(d.setDate(d.getMonth() - 1), 'MM/dd/yyyy') },
        { label: 'Changes in the last 2 months', value: this.datePipe.transform(d.setDate(d.getMonth() - 2), 'MM/dd/yyyy') },
        { label: 'Changes in the last 3 months', value: this.datePipe.transform(d.setDate(d.getMonth() - 3), 'MM/dd/yyyy') },
        { label: 'Changes in the last 4 months', value: this.datePipe.transform(d.setDate(d.getMonth() - 4), 'MM/dd/yyyy') },
        { label: 'Changes in the last 5 months', value: this.datePipe.transform(d.setDate(d.getMonth() - 5), 'MM/dd/yyyy') },
        { label: 'Changes in the last 6 months', value: this.datePipe.transform(d.setDate(d.getMonth() - 6), 'MM/dd/yyyy') },
        { label: 'Changes in the  last 1 year', value: mm + '/' + dd + '/' + yyyy },
        { label: 'Changes in the  last 2 years', value: mm + '/' + dd + '/' + yyyy2 },
        { label: 'Changes in the  last 3 years', value: mm + '/' + dd + '/' + yyyy3 },
        { label: 'Changes in the  last 4 years', value: mm + '/' + dd + '/' + yyyy4 },
        { label: 'Changes in the  last 5 years', value: mm + '/' + dd + '/' + yyyy5 },
        { label: 'All changes', value: '11/25/1977' }
      ];
    else if (type === 'followups')
      this.historyDropdown = [
        { label: 'Already Due', value: this.CurrentDate },
        { label: 'Due in 1 day', value: this.datePipe.transform(d.setDate(d.getDate() + 1), 'MM/dd/yyyy') },
        { label: 'Due in 2 days', value: this.datePipe.transform(d.setDate(d.getDate() + 1), 'MM/dd/yyyy') },
        { label: 'Due in 3 days', value: this.datePipe.transform(d.setDate(d.getDate() + 1), 'MM/dd/yyyy') },
        { label: 'Due in 5 days', value: this.datePipe.transform(d.setDate(d.getDate() + 2), 'MM/dd/yyyy') },
        { label: 'Due in 1 week', value: this.datePipe.transform(d.setDate(d.getDate() + 2), 'MM/dd/yyyy') },
        { label: 'Due in 2 weeks', value: this.datePipe.transform(d.setDate(d.getDate() + 7), 'MM/dd/yyyy') },
        { label: 'Due in 3 weeks', value: this.datePipe.transform(d.setDate(d.getDate() + 7), 'MM/dd/yyyy') },
        { label: 'Due in 1 month', value: this.datePipe.transform(d.setDate(d.getMonth() + 2), 'MM/dd/yyyy') },
        { label: 'Due in 2 months', value: this.datePipe.transform(d.setDate(d.getMonth() + 3), 'MM/dd/yyyy') },
        { label: 'Due in 3 months', value: this.datePipe.transform(d.setDate(d.getMonth() + 4), 'MM/dd/yyyy') },
        { label: 'Due in 4 months', value: this.datePipe.transform(d.setDate(d.getMonth() + 5), 'MM/dd/yyyy') },
        { label: 'Due in 5 months', value: this.datePipe.transform(d.setDate(d.getMonth() + 6), 'MM/dd/yyyy') },
        { label: 'Due in 6 months', value: this.datePipe.transform(d.setDate(d.getMonth() + 7), 'MM/dd/yyyy') },
        { label: 'Due in 1 year', value: mm + '/' + dd + '/' + fyyyy },
        { label: 'Due in 2 years', value: mm + '/' + dd + '/' + fyyyy2 },
        { label: 'Due in 3 years', value: mm + '/' + dd + '/' + fyyyy3 },
        { label: 'Due in 4 years', value: mm + '/' + dd + '/' + fyyyy4 },
        { label: 'Due in 5 years', value: mm + '/' + dd + '/' + fyyyy5 }
      ];
    else if (type === 'expiration')
      this.historyDropdown = [
        { label: 'Expiring in 1 week', value: 7 },
        { label: 'Expiring in 1 month', value: 30 },
        { label: 'Expiring in 2 months', value: 60 },
        { label: 'Expiring in 3 months', value: 90 },
        { label: 'Expiring in 4 months', value: 120 },
        { label: 'Expiring in 5 months', value: 150 },
        { label: 'Expiring in 6 months', value: 180 },
        { label: 'Expiring in 1 year', value: 365 },
        { label: 'Expiring in 2 years', value: 2 * 365 },
        { label: 'Expiring in 3 years', value: 3 * 365 },
        { label: 'Expiring in 4 years', value: 4 * 365 },
        { label: 'Expiring in 5 years', value: 5 * 365 },
        { label: 'Expired in the last 1 week', value: -1 * 7 },
        { label: 'Expired in the last 1 month', value: -1 * 30 },
        { label: 'Expired in the last 2 months', value: -1 * 60 },
        { label: 'Expired in the last 3 months', value: -1 * 90 },
        { label: 'Expired in the last 4 months', value: -1 * 120 },
        { label: 'Expired in the last 5 months', value: -1 * 150 },
        { label: 'Expired in the last 6 months', value: -1 * 180 },
        { label: 'Expired in the last 1 year', value: -1 * 365 },
        { label: 'Expired in the last 2 years', value: -2 * 365 },
        { label: 'Expired in the last 3 years', value: -3 * 365 },
        { label: 'Expired in the last 4 years', value: -4 * 365 },
        { label: 'Expired in the last 5 years', value: -5 * 365 }
      ];
    return this.historyDropdown;
  }

  exportTableToCSV(filename) {
    const rows = document.querySelectorAll('p-table tr');
    this.convertTabletoCSV(rows, filename);
  }

  private async getLangCsvSeparator() {
    let separator = ',';
    const userStr = localStorage.getItem(KEYS.CURRENT_USER);

    try {
      const user = JSON.parse(userStr);
      if (user) {
        const dateFormatCode = user.DateTimeFormat;

        // For all german date time formats, use the semicolon separator.
        // Otherwise, use regular comma.
        switch (dateFormatCode) {
          case 3079:
          case 5127:
          case 4103:
          case 1031:
          case 2055:
          case 1040:
          case 2064:
            separator = ';';
            break;
          default:
            separator = ',';
            break;
        }
      }
    }
    catch (err) {
      console.error(err);
    }

    return separator;
  }

  async convertTabletoCSV(rows, filename) {
    const separator = await this.getLangCsvSeparator();
    const csv = [];

    for (let i = 0; i < rows.length; i++) {
      const row = [], cols = rows[i].querySelectorAll('td, th');

      for (let j = 0; j < cols.length; j++) {
        let text: string = cols[j].textContent.trim();

        if (text.length > 0 && text !== 'Options') {
          if (text[0] === '"') {
            text = text.slice(1)
          }

          if (text[text.length - 1] === '"') {
            text = text.slice(0, -1);
          }

          text = '"' + text + '"';
        }

        row.push(text);
      }

      csv.push(row.join(separator));
    }

    this.downloadCSV(csv.join('\n'), filename);
  }

  /**
   * Generates a Blob from the given data (CSV rows).
   * It will add BOM (Byte Order Marker) bytes at the beginning if the format code is set as German.
   * 
   * @returns a Blob object containing the contents of the CSV file.
   */
  generateBlob(data: any) {
    const userStr = localStorage.getItem(KEYS.CURRENT_USER);
    let blob;

    try {
      const user = JSON.parse(userStr);
      if (user) {
        const dateFormatCode = user.DateTimeFormat;

        // For all german date time formats, use the semicolon separator.
        // Otherwise, use regular comma.
        switch (dateFormatCode) {
          case 3079:
          case 5127:
          case 4103:
          case 1031:
          case 2055:
            blob = new Blob(['\uFEFF' + data], { type: 'text/csv;charset=utf-8' });
            break;
          default:
            blob = new Blob([data], { type: 'text/csv' });
            break;
        }
      }
    }
    catch (err) {
      console.error(err);
      blob = null;
    }

    return blob;
  }

  /**
   * Downloads a CSV file from the given data and by generating the filename with the parameter given.
   * It validates if the download can be generated. Internally it depends on the current_user
   * data structure in the localStorage to retrieve the date format and generating UTF-8 or UTF-8 BOM encodings
   * for the new file.
   * 
   * @param csvData is the data to be downloaded into a new File
   * @param filename is the destination filename to be shown on the download
   */
  downloadCSV(csvData, filename) {
    const blob = this.generateBlob(csvData);
    if (!blob) {
      this._toastrService.error(this._translate.instant('langErrorWhileDownloadingFile'));
      return;
    }

    const dwldLink = document.createElement('a');
    const url = window.URL.createObjectURL(blob);
    const isSafariBrowser = navigator.userAgent.indexOf('Safari') != -1 && navigator.userAgent.indexOf('Chrome') == -1;
    if (isSafariBrowser) {
      dwldLink.setAttribute('target', '_blank');
    }
    dwldLink.setAttribute('href', url);
    dwldLink.setAttribute('download', filename);
    dwldLink.style.visibility = 'hidden';
    document.body.appendChild(dwldLink);
    dwldLink.click();
    document.body.removeChild(dwldLink);
  }

  printList(table: any = null) {

    if (table == null) {
      const thead = jQuery('.ui-table-scrollable-header-table thead').html();
      const tbody = jQuery('.ui-table-scrollable-body > table > tbody').html();
      table = '<table><thead>' + thead + '</thead><tbody>' + tbody + '</tbody></table>';
    }

    const style = `<style type=\'text/css\'>\
      @media print{\
        .show_print {display:block}\
        input {display:none}\
        i {display:none}\
        table{width: 100%; border: 1px solid #d6dee5; border-collapse: collapse; text-align: left;}\
        table th { border: 1px solid #d6dee5;border-bottom: 0px; background: #e9ecef; font-weight: 600;
          text-transform: uppercase; font-family: \'Montserrat\', sans-serif;}\
        table th, table td { padding: 6px 15px; border: 1px solid #d6dee5; font-family: \'Montserrat\', sans-serif; }\
        table tr td.width-option, table tr td.width-credentials, table tr th.width-option, table tr th.width-credentials{display: none}\
      }\
    </style>`;
    window.frames['print_frame'].document.body.innerHTML = table + style;
    window.frames['print_frame'].window.focus();
    window.frames['print_frame'].window.print();

  }

  /**
   * Prints a list given a p-table element.
   * Note: it is recommended to use document.querySelector('p-table') when calling this function.
   * 
   * @param tableElement is the table element (p-table) to be printed
   */
  printListFromDatagrid(tableElement: HTMLElement) {
    let htmlTable = '';

    const theads = tableElement.getElementsByTagName('thead');
    const tbodies = tableElement.getElementsByTagName('tbody');
    htmlTable = '<table><thead>' + (theads.length > 0 ? theads[0].innerHTML : '') + '</thead><tbody>' + (tbodies.length > 0 ? tbodies[0].innerHTML : '') + '</tbody></table>';

    const style = `<style type=\'text/css\'>\
      @media print{\
        .show_print {display:block}\
        input {display:none}\
        i {display:none}\
        table{width: 100%; border: 1px solid #d6dee5; border-collapse: collapse; text-align: left;}\
        table th { border: 1px solid #d6dee5;border-bottom: 0px; background: #e9ecef; font-weight: 600;
          text-transform: uppercase; font-family: \'Montserrat\', sans-serif;}\
        table th, table td { padding: 6px 15px; border: 1px solid #d6dee5; font-family: \'Montserrat\', sans-serif; }\
        table tr td.width-option, table tr td.width-credentials, table tr th.width-option, table tr th.width-credentials{display: none}\
      }\
    </style>`;

    htmlTable = htmlTable.replace('class="hide_print"', "style='display:none'");



    window.frames['print_frame'].document.body.innerHTML = htmlTable + style;
    window.frames['print_frame'].window.focus();
    window.frames['print_frame'].window.print();
  }

  comparer(otherArray) {
    return function (current) {
      return otherArray.filter(function (other) {
        return other.name == current.name && other.header == current.header;
      }).length == 0;
    };
  }

  getEditorUrl(config, Id, type): any {
    const clientId = GlobalConstants.clientId;
    if (clientId) {
      return {
        imageUrl: '/portal3/ajax-uploads/?rID=UploadNoteFile&ItemID=' + Id + '&ItemType=' + type +
          '&ClientID=' + +clientId,
        videoUrl: '/portal3/ajax-uploads/?rID=UploadNoteFile&ItemID=' + Id + '&ItemType=' + type +
          '&ClientID=' + +clientId,
        fileUrl: '/portal3/ajax-uploads/?rID=UploadNoteFile&ItemID=' + Id + '&ItemType=' + type +
          '&ClientID=' + +clientId
      };
    } else {
      return {
        imageUrl: '/portal3/ajax-uploads/?rID=UploadNoteFile&ItemID=' + Id + '&ItemType=' + type + '&ClientID=',
        videoUrl: '/portal3/ajax-uploads/?rID=UploadNoteFile&ItemID=' + Id + '&ItemType=' + type + '&ClientID=',
        fileUrl: '/portal3/ajax-uploads/?rID=UploadNoteFile&ItemID=' + Id + '&ItemType=' + type + '&ClientID='
      };
    }


  }

  options(config, Id, type) {
    let currentCommand = '';
    let editorContent = '';

    if (!this.user) {
      this.user = localStorage.getItem('current_user') != '' ? JSON.parse(localStorage.getItem('current_user')) : '';
    }

    const uploadLimit = this.user.uploadLimit;

    const imageUploadURL = this.getEditorUrl(config, Id, type).imageUrl;
    const videoUploadURL = this.getEditorUrl(config, Id, type).videoUrl;
    const fileUploadURL = this.getEditorUrl(config, Id, type).fileUrl;

    var toolbarButtons = ['bold', 'italic', 'underline', 'strikeThrough', 'subscript', 'superscript',
      'fontFamily', 'fontSize', '|', 'textColor', 'backgroundColor', 'inlineStyle', 'paragraphStyle', '|',
      'paragraphFormat', 'align', 'formatOL', 'formatUL', 'outdent', 'indent', 'quote', 'lineHeight', '-',
      'insertLink', 'insertImage', 'insertVideo', 'insertFile', 'insertTable', 'emoticons', 'insertHR',
      'clearFormatting', 'selectAll', 'html', 'undo', 'redo', 'insert_code', 'insert_portal_link', 'markdown', 'trackChanges', 'help', 'portal_fullscreen', 'portal_change_mode'];

    if (type == "Company") {
      toolbarButtons = ['bold', 'italic', 'underline', 'strikeThrough', 'subscript', 'superscript', '|', 'fontFamily', 'fontSize', 'color', 'inlineClass', 'inlineStyle', 'paragraphStyle', '|', 'paragraphFormat', 'align', 'formatOL', 'formatUL', 'outdent', 'indent', 'quote', '-', 'insertLink', 'embedly', 'insertTable', '|', 'specialCharacters', 'insertHR', 'selectAll', 'clearFormatting', '|', 'print', 'getPDF', 'spellChecker', 'help', 'html', '|', 'undo', 'redo', 'insert_portal_link', 'portal_fullscreen','portal_change_mode']
    }

    let self = this;

    var configuration = {
      key: '4NC5fB4D3B3G3I3A4D3D-13TMIBDIa2NTMNZFFPFZe2a1Id1f1I1fA8D6C4D5G3A2C2A18A14B9==',
      videoMaxSize: 1024 * 1024 * uploadLimit,
      fileMaxSize: 1024 * 1024 * uploadLimit,
      imageMaxSize: 1024 * 1024 * uploadLimit,
      height: 300,
      zIndex: 1050,
      toolbarButtons: toolbarButtons,
      // toolbarButtonsXS: ['undo', 'redo', '-', 'bold', 'italic', 'underline', 'insertImage', 'insertFile', 'formatOL', 'formatUL', 'align'],
      // imageDefaultAlign: 'left',
      quickInsertTags: null,
      keepFormatOnDelete: true,
      // imageEditButtons: [ 'align','display', 'linkImage', 'info', 'removeImage'],
      // imageEditButtons: ['imageReplace','imageDisplay', 'imageAlign', 'imageLink','-','imageStyle','imageAlt','imageSize','imageRemove'],
      // toolbarSticky: true,zIndex: 1251,theme: 'gray',
      // useClasses: false,
      // heightMin: 200,
      // heightMax: 600,
      // height: '100%',
      // Set the image upload URL.
      attribution: false,
      imageUploadURL,
      videoUploadURL,
      fileUploadURL,
      imagePaste: true,
      // By setting 0 there is no optimization made for the images, hence they are included in full size.
      // This is needed for displaying it in full screen.
      imageDefaultWidth: 0,
      events: {
        // Editor
        'image.uploaded': function (response) {
          //const parsedResponse = JSON.parse(response);
          //const image = this.image.get();
          //this.image.insert(parsedResponse.link, false, null, image, parsedResponse);
          //this.uploadingFile = false;
          //return false;
        },
        'image.beforeUpload': (e, editor, images) => {
          this.uploadingFile = true;
        },
        'image.error': (e, editor, error, response) => {
          this.uploadingFile = false;
        },

        // Video
        'video.uploaded': function (response) {
          try {
            const parsedResponse = JSON.parse(response);
            const { link } = parsedResponse;
            if (link) {
              this.video.insert(`
                <video controls>
                  <source src="${link}" type="video/mp4">
                  Your browser does not support the video tag.
                </video>
              `);
              this.events.trigger('contentChanged', [], true);
            }
            this.uploadingFile = false;
            return false;
          }
          catch (err) {
            console.error(err);
          }
        },
        'video.beforeUpload': (e, editor, images) => {
          this.uploadingFile = true;
        },
        'video.error': (error) => {
          this.uploadingFile = false;
          this._toastrService.error(error.message);
        },

        // File
        'file.uploaded': function (response) {
          const parsedResponse = JSON.parse(response);
          const file = this.image.get();
          this.image.insert(parsedResponse.link, false, null, file, parsedResponse);
          this.uploadingFile = false;
          return true;
        },
        'file.beforeUpload': (e, editor, images) => {
          this.uploadingFile = true;
        },
        'file.error': (e, editor, error, response) => {
          this.uploadingFile = false;
          this._toastrService.error(e.message);
        },

        'blur': function () {
          if (GlobalConstants.isPortalLinkModalModalOpen == false) {
            if (this.codeView.isActive()) {
              this.html.set(this.codeView.get());
              this.events.trigger('contentChanged', [], true);
            }
          }
          else
            this.selection.save()
        },
        'click': (e, editor) => {

          if (e.target) {
            if (jQuery(e.target).hasClass("fr-selected-cell")) {
              jQuery(".fr-popup").css("z-index", "2147483635");
            }
            else {
              if (e.target.classList.contains('fr-fil') && e.target.localName === 'img') {
                const target = e.target;
                setTimeout(() => {
                  const el: any = document.querySelector('.fr-popup');
                  const dimensions = this.getOffset(el);
                  el.style.top = `${dimensions.top * 4.5}px`;
                  el.classList.remove('fr-hidden');
                }, 0);
              }
            }
          }
        },

        'commands.before': function (cmd, p1, p2) {
          if (cmd === 'markdown') {
            currentCommand = cmd;
            editorContent = this.html.get();
          }
        },

        'commands.after': function (cmd, param1, param2) {
          if (cmd === 'clearFormatting') {
            const selectedTextToReplace = this.html.getSelected();
            const replaceContent = selectedTextToReplace.replace(/<a\b[^>]*>(.*?)<\/a>/g, '$1');

            const selectedText = this.selection.text();
            if (selectedText) {
              this.html.insert(replaceContent);
            }
          }
          if (cmd === 'markdown') {
            const mdContainer = document.querySelector('.fr-markdown-editor');
            if (mdContainer) {
              mdContainer.innerHTML = editorContent;
            }
          }
        },
        'link.beforeInsert': function (link, text, attrs) {
          // Do something here.
          // this is the editor instance.
          this.currentInsertLink = link;
         // this.selection.save();
         // this.selection.restore();
         // var textOfLink = text ? text : link;
         //var tempLink = "<a href=" + link + ">" + textOfLink + "</a>";
         //this.html.insert(tempLink);
         //this.FroalaEditorHtml = this.html.get();
        },
        'contentChanged': function () {

          // Do something here.
          // this is the editor instance.

          //editorContent = this.html.get();
          //self.helpers.transformLink(".fr-wrapper");
          //if (this.FroalaEditorHtml) {
          //   this.html.set(this.FroalaEditorHtml);
          //  this.FroalaEditorHtml = '';
          // }
          if (this.currentInsertLink) {
            editorContent = this.html.get();
            var editorContentNew;
            var split = editorContent.split('</p>');
            if (split) {
              split.forEach((val) => {
                if (val && val.includes(this.currentInsertLink)) {
                  var href = val.match(/href="([^"]*)/)[1];
                  var stringSplit = (href.split("://") || []).length;
                  if (href && href.includes('http://') && stringSplit > 2) {
                    var hrefTemp = href.replace('http://', '');
                    editorContentNew = this.html.get().replace(href,hrefTemp);

                  }
                }
              });
              this.currentInsertLink = '';
              if (editorContentNew)
                 this.html.set(editorContentNew);
            }
          }
        }
      }
    }
    var FrolaEditorOptions = "";

    if (localStorage.getItem("FrolaEditorOptions") != null) {
      FrolaEditorOptions = localStorage.getItem("FrolaEditorOptions");
    }

    var configurations = null;
    try {
      configurations = JSON.parse(FrolaEditorOptions);
      merge(configuration, configurations)
    }
    catch (e) {
      configurations = FrolaEditorOptions.split(",");
      for (var i = 0; i < configurations.length; i++) {
        var pair = configurations[i].split(':');
        if (pair.length > 1) {
          var value = "";
          for (var j = 1; j < pair.length; j++) {
            value = value + pair[j].replace(/'/g, "").trim() + ":";
          }
          value = value.slice(0, -1);
          if (pair[0].includes('\n'))
            pair[0] = pair[0].replace('\n', '');

          configuration[pair[0]] = value.replace(/"/g, "");
        }
      }
    }

    

    if (type != "Company") {
      configuration.toolbarButtons = toolbarButtons;
    }

    return configuration;
  }

  //getProperUrl(url) {
  //  let finalURL = "";
  //  let d = url.match("https://");
  //  if (url.match("http://") == 0 || url.match("https://") == 0) {
  //    finalURL = "http://";
  //  }
  //  if (url.match("www.") == 0) {
  //    let domain = (new URL(url));
  //    let hostname = domain.hostname;
  //    finalURL += "www." + hostname;
  //  } else {
  //    let domain = (new URL(url));
  //    let hostname = domain.hostname;
  //    finalURL +=  hostname;
  //  }

  //  if (finalURL==''){
  //    finalURL += url;
  //  }
  //  //let domain = (new URL(url));
  //  //let hostname=domain.hostname; 
  // // finalURL += hostname;
  //  return finalURL;
  //}

  getHostName(url) {
    // use URL constructor and return hostname
    try {
      if (url.match("http://") == 0 || url.match("https://") == 0) {
        if (url.indexOf("//") >= 0)
          url = "http:" + url;
        else
          url = "http://" + url;
      }
      return new URL(url).hostname.toLowerCase().replace('www.', '');
    }
    catch (e) {
      return "";
    }
  }

  getOffset(el) {
    const rect = el.getBoundingClientRect();
    return {
      left: rect.left + window.scrollX,
      top: rect.top + window.scrollY
    };
  }

  /**
   * Copies a value to the clipboard and displays a toast with default message if provided.
   * 
   * @param value is the value to be copied
   * @param message indicates whether it should display a toast with a message
   */
  copyToClipboard(value: string, toast?) {
    const copiedBox = document.createElement('textarea');
    copiedBox.style.position = 'fixed';
    copiedBox.style.left = '0';
    copiedBox.style.top = '0';
    copiedBox.style.opacity = '0';
    copiedBox.value = value;
    document.body.appendChild(copiedBox);
    copiedBox.focus();
    copiedBox.select();
    document.execCommand('copy');
    document.body.removeChild(copiedBox);

    if (toast) {
      this._toastrService.success("Support key successfully copied");
    }
    return true;
  }

  /**
   * Copies a value to the clipboard and displays an optional message if provided.
   * 
   * @param value is the value to be copied
   * @param message is an optional message to display in a toast after value copy
   */
  copyToClipboardMessage(value: string, message?: string) {
    const copiedBox = document.createElement('textarea');
    copiedBox.style.position = 'fixed';
    copiedBox.style.left = '0';
    copiedBox.style.top = '0';
    copiedBox.style.opacity = '0';
    copiedBox.value = value;
    document.body.appendChild(copiedBox);
    copiedBox.focus();
    copiedBox.select();
    document.execCommand('copy');
    document.body.removeChild(copiedBox);

    if (message) {
      this._toastrService.success(message);
    }
  }

  public isNullOrWhiteSpace(str): boolean {
    if (!str) {
      return true;
    }
    return str === null || str.match(/^ *$/) !== null;
  }

  public getURL(itemType: string): string {
    let result = '/app/';

    switch (itemType) {
      case ObjectType.Account:
        result += 'accounts';
        break;

      case ObjectType.Company:
        result += 'companies';
        break;

      case ObjectType.Contact:
        result += 'contacts';
        break;

      case ObjectType.Document:
        result += 'documents';
        break;

      case ObjectType.Agreement:
        result += 'agreements';
        break;

      case ObjectType.ConfigObject:
      case ObjectType.Configuration:
        result += 'configurations';
        break;

      case ObjectType.Cabinet:
        result += 'cabinets';
        break;

      case ObjectType.Device:
        result += 'devices';
        break;

      case ObjectType.Facility:
        result += 'facilities';
        break;

      case ObjectType.Form_Instance:
        result += 'forms';
        break;

      case ObjectType.IPNetwork:
      case ObjectType.Network:
        result += 'ipnetworks';
        break;

      case ObjectType.KB:
        result += 'kbs';
        break;

      case ObjectType.Site:
        result += 'sites';
        break;

      case ObjectType.Document:
        result += 'document';
        break;

      case ObjectType.Form:
        result += 'forms';
        break;

      case ObjectType.List:
        result += 'lists';
        break;

      case ObjectType.Password:
        result += 'passwords';
        break;

      case ObjectType.Service:
        result += 'services';
        break;

      default:
        break;
    }

    return result;
  }

  public downloadFile(url: string, fileName?: string) {
    const a = document.createElement('a');
    document.body.appendChild(a);
    if (fileName) {
      a.download = fileName;
    }
    a.href = url;
    a.click();
    a.remove();
  }

  public moveElementInArray(arr: any[], fromIndex: number, toIndex: number): void {
    const element = arr[fromIndex];
    arr.splice(fromIndex, 1);
    arr.splice(toIndex, 0, element);
  }

  public getElementPositionInArray(array: any[], attr: string, value: any): number {
    for (let i = 0; i < array.length; i += 1) {
      if (array[i][attr] === value) {
        return i;
      }
    }
    return -1;
  }

  public searchCombined(config: any, originalList: any[]): any[] {
    const keywords: string[] = config.filtering.filterString.split(' ').filter(k => k);
    let result: any[] = [];

    if (!keywords || keywords.length === 0) {
      result = originalList;
    } else {
      originalList.forEach(item => {
        const values: string[] = Object.values(item);
        const row = values.join(' ');
        const keywordCount = keywords.length;
        let match = 0;

        keywords.forEach(keyword => {
          if (keyword && row.toUpperCase().match(keyword.toUpperCase())) {
            match += 1;
          }
        });

        if (keywordCount === match) {
          result.push(item);
        }
      });
    }

    return result;
  }

  public getSynopsisSelectorKeyByClientId(clientId): string {
    //return `${KEYS.SYNOPSIS_SELECTION}-${clientId}`;
    return `${KEYS.SYNOPSIS_SELECTION}`;
  }

  public shouldDisplayRelationships(user): boolean {
    if (this.user
      && this.user.GeneralDisabledFeatures != undefined
      && this.user.GeneralDisabledFeatures != null) {
      return user.GeneralDisabledFeatures.includes('DisplayRelationships') ? true : false;
    }

    return false;

  }

  public updateUserLocalStorageKey(key: string, value: string) {
    // Get back item "current_user" from local storage
    var currentUserFromLocalStorage = JSON.parse(localStorage.getItem("current_user"));
    // Change value
    currentUserFromLocalStorage.CompanyPullDown = value;
    // Save the new item with updated value
    localStorage.setItem("current_user", JSON.stringify(currentUserFromLocalStorage));
  }

  public displayFileUploader(i: number): void {
    try {
      const tr = document.getElementById(`folder-file-uploader-${i}`);
      if (tr.classList.contains('d-none')) {
        tr.classList.remove('d-none');
      } else {
        tr.classList.add('d-none');
      }
    } catch (error) {
      this._toastrService.error('Error while displaying the file uploader');
      throw error;
    }
  }

  public selectAll(objectList: any[], selectAll?: boolean): void {
    objectList.map(o => {
      o.checked = selectAll ? true : false;
    });
  }

  public checkIfNothingSelectedElseCopyToClipboard(event) {
    let nothingSelected: boolean = true;
    if (!event) {
      return nothingSelected;
    }

    // const selection = event.target.innerText;
    const selection = window.getSelection().toString();

    nothingSelected = selection.length === 0;
    if (nothingSelected) {
      return nothingSelected;
    } else {
      if (this.copyToClipboard(selection))
        this._toastrService.success("Selected text successfully copied");
    }
  }

  public getTabNameIdentifier(tab: Tab, isDetailTab: boolean = false): string {
    var tabIdPrefix;
    if (!isDetailTab)
      tabIdPrefix = 'tabName';
    else
      tabIdPrefix = "tabDetail";

    switch (tab.TabName) {
      case TabName.Notes:
      case TabName.KBArticle:
      case TabName.DocumentEditor:
        return `${tabIdPrefix}-Notes`;

      case TabName.NetworkInterfaces:
        return `${tabIdPrefix}-Network`;

      case TabName.SwitchPorts:
        return `${tabIdPrefix}-Ports`;

      case TabName.DeviceConfiguration:
        return `${tabIdPrefix}-Devices`;

      case TabName.TwoFAQRCode:
        return `${tabIdPrefix}-QRCode`;

      case TabName.Scoreboard:
        return `${tabIdPrefix}-Scoreboard-edit`;

      case TabName.RemoteAccess:
        return `${tabIdPrefix}-RemoteAccess`;

      case TabName.MainContacts:
      case TabName.ContactInfo:
        return `${tabIdPrefix}-Contact`;

      case TabName.AssignedDevices:
      case TabName.AssignDevices:
        return `${tabIdPrefix}-Assigned`;
      case TabName.ContactGroups:
        return `${tabIdPrefix}-ContactGroups`;
      default:
        return `${tabIdPrefix}-${tab.TabName}`;
    }
  }

  public getTabContentIdentifier(tab: Tab): string {
    const tabIdPrefix = 'tab';
    const tabIdSuffix = 'edit';

    switch (tab.TabName) {
      case TabName.Notes:
      case TabName.KBArticle:
      case TabName.DocumentEditor:
        return `${tabIdPrefix}-Notes-${tabIdSuffix}`;

      case TabName.NetworkInterfaces:
        return `${tabIdPrefix}-Network-${tabIdSuffix}`;

      case TabName.SwitchPorts:
        return `${tabIdPrefix}-Ports-${tabIdSuffix}`;

      case TabName.DeviceConfiguration:
        return `${tabIdPrefix}-Devices-${tabIdSuffix}`;

      case TabName.TwoFAQRCode:
        return `${tabIdPrefix}-QRCode-${tabIdSuffix}`;

      case TabName.Scoreboard:
        return `${tabIdPrefix}-Scoreboard-edit`;

      case TabName.RemoteAccess:
        return `${tabIdPrefix}-RemoteAccess-${tabIdSuffix}`;

      case TabName.MainContacts:
      case TabName.ContactInfo:
        return `${tabIdPrefix}-Contact-${tabIdSuffix}`;

      case TabName.AssignedDevices:
      case TabName.AssignDevices:
        return `${tabIdPrefix}-Assigned-${tabIdSuffix}`;
      case TabName.CompanyGroups:
        return `${tabIdPrefix}-CompanyGroups-${tabIdSuffix}`;
      case TabName.ContactGroups:
        return `${tabIdPrefix}-ContactGroups-${tabIdSuffix}`;
      default:
        return `${tabIdPrefix}-${tab.TabName}-${tabIdSuffix}`;
    }
  }

  public setUpActiveTab(tab: Tab, setEditorActive?: boolean) {
    const tabContentId = this.getTabContentIdentifier(tab);
    const tabContentElement = document.getElementById(tabContentId);

    if (tabContentElement) {
      if (setEditorActive === undefined || setEditorActive === false) {
        tabContentElement.className = tabContentId === `tab-${TabName.General}-edit` ? 'tab-pane show active' : 'tab-pane';
      }

      if (setEditorActive === true) {
        tabContentElement.className = tabContentId === `tab-Notes-edit` ? 'tab-pane show active' : 'tab-pane';
      }
    }
  }

  public onTabClick(tab: Tab, isDetailTab: boolean): void {
    var tabNameIdentifier = "";
    if (tab.TabName == "General" && isDetailTab)
      tabNameIdentifier = "tab-General-detail";
    else
      tabNameIdentifier = this.getTabNameIdentifier(tab, isDetailTab);
    document.getElementById(tabNameIdentifier).click();
  }

  getIcon(icon) {
    if (icon) {
      if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
        return this.getIconFAS(icon);
      } else {
        return "fas " + this.getIconFAS(icon);
      }
    }
    return "";
  }

  getIconFAS(icon) {
    return icon.replace('fa ', 'fas ');
  }

  public setUpSynopsis(synopsis: any, columns: number, global?: boolean): any {
    for (const keys in synopsis) {
      if (synopsis[keys] && synopsis[keys].Items) {
        synopsis[keys].newItems = [];

        if (!global) {
          synopsis[keys].Show = false;
        }

        let count = 0;

        if (synopsis[keys].Icon)
          synopsis[keys].Icon = this.getIcon(synopsis[keys].Icon.replace("fa ", "fas ").replace('fa fas', 'fas ').replace('fa fa ', 'fa '));

        for (let row = 0; row < synopsis[keys].Items.length / columns; row++) {
          const arr = [];
          for (let i = count; i < columns + count; i++) {

            if (synopsis[keys].Items[i]
              && synopsis[keys].Items[i].Icon) {
              synopsis[keys].Items[i].Icon = this.getIcon(synopsis[keys].Items[i].Icon.replace("fa ", "fas ").replace('fa fas', 'fas').replace('fa fa ', 'fa ').replace("fa ", "fas "));
            }

            arr.push(synopsis[keys].Items[i]);
          }
          count += columns;
          synopsis[keys].newItems.push(arr);

          if (synopsis[keys].Count && !global) {
            synopsis[keys].Show = true;
          }

        }
      }
    }

    return synopsis;
  }

  public getGeneralSynopsisLink(obj): string {
    switch (obj.LinkType) {
      case 'AccountList':
        obj.link = '/app/accounts';
        break;

      case 'AgreementList':
        obj.link = '/app/agreements';
        break;

      case 'ContactList':
        obj.link = '/app/contacts';
        break;

      case 'SiteList':
        obj.link = '/app/sites';
        break;

      case 'FacilityList':
        obj.link = '/app/facilities';
        break;

      case 'IPNetworkList':
        obj.link = '/app/ipnetworks';
        break;

      case 'EstimatedUsersList':
        obj.link = '/app/contacts';
        break;

      case 'ConfigList':
        obj.link = '/app/configurations';
        break;

      case 'DeviceList':
        obj.link = '/app/devices';
        break;

      case 'DocumentList':
        obj.link = '/app/documents';
        break;

      case 'CompanyList':
        obj.link = '/app/companies';
        break;

      case 'CabinetList':
        obj.link = '/app/cabinets';
        break;

      default:
        break;
    }

    return obj.link;
  }

  /**
   * Prevents opening the contextual menu.
   * 
   * @param evt is the event associated with the callback
   */
  public preventCopy(evt) {
    evt.preventDefault();
  }

  /**
   * Prevents copying text.
   * 
   * @param evt is the event associated with the callback
   */
  public preventClipboardCopy(evt) {
    evt.clipboardData.setData('text/plain', '*****');
    evt.preventDefault();
  }

  /**
   * Prevents copy functionaliy on an specific element given by the selector.
   * 
   * @param selector is the selector for the element
   */
  public preventCopyOn(selector: string) {
    const targets = document.querySelectorAll<HTMLElement>(selector);
    if (targets) {
      targets.forEach(target => {
        target.addEventListener('contextmenu', this.preventCopy, false);
        target.addEventListener('copy', this.preventClipboardCopy, false);
      });
    }
  }

  /**
   * Disables the copy prevention from the given selector.
   * @ignore For the moment this is not in use. Please only use the {@link preventCopyOn} method.
   * 
   * @param selector is the selector for the element
   */
  public disablePreventCopy(selector: string) {
    const targets = document.querySelectorAll<HTMLElement>(selector);
    if (targets) {
      targets.forEach(target => {
        target.removeEventListener('contextmenu', this.preventCopy);
        target.removeEventListener('copy', this.preventClipboardCopy);
      });
    }
  }

  /**
   * Checks the current_user configuration structure if an option is disabled.
   * 
   * @param key is the key to check if user has an option disabled
   * @returns true if it is disabled, otherwise false.
   */
  public isUserOptionDisabled(key: string | GeneralDisabledFeatures) {
    if (this.user && this.user.GeneralDisabledFeatures && this.user.GeneralDisabledFeatures.indexOf(key) >= 0) {
      return true;
    }
    else {
      return false;
    }
  }

  /**
   * Opens a link in new tab.
   * 
   * @param link is the link to open in new tab
   */
  public openInNewTab(link: string) {
    window.open(link, '_blank');
  }

  public static weekDayList() {
    return [
      { value: 0, label: 'Sunday' },
      { value: 1, label: 'Monday' },
      { value: 2, label: 'Tuesday' },
      { value: 3, label: 'Wednesday' },
      { value: 4, label: 'Thursday' },
      { value: 5, label: 'Friday' },
      { value: 6, label: 'Saturday' }
    ];
  }

  async exportDataToCsv(filename: string, rows: object[]) {
    if (!rows || !rows.length) {
      return;
    }
    const separator = await this.getLangCsvSeparator();
    const keys = Object.keys(rows[0]);
    const csvContent =
      keys.join(separator) +
      '\n' +
      rows.map(row => {
        return keys.map(k => {
          let cell = row[k] === null || row[k] === undefined ? '' : row[k];
          cell = cell instanceof Date
            ? cell.toLocaleString()
            : cell.toString().replace(/"/g, '""');
          if (cell.search(/("|,|\n)/g) >= 0) {
            cell = `"${cell}"`;
          }
          return cell;
        }).join(separator);
      }).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    // if (navigator?.msSaveBlob) { // IE 10+
    //   navigator?.msSaveBlob(blob, filename);
    // } else {
      const link = document.createElement('a');
      if (link.download !== undefined) {
        // Browsers that support HTML5 download attribute
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    // }
  }

  callComponentMethod() {
    this.componentMethodCallSource.next();
  }

  //public searchColumn(dataTable: Table, filter: any, originalList: any[]): any[] {
  //  //const keywords: string[] = dataTable.filters..split(' ').filter(k => k);
  //  //let result: any[] = [];

  //  //if (!keywords || keywords.length === 0) {
  //  //  result = originalList;
  //  //} else {
  //  //  originalList.forEach(item => {
  //  //    const values: string[] = Object.values(item);
  //  //    const row = values.join(' ');
  //  //    const keywordCount = keywords.length;
  //  //    let match = 0;

  //  //    keywords.forEach(keyword => {
  //  //      if (keyword && row.toUpperCase().match(keyword.toUpperCase())) {
  //  //        match += 1;
  //  //      }
  //  //    });

  //  //    if (keywordCount === match) {
  //  //      result.push(item);
  //  //    }
  //  //  });
  //  //}

  //  //return result;
  //}
  public keyValue(filterData) {
    const keys = Object.keys(filterData);
    const filters = [];
    for (let i = 0; i < keys.length; i++) {
      filters.push({
        'key': keys[i],
        'value': filterData[keys[i]].value
      });
    };

    return filters;
  }

  public searchInDataGrid(keyItem: any, originalList: any[],type:any=''): any[] {
    const keywords: string[] = keyItem;
    let result: any[] = [];

    if (!keywords || keywords.length === 0) {
      result = originalList;
    } else {
      originalList.forEach(item => {
        const values: string[] = Object.values(item);
        const keywordCount = keywords.length;
        let match = 0;
        keywords.forEach(keyword => {
          var key = keyword['key']
          var value = keyword['value']
          if (type == 'IPNetwork' && key == 'site') {
            key = 'name';
          }
          if (item[key] != null && item[key] != "") {
            var itemValueString = item[key].toString();
            if (type == 'password' && key == 'itemType') {
              if (item['itemTypeTitle'].toUpperCase().match(value.toUpperCase()))
                    match += 1;
            }
            else if (key == "type" || key == "itemType" || key == "DocumentType" || key == "facilitytype" || key == "deviceType") {
              value.forEach((typeValue) => {
                if (keyword && item[key].toUpperCase().match(typeValue.toUpperCase())) {
                  match += 1;
                }
              });
            }
            else if (key == "Telephone" || key == "cell" || key == "techtel") {
              if (keyword && itemValueString.includes(value)) {
                match += 1;
              }
            }
            else if (key == "ContactRating" || key == "PurchasePrice" || key == "Number" || key == "SalePrice" || key == "UnUsed" || key == "Consumed" || key == "cost" || key == "Devices" || key == "IPAddresses" || key == "vlanid") {
              var searchValue = Number(value);
              if (item[key] == searchValue) {
                match += 1;
              }
            }
            else if (key == 'FirstName' && (item['FirstName'].toUpperCase().match(value.toUpperCase()) || item['LastName'].toUpperCase().match(value.toUpperCase()))) {
              match += 1;
            }
            else if (key == 'contactid' && (item['firstname'].toUpperCase().match(value.toUpperCase()) || item['lastname'].toUpperCase().match(value.toUpperCase()))) {
              match += 1;
            }
            else if (key == "Modifieddate" || key == "expireDate" || key == "IssueDate" || key == "ExpireDate" || key == "installDate" || key == "PurchaseDate" || key == "leaseEndDate" || key == "retireDate" || key == "modifieddate" || key == "modified") {
              var itemValue = this.moment(item[key]).format(this.dateFormatForMoment)
              if (itemValue.match(value))
                  match += 1;
            }
            else if (keyword && itemValueString.toUpperCase().match(value.toUpperCase())) {
              match += 1;
            }
          }
          });
        if (keywordCount === match) {
          result.push(item);
        }
      });
    }
    return result;
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }
}

