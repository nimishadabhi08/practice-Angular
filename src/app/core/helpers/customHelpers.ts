import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2'
import { FieldUpdate } from '../../shared/models/custom-template.model';
import md from 'markdown-it';
import { HttpClient } from '@angular/common/http';
import { AppConfig } from '../../app.config';
import { GlobalConstants } from './global-constants';
import { GuidedTour, GuidedTourService, Orientation } from 'ngx-guided-tour';
import { Subject } from 'rxjs';

declare let moment: any;
declare let jQuery: any;

@Injectable({
  providedIn: 'root',
})

export class Helpers {
  public skipRefereshSideBar: boolean = false;
  public extractExpirationData = new Subject();
  private static URL_REGEX = /[http(s):\/\/(www\.)?a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)/g;

  public static brands: any[] = ['facebook', 'twitter', 'instagram', 'tiktok', 'linkedin', 'github', 'discord', 'youtube', 'wordpress', 'slack',
    'figma', 'apple', 'google', 'stripe', 'algolia', 'docker', 'windows', 'paypal', 'stack-overflow', 'kickstarter', 'dribbble', 'squarespace',
    'dropbox', 'android', 'shopify', 'slack', 'medium', 'codepen', 'cloudflare', 'airbnb', 'vimeo', 'whatsapp', 'intercom', 'usps', 'wix', 'line',
    'behance', 'openid', 'product-hunt', 'internet-explorer', 'pagelines', 'teamspeak', 'html5', 'telegram', 'pinterest', 'dashcube', 'ideal',
    'salesforce', 'readme', 'free-code-camp', 'soundcloud', 'square-twitter', 'accessible-icon', 'cc-visa', 'goodreads-g', 'google-play', 'react',
    'wikipedia-w', 'square-js', 'java', 'square-pinterest', 'python', 'skype', 'linux', 'node', 'rebel', 'etsy', 'discourse', 'amazon',
    'glide-g', 'gitlab', 'spotify', 'think-peaks', 'microsoft', 'elementor', 'pied-piper', 'square-youtube', 'cc-mastercard', 'facebook-messenger',
    'atlassian', 'playstation', 'fly', 'meetup', 'twitch', 'waze', 'yelp', 'zhihu', 'yoast', 'yarn', 'yandex-international', 'yandex', 'yammer',
    'yahoo', 'y-combinator', 'xing', 'xbox', 'x-twitter', 'wpressr', 'wpforms', 'wpexplorer', 'wpbeginner', 'wordpress-simple', 'wolf-pack-battalion', 'wodu', 'wizards-of-the-coast', 'wirsindhandwerk', 'whmcs', 'weixin', 'weibo', 'weebly', 'webflow', 'watchman-monitoring', 'vuejs', 'vnv', 'vk', 'vine', 'vimeo-v',
    'viber', 'viadeo', 'viacoin', 'vaadin', 'ussunnah', 'usb', 'upwork', 'ups', 'untappd', 'unsplash', 'unity', 'uniregistry', 'uncharted', 'umbraco', 'uikit', 'ubuntu', 'uber', 'typo3', 'tumblr', 'trello', 'trade-federation', 'threads', 'themeisle', 'themeco', 'the-red-yeti', 'tencent-weibo', 'symfony', 'swift', 'suse', 'supple', 'superpowers', 'stumbleupon-circle', 'stumbleupon', 'studiovinari', 'stubber', 'stripe-s', 'strava', 'sticker-mule', 'steam-symbol', 'steam', 'staylinked', 'stackpath', 'stack-exchange', 'square-xing', 'square-x-twitter', 'square-whatsapp', 'square-vimeo', 'square-viadeo', 'square-tumblr', 'square-threads', 'square-steam', 'square-snapchat', 'square-reddit', 'square-pied-piper', 'square-odnoklassniki', 'square-letterboxd', 'square-lastfm', 'square-instagram', 'square-hacker-news', 'square-google-plus', 'square-gitlab', 'square-github', 'square-git', 'square-font-awesome-stroke', 'square-font-awesome', 'square-facebook', 'square-dribbble', 'square-behance', 'speaker-deck', 'speakap', 'space-awesome',
    'sourcetree', 'snapchat', 'slideshare', 'skyatlas', 'sketch', 'sitrox', 'sith', 'sistrix', 'simplybuilt', 'signal-messenger', 'shopware',
    'shoelace', 'shirtsinbulk', 'servicestack', 'sellsy', 'sellcast', 'searchengin', 'scribd', 'screenpal', 'schlix', 'sass', 'safari', 'rust',
    'rockrms', 'rocketchat', 'rev', 'resolving', 'researchgate', 'replyd', 'renren', 'redhat', 'reddit-alien', 'reddit', 'red-river',
    'reacteurope', 'ravelry', 'raspberry-pi', 'r-project', 'quora', 'quinscape', 'qq', 'pushed', 'pixiv', 'pix', 'pinterest-p', 'pied-piper-pp',
    'pied-piper-hat', 'pied-piper-alt', 'php', 'phoenix-squadron', 'phoenix-framework', 'phabricator', 'periscope', 'perbyte', 'patreon',
    'palfed', 'page4', 'padlet', 'osi', 'orcid', 'optin-monster', 'opera', 'opensuse', 'opencart', 'old-republic', 'odysee', 'odnoklassniki',
    'octopus-deploy', 'nutritionix', 'ns8', 'npm', 'node-js', 'nimblr', 'nfc-symbol', 'nfc-directional', 'neos', 'napster', 'monero',
    'modx', 'xbox', 'mizuni', 'mixer', 'mixcloud', 'mix', 'mintbit', 'microblog', 'meta', 'mendeley', 'megaport', 'medrt', 'medapps', 'mdb', 'maxcdn', 'mastodon', 'markdown', 'mandalorian', 'mailchimp', 'magento', 'lyft', 'linode', 'linkedin-in', 'letterboxd', 'less', 'leanpub',
    'lastfm', 'laravel', 'korvue', 'kickstarter-k', 'keycdn', 'keybase', 'kaggle', 'jsfiddle', 'js', 'joomla', 'joget', 'jira', 'jenkins',
    'jedi-order', 'itunes-note', 'itunes', 'itch-io', 'ioxhost', 'invision', 'instalod', 'imdb', 'hubspot', 'houzz', 'hotjar', 'hornbill', 'hooli', 'hive', 'hire-a-helper', 'hips', 'hashnode', 'hackerrank', 'hacker-news', 'gulp', 'guilded', 'grunt', 'gripfire', 'grav', 'gratipay',
    'google-wallet', 'google-scholar', 'google-plus-g', 'google-plus', 'google-pay', 'google-drive', 'goodreads', 'golang', 'gofore',
    'glide', 'gitter', 'gitkraken', 'github-alt', 'git-alt', 'first-order-alt', 'first-order', 'firefox-browser', 'firefox', ' fedora',
    ' fedex', 'fantasy-flight-games', 'facebook-f', 'expeditedssl', 'evernote', 'ethereum', 'erlang', 'envira', 'empire', 'ember',
    'ello', 'edge-legacy', 'edge', 'ebay', ' earlybirds', 'dyalog', 'drupal', 'draft2digital', 'dochub', 'digital-ocean', 'digg',
    'diaspora', 'dhl', 'deviantart', 'dev', 'deskpro', 'deploydog', 'delicious', 'deezer', 'debian', 'dailymotion', 'd-and-d-beyond',
    'd-and-d', 'cuttlefish', 'css3-alt', 'css3', 'critical-role', 'creative-commons-zero', 'creative-commons-share',
    'creative-commons-sampling-plus', 'creative-commons-sampling', 'creative-commons-sa', 'creative-commons-remix', 'creative-commons-pd-alt',
    'creative-commons-pd', 'creative-commons-nd', 'creative-commons-nc-jp', 'creative-commons-nc-eu', 'creative-commons-nc',
    'creative-commons-by', 'creative-commons', 'cpanel', 'cotton-bureau', 'contao', 'connectdevelop', 'confluence', 'codiepie',
    'cmplid', 'cloudversify', 'cloudsmith', 'cloudscale', 'chromecast', 'chrome', 'centos', 'centercode', 'cc-stripe', 'cc-paypal', 'cc-jcb',
    'cc-discover', 'cc-diners-club', 'cc-apple-pay', 'cc-amex', 'cc-amazon-pay', 'canadian-maple-leaf', 'buysellads', 'buy-n-large',
    'buromobelexperte', 'buromobelexperte', 'buffer', 'btc', 'brave-reverse', 'brave', 'bots', 'bootstrap', 'bluetooth-b', 'bluetooth',
    'blogger-b', 'blogger', 'blackberry', 'black-tie', 'bity', 'bitcoin', 'bitbucket', 'bimobject', 'bilibili', 'battle - net', 'bandcamp', 'aws',
    'aviato', 'avianex', 'autoprefixer', 'audible', 'asymmetrik', 'artstation', 'apple - pay', 'apper', 'app - store - ios', 'app - store', 'angular',
    'angrycreative', 'angellist', 'amilia', 'amazon - pay', 'alipay', 'affiliatetheme', 'adversal', 'adn', 'accusoft', '500px', '42 - group',
    'fulcrum', 'freebsd', 'foursquare', 'forumbee', 'fort-awesome-alt', 'fort-awesome', 'fonticons-fi', 'fonticons', 'flipboard', 'flipboard',
    'flickr', 'firstdraft'];


  public objectArray: any[] = [];

  constructor(
    private toastr: ToastrService,
    private translate: TranslateService,
    protected http: HttpClient,
    private config: AppConfig
  ) {
  }

  //Formate Memory
  public static formatMB(mb, decimals = 2, formatSize = false, formatSizeType = false,isEdit=false,isList=false) {
    var size = mb * 1024 * 1024;
    var sizes = [' (Bytes)', ' (KiB)', ' (MiB)', ' (GiB)', ' (TiB)', ' (PiB)', ' (EiB)', ' (ZiB)', ' (YiB)'];
    var sizeType = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    for (var i = 1; i < sizes.length; i++) {
      if (size < Math.pow(1024, i)) {
        if (formatSize) {
          return (Math.round((size / Math.pow(1024, i - 1)) * 100) / 100);
        }
        else if (isEdit && formatSizeType) {
          return sizeType[i - 1];
        }
        else if (formatSizeType) {
          return sizes[i];
        }
        else if (isList) {
          return (Math.round((size / Math.pow(1024, i - 1)) * 100) / 100) + sizeType[i - 1];
        }
        else {
          return (Math.round((size / Math.pow(1024, i - 1)) * 100) / 100) + ' '+sizes[i - 1];
        }
      }
    }
    return size;
  }

  public static getAddress(item, isHTML) {
    var prefix = ","
    if (isHTML)
      prefix = "<br>";

    var address = item.address;
    if (item.address2 != null && item.address2 != "")
      address = address + prefix + item.address2;
    if (item.city != null && item.city != "")
      address = address + prefix + item.city;
    if (item.state != null && item.state != "")
      address = address + prefix + item.state;
    if (item.Zip != null && item.Zip != "")
      address = address + prefix + item.Zip;

    return address;

  }

  public static getKeyValueName(options) {
    try {
      if (options && options != null) {
        if (options.length > 0 && options[0].Option) {
          if (typeof options[0].Option === 'string') {
            var optionJson = JSON.parse(options[0].Option);
            return {
              Key: optionJson.Key,
              Value: optionJson.Value
            };
          }
          else if (typeof options[0].Option === 'object') {
            return {
              Key: options[0].Option.Key,
              Value: options[0].Option.Value,
            };
          }
          else {
            return {
              Key: '',
              Value: '',
            };
          }
        }
      }

      return null;
    }
    catch (err) {
      console.error(`Can't parse response from server: ${err}`);
      return null;
    }
  }

  /**
   * Handles the in/out response from the endpoint.
   * 
   * It will modify the AlertActive property from the response object to be ready for displaying as HTML.
   * 
   * @param response is the response from the endpoint
   */
  public handleInOutResponse(response) {
    var inout = true;
    if (response.hasOwnProperty("inout"))
      inout = response.inout;
    else
      inout = response.InOut;

    response.AlertActive = this.cleanUpInOutResponse(response);

    if (inout == false) {
      response.AlertActive = "<b>This Item is Inactive : </b>&nbsp;" + response.AlertActive;
    }
  }

  /**
   * Cleans the in/out response.
   * 
   * @param response is the response from the endpoint
   * @returns the cleaned up response for in/out message
   */
  public cleanUpInOutResponse(response: any) {
    if (response && response.AlertActive) {
      return response.AlertActive.replace(/&lt;br&gt;/gi, '<br>');
    }
    else {
      return '';
    }
  }

  public static handleAssignDeviceResponse(response) {
    var filterDevices = [];
    response.forEach((device) => {
      var filter = filterDevices.filter(_device => _device.DeviceID == device.DeviceID)
      if (filter.length > 0) {
        filter[0].ip = filter[0].ip + " , " + device.ip;
      }
      else
        filterDevices.push(device);
    });

    return filterDevices;
  }

  public static getPreferredAccess1(baseURL, device) {

    var varLink = "";

    var preferredAccess, IPID, IP, port, varHostName, varDeviceID, varClientID, varAltLinkDescription, varaltLink;
    preferredAccess = device.PrefferedAccess;
    IPID = device.IPID;

    if (device.hasOwnProperty("ipOriginal"))
      IP = device.ipOriginal;
    else
      IP = device.ip;

    port = device.port;

    varHostName = device.hostname;
    varDeviceID = device.DeviceID;
    varClientID = device.ClientID;

    varAltLinkDescription = device.AltLinkDescription;
    varaltLink = device.altLink;

    if (varaltLink == null)
      varaltLink = "";

    if (varAltLinkDescription == null)
      varAltLinkDescription = "";

    if (preferredAccess == null)
      preferredAccess = "";

    if (port == null)
      port = "";

    if (IP == null)
      IP = "";

    /*
    if (IP.length == 0 && varHostName != "")
      IP = varHostName;
*/
    if (IP.length == 0 && (preferredAccess.length == 0 || preferredAccess == "0") && varaltLink.length == 0) {
      return "";
    }

    switch (preferredAccess) {
      case "RDP":
        varLink = varLink + "<a href=/portal3/ajax-updates/devices/?rID=GetRemoteAccess&PA=RDP&IP=" + IP + "&Port=" + port + "><img src=" + `${baseURL}` + "/img/rdp.gif height=12 width=12 border=0> ";
        break;
      case "VNC":
        varLink = varLink + "<img src=" + `${baseURL}` + "/img/vnc.png border=0 height=12 width=12> ";
        break;
      case "Dialin":
        varLink = varLink + "<img src=" + `${baseURL}` + "/img/modem.gif border=0 height=12 width=12> ";
        break;
      case "Telnet":
        varLink = varLink + "<A HREF='telnet://" + IP;
        if (port != "")
          varLink = varLink + ":" + port;
        varLink = varLink + "'><img src=" + `${baseURL}` + "/img/telnet.gif border=0 height=12 width=12>";
        break;
      case "HTTP":
        varLink = varLink + "<A target='_blank' HREF='http://" + IP;
        if (port != "")
          varLink = varLink + ":" + port;
        varLink = varLink + "'><img src=" + `${baseURL}` + "/img/ie.gif border=0 height=12 width=12>";
        break;
      case "HTTPS":
        varLink = varLink + "<A target='_blank' HREF='https://" + IP;
        if (port != "")
          varLink = varLink + ":" + port;
        varLink = varLink + "'><img src=" + `${baseURL}` + "/img/ie.gif border=0 height=12 width=12>";
        break;
      case "SSH":
        varLink = varLink + "<a href='javascript: void (0)' onclick='ssh://" + IP;
        if (port != "")
          varLink = varLink + ":" + port;
        varLink = varLink + "'><img src=" + `${baseURL}` + "/img/putty.gif border=0 height=12 width=12>";
        break;
      default:
        var varHREF = preferredAccess + "://" + IP;
        if (port != "")
          varHREF = varHREF + ":" + port;
        varLink = varLink + "<a target='_blank' href='" + varHREF + "'";
        varLink = varLink + "'><img src=" + `${baseURL}` + "/img/ipnetwork.gif width=12 height=12>";
        break;
    }

    if (IP + "ac" != "ac")
      varLink = varLink + "&nbsp;" + IP;

    if (preferredAccess + "ac" != "ac")
      varLink = "&nbsp;" + varLink + "</A>";
    else if ((varAltLinkDescription + "ac") != "ac" && (varaltLink + "ac") != "ac")
      varLink = "<img src=" + `${baseURL}` + "/img/ie.gif border=0 height=12 width=12> <a href=" + varaltLink + " target=" + varDeviceID + "> " + varAltLinkDescription + "</a>";

    return varLink;
  }

  public static getPreferredAccess(baseURL, device) {

    var varLink = "";

    var preferredAccess, IP, port, varHostName,
      preferredAccess = device.PrefferedAccess;

    if (device.hasOwnProperty("PrefferedAccessDisplay"))
      IP = device.PrefferedAccessDisplay;
    else if (device.hasOwnProperty("ipOriginal"))
      IP = device.ipOriginal;
    else
      IP = device.ip;

    port = device.port;

    varHostName = device.hostname;

    if (device.hasOwnProperty("domain")) {
      if (device.domain != null && device.domain != "") {
        varHostName = varHostName + "." + device.domain;
      }
    }

    if (preferredAccess == null)
      preferredAccess = "";

    if (port == null)
      port = "";

    if (IP == null)
      IP = "";

    if (IP == "" && varHostName != "") {
      IP = varHostName;
    }

    if (IP == "" || preferredAccess == "" || preferredAccess == "0")
      return "";

    var getLink = function () {
      return preferredAccess + "://" + IP + (port != "" ? ":" + port : '')
    }

    var varIcon = "";
    var varHref = "";

    switch (preferredAccess) {
      case "RDP":
        varIcon = `${baseURL}` + "/img/rdp.gif";
        varHref = "/portal3/ajax-updates/devices/?rID=GetRemoteAccess&PA=RDP&IP=" + IP + "&Port=" + port;
        varLink = getLink();
        break;
      case "VNC":
        varIcon = `${baseURL}` + "/img/vnc.gif";
        varHref = getLink();
        varLink = getLink();
        break;
      case "Dialin":
        varIcon = `${baseURL}` + "/img/modem.gif";
        varHref = getLink();
        varLink = getLink();
        break;
      case "Telnet":
        varIcon = `${baseURL}` + "/img/telnet.gif";
        varHref = getLink();
        varLink = getLink();
        break;
      case "HTTP":
        varIcon = "assets/images/fi-xwluxx-link-wide.png";
        varHref = getLink();
        varLink = getLink();
        break;
      case "HTTPS":
        varIcon = "assets/images/fi-xwluxx-link-wide.png";
        varHref = getLink();
        varLink = getLink();
        break;
      case "SSH":
        varIcon = `${baseURL}` + "/img/putty.gif";
        varHref = getLink();
        varLink = getLink();
        break;
      default:
        varIcon = `${baseURL}` + "/img/ipnetwork.gif";
        varHref = getLink();
        varLink = getLink();
        break;
    }

    device.IPIcon = varIcon;
    device.IPHref = varHref;
    device.IPLink = varLink;
  }

  public static getPreferredAccessNew(baseURL, item) {

    var varIcon = "";
    var varHref = "";

    if (item.PreferredAccessURL != null && item.PreferredAccessURL != "" && item.PreferredAccessURL != undefined) {
      var preferredAccessSplit = item.PreferredAccessURL.toString().split("://");

      var preferredAccess = "";
      var URL = "";

      if (preferredAccessSplit.length > 0) {
        preferredAccess = preferredAccessSplit[0].toString().toUpperCase();

        if (preferredAccessSplit.length >= 1)
          URL = preferredAccessSplit[0];
      }
      else {
        item.PreferredAccessURL = "http://" + item.PreferredAccessURL;
      }

      switch (preferredAccess.toLowerCase().trim()) {
        case "rdp":
          varIcon = `${baseURL}` + "/img/rdp.gif";
          var rdpIP = "";
          var rdpPort = "";
          if (preferredAccessSplit.length > 1) {

            var rdpPortSplit = preferredAccessSplit[1].split(":");
            if (rdpPortSplit.length > 1) {
              rdpIP = rdpPortSplit[0];
              rdpPort = rdpPortSplit[1];
            }
            else {
              rdpIP = preferredAccessSplit[1];
            }
          }

          varHref = "/portal3/ajax-updates/devices/?rID=GetRemoteAccess&PA=RDP&IP=" + rdpIP + "&Port=" + rdpPort;
          if (!item.PreferredAccessTttle)
            item.PreferredAccessTttle = item.PreferredAccessURL;
          item.PreferredAccessURL = varHref;
          break;
        case "vnc":
          varIcon = `${baseURL}` + "/img/vnc.gif";

          if (!item.PreferredAccessTttle)
            item.PreferredAccessTttle = item.PreferredAccessURL;
          break;
        case "dialin":
          varIcon = `${baseURL}` + "/img/modem.gif";
          if (!item.PreferredAccessTttle)
            item.PreferredAccessTttle = item.PreferredAccessURL;
          break;
        case "telnet":
          varIcon = `${baseURL}` + "/img/telnet.gif";
          if (!item.PreferredAccessTttle)
            item.PreferredAccessTttle = item.PreferredAccessURL;
          break;
        case "http":
          varIcon = "assets/images/fi-xwluxx-link-wide.png";
          break;
        case "https":
          varIcon = "assets/images/fi-xwluxx-link-wide.png";
          break;
        case "ssh":
          if (!item.PreferredAccessTttle)
            item.PreferredAccessTttle = item.PreferredAccessURL;
          varIcon = `${baseURL}` + "/img/putty.gif";
          break;
        default:
          if (item.PreferredAccessURL.toString().indexOf("://") < 0)
            item.PreferredAccessURL = "http://" + item.PreferredAccessURL;
          varIcon = `${baseURL}` + "/img/ipnetwork.gif";
          break;
      }

      item.IPIcon = varIcon;
    }

  }


  public static getParameterByName(name, url = window.location.href) {
    name = name.replace(/[\[\]]/g, '\\$&');
    var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)'),
      results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
  }

  public static getSkipToken(variable, url = window.location.href) {
    var query = url;
    var vars = query.split('&');

    for (var i = 0; i < vars.length; i++) {
      var pair = vars[i].split('=');
      if (decodeURIComponent(pair[0]).indexOf(variable) >= 0) {
        return decodeURIComponent(pair[1]);
      }
    }
    console.log('Query variable %s not found', variable);
  }

  public static handleTemplateData(id) {
    if (id) {
      var templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
      var newTemplatesData = [];

      if (templatesData) {
        newTemplatesData = templatesData.filter(item => item.id.toString() !== id.toString());
      }

      if (newTemplatesData.length > 0) {
        localStorage.setItem('templateData', JSON.stringify(newTemplatesData));
      }
      else {
        localStorage.removeItem('templateData');
      }
    }
  }

  public static handleTemplateResponse(response, tabId, itemId, type) {
    let templates = [];

    try {
      const templatesData = localStorage.getItem('templateData') != '' ?
        JSON.parse(localStorage.getItem('templateData')) : undefined;

      if (templatesData) {
        const index = templatesData.findIndex(x => x.templateId == tabId
          && x.id == itemId && x.type == type);

        if (index >= 0) {
          for (const x of response) {
            for (const section of templatesData[index].sections) {
              if (section.SectionID == x.SectionID) {
                section.Fields = [...section.Fields, ...x.Fields];
              }
            };
          };

          console.log({ templatesData: templatesData, templatesDataSections: templatesData[index].sections });

          templates = templatesData[index].sections;
        }
        else {
          templates = response;
        }
      }
      else {
        templates = response;
      }
    }
    catch (err) {
      console.error(err);
    }

    return templates;
  }

  public static isUrl(url: string): boolean {
    if (!url) {
      return false;
    }

    return this.URL_REGEX.test(url);
  }

  /**
   * @deprecated use {@link getMessageFromIntegrationTestingResponse} instead.
   * @param response 
   */
  public static handleIntegrationTestingResponse(response) {
    if (!response.hasOwnProperty("Response")) {
      response["Response"] = "";
    }

    var html = response.Message + "<br><br><pre>" + response.Response + "<pre>";

    Swal.fire({
      icon: 'error',
      title: "Error",
      html: html
    });
  }

  public static getMessageFromIntegrationTestingResponse(response) {
    if (!response.hasOwnProperty("Response")) {
      response["Response"] = "";
    }

    const html = response.Message + "<br><br><pre>" + response.Response + "<pre>";
    return html;
  }

  /**
   * @deprecated
   * @param draftExists indicates if there is an existing draft
   * @param notes is the new notes object
   * @param oldNotes is the old notes object
   * @returns a Promise
   */
  public static confirmNotesDraft(draftExists: boolean, notes, oldNotes): Promise<any> {
    if (draftExists) {
      return Swal.fire({
        title: 'Do you want to publish the draft?',
        confirmButtonText: `Publish Now`,
        cancelButtonText: `Publish Later`,
        showCancelButton: true,
      }).then((result) => {
        if (result.isConfirmed) {
          return {
            notes: notes,
            save_draft: true
          }
        }
        else
          return {
            notes: oldNotes,
            save_draft: false
          }
      })
    }
    else {
      return new Promise<any>(resolve => {
        resolve({
          notes: notes,
          save_draft: true
        });
      });
    }
  }

  public static isO365File(fileName) {

    var isO365File = false;

    if (fileName) {
      var ext = this.getExtension(fileName).toLowerCase();

      switch (ext) {
        case "xls":
        case "xlsx":
        case "xlsm":
        case "xlsb":
        case "doc":
        case "docx":
        case "docm":
        case "ppt":
        case "pptx":
        case "pptm":
        case "wopitest":
        case "wopitestx":
        case "dot":
        case "dotx":
        case "pot":
        case "potx":
        case "potm":
        case "pps":
        case "ppsx":
        case "ppsm":
        case "odt":
        case "ods":
        case "odp":
          isO365File = true;
          break;
      }
    }

    return isO365File;
  }

  public static getExtension(path) {
    var basename = path.split(/[\\/]/).pop(),  // extract file name from full path ...
      // (supports `\\` and `/` separators)
      pos = basename.lastIndexOf(".");       // get last position of `.`

    if (basename === "" || pos < 1)            // if file name is empty or ...
      return "";                             //  `.` not found (-1) or comes first (0)

    return basename.slice(pos + 1);            // extract extension ignoring `.`
  }

  public static CheckPasswordAccess(response, current_user) {
    var PasswordAccess = true;
    if (response.hasOwnProperty("CredentialAccess")) {
      if (!response.CredentialAccess) {
        if (current_user.DenyEncryptCode ||
          !current_user.PasswordAccess) {
          PasswordAccess = false;
        }
      }
    }
    else {
      if (current_user.DenyEncryptCode ||
        !current_user.PasswordAccess) {
        PasswordAccess = false;
      }
    }

    return PasswordAccess;
  }

  public static handleTemplateFieldUpdates(newUpdates: FieldUpdate[], existingUpdates: FieldUpdate[]) {
    if (newUpdates && newUpdates.length > 0) {
      newUpdates.forEach((item: FieldUpdate) => {
        var found = false;
        existingUpdates.forEach((existingitem: FieldUpdate) => {
          if (existingitem.FieldID == item.FieldID) {
            existingitem.Value = item.Value;

            if (item.Field) 
              existingitem.Field.Notes = item.Field.Notes;

            if (existingitem.Field)
              existingitem.Field.FieldValue = item.Value;
            found = true;
          }
        })

        if (!found)
          existingUpdates.push(item);

      });
    }

    return existingUpdates;
  }
  /**
 * Format bytes as human-readable text.
 * 
 * @param bytes Number of bytes.
 * @param si True to use metric (SI) units, aka powers of 1000. False to use 
 *           binary (IEC), aka powers of 1024.
 * @param dp Number of decimal places to display.
 * 
 * @return Formatted string.
 */
  public static humanFileSize(bytes, si = false, dp = 1) {
    const thresh = si ? 1000 : 1024;

    if (Math.abs(bytes) < thresh) {
      return bytes + ' B';
    }

    const units = si
      ? ['kB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
      : ['KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB'];
    let u = -1;
    const r = 10 ** dp;

    do {
      bytes /= thresh;
      ++u;
    } while (Math.round(Math.abs(bytes) * r) / r >= thresh && u < units.length - 1);


    return bytes.toFixed(dp) + ' ' + units[u];
  }


  public static showRequiredError(msg) {
    Swal.fire({
      icon: 'error',
      title: "Please review required field(s)",
      html: msg
    });
  }

  public static validateTemplateFields(templateTabs: any, templateFieldsUpdates: any, sharedService: any, templatesList?: any) {
    // Loop through template tabs this.templateTabs
    var summary = "<table style='text-align: left;'>";

    let isValidate = true;
    templateTabs.forEach(templateTab => {
      // Get template fields by id
      const tempData = templateFieldsUpdates.filter((obj) => obj.TemplateID == templateTab.TabID);

      if (tempData.length > 0) {
        var templateData = [];
        templateData = this.filterTemplateFieldBaseOnVisible(templatesList, tempData);
        var visibleTemplateField = templateData ? templateData.filter((field) => field.Field['visible'] == true) : [];
        const data = sharedService.getBodyFields(visibleTemplateField.map(f => f.Field), 1);
        if (data.summary) {
          isValidate = false;
          summary = summary + "<tr><td style='color:red'><b>Tab: " + templateTab.TabName + "</b></td></tr>";
          summary = summary + data.summary;
        }
      }
    });

    if (!isValidate) {
      summary = summary + '</table>';
      //this.loader.hide();
      //this.saving = false;
      Helpers.showRequiredError(summary);
    }

    return isValidate;
  }

  /**
 * Translates seconds into human readable format of seconds, minutes, hours, days, and years
 * 
 * @param  {number} seconds The number of seconds to be processed
 * @return {string}         The phrase describing the amount of time
 */
  public static forHumans(seconds) {
    var levels = [
      [Math.floor(seconds / 31536000), 'Years'],
      [Math.floor((seconds % 31536000) / 86400), 'Days'],
      [Math.floor(((seconds % 31536000) % 86400) / 3600), 'Hours'],
      [Math.floor((((seconds % 31536000) % 86400) % 3600) / 60), 'Minutes'],
      [(((seconds % 31536000) % 86400) % 3600) % 60, 'Seconds'],
    ];
    var returntext = '';

    for (var i = 0, max = levels.length; i < max; i++) {
      if (levels[i][0] === 0) continue;
      returntext += ' ' + levels[i][0] + ' ' + (levels[i][0] === 1 ? levels[i][1].toString().substr(0, levels[i][1].toString().length - 1) : levels[i][1]);
    };
    return returntext.trim();
  }

  /**
   * Checks if the content is markdown and renders it properly when that is the case.
   * 
   * @param content is the content to be checked and parsed if contains markdown content.
   * @returns the rendered content
   */
  static renderMarkdownToHtml(content) {
    const markdown = md();
    if (content == null)
      content = "";
    // Check if markdown, very simple check here.
    if (content.includes('<span id="markdown" style="display:none">')) {
      const rendered = markdown.render(content
        .replace(/<\/p>/g, '\n')
        .replace(/<.*?>/g, '')
        .replace(/(\[*.+\]\(*.+\))/g, '\n$1\n')
      );
      return rendered;
    }
    else {
      return content;
    }
  }

  public getObjectArray() {
    this.objectArray = [
      { label: 'Account', value: 'Account' },
      { label: 'Agreement', value: 'Agreement' },
      { label: 'Contact', value: 'Contact' },
      { label: 'Configuration', value: 'Configuration' },
      { label: 'Cabinet', value: 'Cabinet' },
      { label: 'Document', value: 'Document' },
      { label: 'Device', value: 'Device' },
      { label: 'Facility', value: 'Facility' },
      { label: 'IPNetwork', value: 'IPNetwork' },
      { label: 'KB', value: 'KB' },
      { label: 'Site', value: 'Site' }]
    return this.objectArray;
  }

  transformLinkEditor(elem) {
    $(".fr-view").find('.itportal-fav-icon').parent().parent().remove();
    return;
    //try {
    //  var self = this;
    //  $(elem).find("a").each(function () {
    //    var title = $(this).html();
    //    var href = $(this).attr("href");
    //    if (href) {
    //      var canSkip = true;
    //      var that = $(this)
    //      if ($(this).attr("data-skip") == undefined)
    //        canSkip = false;

    //      if (href.indexOf(title) >= 0 && $(this).find(".itportal-fav-icon").length == 0 && !canSkip) {
    //        var iconLink = "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(href);

    //        $.ajax({
    //          async: false,
    //          type: "GET",
    //          url: "https://www.googleapis.com/customsearch/v1?key=" + self.config.config.APIKey + "&cx=" + self.config.config.CX + "&q=" + encodeURIComponent(href) + "&DDOut=JStr",
    //          contentType: "application/json; charset=utf-8",
    //          dataType: "json",
    //          success: function (data) {
    //            if (data) {
    //              if (data.items && data.items.length > 0) {
    //                title = data.items[0].title;
    //              }
    //            }

    //            that.attr("data-skip", "true");
    //            that.replaceWith('<p>' + that[0].outerHTML + '<br><a data-skip="true" href="' + href + '"><div style="background-color:white; border:1px solid grey; width:fit-content; border-radius:5px; padding:3px;"><img style="margin-top:0px !important" class="favIconImg itportal-fav-icon" src="' + iconLink + '"><span style="position: relative; top: 1px; right: 3px;" class="ml-1">' + title + '</span></div></a></p>');
    //          },
    //          error: function (response) {
    //            console.log(response);
    //          }
    //        });
    //      }
    //    }
    //  })
    //}
    //catch (e) {
    //}
  }

  transformLink(elem) {
    var self = this;
    $(elem).find("a").each(function () {
      $(this).click(function () {
        var _href = $(this).attr("href");
        //if (value.includes('href="#') || value.includes('href=#') || value.includes("href='#"))
        if (_href.indexOf("#") == 0) {
          var $anchor = $(this);
          $('html, body').animate({
            scrollTop: $($anchor.attr('href')).offset().top + "px"
          }, 100);
          event.preventDefault();
          return false;
        }
      });

      var title = $(this).html();
      var href = $(this).attr("href");
      if (href) {
        var canSkip = true;
        if ($(this).attr("data-skip") == undefined)
          canSkip = false;

        if (href.indexOf(title) >= 0 && $(this).find(".itportal-fav-icon").length == 0 && !canSkip) {
          var iconLink = "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(href);

          self.http.get<any>("https://www.googleapis.com/customsearch/v1?key=" + self.config.config.APIKey + "&cx=" + self.config.config.CX + "&q=" + encodeURIComponent(href) + "&DDOut=JStr").subscribe(data => {
            if (data) {
              if (data.items && data.items.length > 0) {
                title = data.items[0].title;
              }
            }

            $(this).attr("data-skip", "true");
            $(this).replaceWith('<p>' + $(this)[0].outerHTML + '<br><a data-skip="true" href="' + href + '"><div style="background-color:white; border:1px solid grey; width:fit-content; border-radius:5px; padding:3px;"><img style="margin-top:0px !important" class="favIconImg itportal-fav-icon" src="' + iconLink + '"><span style="position: relative; top: 1px; right: 3px;" class="ml-1">' + title + '</span></div></a></p>');

          })
        }
      }
    })
  }

  public static parseLink(link) {
    if (link) {
      if (link.toString().indexOf('://') >= 0 || link.toString().indexOf('://') >= 0) {
        return link.toString();
      } else {
        return 'http://' + link.toString();
      }
    }

    return "";
  }

  public static getTitle(title: string) {
    var titleArray = title.split('>');

    if (titleArray.length >= 1)
      return titleArray[1];

    return "";
  }

  public async parseURLMetaData(link) {
    try {
      var metaData = null;
      var title = "";
      if (link) {

        link = Helpers.parseLink(link);

        //var regex = new RegExp("^([0-9A-Za-z-\\.@:%_\+~#=]+)+((\\.[a-zA-Z]{2,3})+)(/(.)*)?(\\?(.)*)?");

        //if (!regex.test(link)) {
        //  return "";
        //}

        var data = await this.http.get<any>("https://www.googleapis.com/customsearch/v1?key=" + this.config.config.APIKey + "&cx=" + this.config.config.CX + "&q=" + encodeURIComponent(link) + "&DDOut=JStr").toPromise();
        if (data) {
          if (data.items && data.items.length > 0) {
            title = data.items[0].title;
          }
          else
            title = link;
        }
        else
          title = link;

        metaData = {
          title: title
        }

        return JSON.stringify(metaData);
        //'<p><a data-skip="true" href="' + Helpers.parseLink(link) + '"><div style="background-color:white; border:1px solid grey; width:fit-content; border-radius:5px; padding:3px;"><img class="favIconImg itportal-fav-icon" src="' + iconLink + '"><span class="ml-1">' + title + '</span></div></a><br><a href="' + Helpers.parseLink(link) + '">' + link + '</a></p>'
      }

      return metaData;
    }
    catch (e) {
      return "";
    }
  }

  public static setEditAllPromptLocalStorage() {
    const object = { timestamp: new Date() };
    localStorage.setItem(`EditAllPromptTimeStamp`, JSON.stringify(object));
  }

  public static shouldDisplayEditAllPrompt(): boolean {
    var editAllPromptTimeStamp = JSON.parse(localStorage.getItem(`EditAllPromptTimeStamp`));

    if (!editAllPromptTimeStamp) {
      return true;
    }

    const editAllPromptTimeStampViewedAt = new Date(editAllPromptTimeStamp.timestamp);

    const now = new Date();

    const diffTime = now.valueOf() - editAllPromptTimeStampViewedAt.valueOf();
    const diffInHours = diffTime / 1000 / 60 / 60;

    if (diffInHours > 24) {
      return true;
    }

    return false;

  }

  public static renameObject(translateValue, options: any = null) {
    if (options == null)
      if (localStorage.getItem('ObjectTypeConfiguration'))
        options = JSON.parse(localStorage.getItem('ObjectTypeConfiguration'));

    if (options && options.length > 0) {
      var splited = translateValue.split(" ");
      if (splited && splited.length) {
        splited.forEach((splitedObj) => {
          var lastChar = splitedObj.substr(splitedObj.length - 1);

          var renameObject = options.filter((obj) => splitedObj == obj.Type
            || splitedObj == obj.Type.toLowerCase() || splitedObj == obj.Type + "s"
            || splitedObj == obj.Type.toLowerCase() + "s");

          if (renameObject.length > 0) {
            var valueToReplace = '';
            if (lastChar == 's')
              valueToReplace = renameObject[0].ValuePlural
            else
              valueToReplace = renameObject[0].Value

            if (translateValue.includes(splitedObj.toLowerCase()))
              translateValue = translateValue.replace(splitedObj.toLowerCase(), valueToReplace);
            else
              translateValue = translateValue.replace(splitedObj, valueToReplace);
          }
        });
      }
    }

    translateValue = translateValue.replaceAll('&amp;', '&');
    translateValue = translateValue.replaceAll('&#39;', '\'');
    translateValue = translateValue.replaceAll('&gt;', '<');
    translateValue = translateValue.replaceAll('&lt', '>');

    return translateValue;
  }

  public static usescapeHTML(translateValue) {

    if (translateValue.includes('&quot;'))
      translateValue = translateValue.replaceAll('&quot;', '"');
    if (translateValue.includes('&apos;'))
      translateValue = translateValue.replaceAll('&apos;', "'");
    if (translateValue.includes('&lt;'))
      translateValue = translateValue.replaceAll('&lt;', '<');
    if (translateValue.includes('&gt;'))
      translateValue = translateValue.replaceAll('&gt;', '>');
    if (translateValue.includes('&amp;'))
      translateValue = translateValue.replaceAll('&amp;', '&');
    if (translateValue.includes('&#186;'))
      translateValue = translateValue.replaceAll('&#186;', 'º');
    if (translateValue.includes('&#163;'))
      translateValue = translateValue.replaceAll('&#163;', '£');
    return translateValue;
  }


  public parseUsernamePasswordPwned(record) {
    if (record.IsPasswordPwned == null || record.IsPasswordPwned == undefined) {
      record.PwnedStatus = "";
    }
    else {
      if (record.IsPasswordPwned == false) {
        record.PwnedStatus = "COMPLETED";
      }
      else {
        record.PwnedStatus = "ERROR";
      }
    }

    if (record.IsUserNamePwned == null || record.IsUserNamePwned == undefined) {
      record.PwnedStatusUserName = "";
    }
    else {
      if (record.IsUserNamePwned == "ACCESSDENIED") {
        record.PwnedStatusUserName = "Invalid API Key";
      }
      else if (record.IsUserNamePwned == "INVALIDEMAIL") {
        record.PwnedStatusUserName = "Invalid Email Address so can not check pwned status.";
      }
      else if (record.IsUserNamePwned == "PWNED") {
        record.PwnedStatusUserName = this.translate.instant('PwnedStatusUserNameError')
      }
      else if (record.IsUserNamePwned == "NO") {
        record.PwnedStatusUserName = this.translate.instant('langUserNameNotCompromised')
      }
      else if (record.IsUserNamePwned == "KEYNOTSETUP" || record.IsUserNamePwned == "KEYNOTSETUP") {
        record.PwnedStatusUserName = ""
      }
    }
  }

  public static tourStart(configData,callBack) {
    Swal.fire({
      icon: 'info',
      html: 'How about a quick guided tour?',
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      showCloseButton: true,
      showCancelButton: true,
    }).then((result) => {
      if (result.isConfirmed) {
        var dashboardTourTemp = JSON.stringify(GlobalConstants.guidedTour);
        var tourArray = JSON.parse(dashboardTourTemp);
        if ($('#sidebar').hasClass('topbar')) {
          tourArray.steps[5].selector = ".app-topbar .comapny-name-nav ";
          tourArray.steps[5].orientation = Orientation.Bottom;
          tourArray.steps[6].selector = ".app-topbar .companies ";
          tourArray.steps[6].orientation = Orientation.Bottom;
          tourArray.steps[7].selector = ".app-topbar .view ";
          tourArray.steps[7].orientation = Orientation.Bottom;
          tourArray.steps[8].selector = ".app-topbar .accounts ";
          tourArray.steps[8].orientation = Orientation.Bottom;
          tourArray.steps[9].selector = ".app-topbar .agreements ";
          tourArray.steps[9].orientation = Orientation.Bottom;
          tourArray.steps[10].selector = ".app-topbar .contacts ";
          tourArray.steps[10].orientation = Orientation.Bottom;
          tourArray.steps[11].selector = ".app-topbar .configurations ";
          tourArray.steps[11].orientation = Orientation.Bottom;
          tourArray.steps[12].selector = ".app-topbar .devices ";
          tourArray.steps[12].orientation = Orientation.Bottom;
          tourArray.steps[13].selector = ".app-topbar .documents ";
          tourArray.steps[13].orientation = Orientation.Bottom;
          tourArray.steps[14].selector = ".app-topbar .kbs ";
          tourArray.steps[14].orientation = Orientation.Bottom;
        }
        if (!GlobalConstants.clientId) {
          var index = tourArray.steps.findIndex((obj) => obj.title == 'Current Company');
          if (index != -1)
            tourArray.steps.splice(index, 1);
        }
        var size = configData.getScreenSize();
        if (size == 'sm' || size == 'xs') {
          var index = tourArray.steps.findIndex((obj) => obj.title == 'Theme');
          if (index != -1)
            tourArray.steps.splice(index, 1);
        }
        $('.collapse').removeClass('show');
        callBack(tourArray);
      }
    })
  }


  public static getUserID(currentUser) {
    if (currentUser.UserID)
      return currentUser.UserID;
    else
      return currentUser.userid;
  }


  public static filterTemplateFieldBaseOnVisible(templates, templateFieldsUpdates) {
    if (templates) {
      var isVisbleFalse = templates.filter((temp) => temp.Visible == false);
      templateFieldsUpdates.forEach((field) => {
        field.Field['visible'] = true;
      })
      if (templateFieldsUpdates && isVisbleFalse) {
        isVisbleFalse.forEach((tempFields) => {
          if (tempFields && tempFields.Fields) {
            tempFields.Fields.forEach((mainField) => {
              var isVisbleHideForFieldIndex = templateFieldsUpdates.findIndex((field) => field.Field.FieldID == mainField.FieldID)
              if (isVisbleHideForFieldIndex != -1)
                templateFieldsUpdates[isVisbleHideForFieldIndex].Field['visible'] = false;
            });
          }
        });
      }
      return templateFieldsUpdates;
    }
  }

  public calculateCRC(data: any[]): string {
    // Convert data to a stable string representation
    const stringData = this.getStableString(data);
    
    // CRC32 implementation
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < stringData.length; i++) {
      let byte = stringData.charCodeAt(i);
      crc ^= byte;
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
      }
    }
    return ((crc ^ 0xFFFFFFFF) >>> 0).toString(16);
  }

  private getStableString(data: any): string {
    // Sort object keys to ensure consistent ordering
    const sortObject = (obj: any): any => {
      if (Array.isArray(obj)) {
        return obj.map(sortObject);
      }
      if (obj && typeof obj === 'object') {
        return Object.keys(obj)
          .sort()
          .reduce((result: any, key) => {
            result[key] = sortObject(obj[key]);
            return result;
          }, {});
      }
      return obj;
    };

    // Create a stable string representation
    return JSON.stringify(sortObject(data));
  }


}
