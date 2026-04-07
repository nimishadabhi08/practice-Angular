import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { fal } from '@fortawesome/pro-light-svg-icons';
import { GuidedTour, Orientation } from 'ngx-guided-tour';

declare let moment: any;

@Injectable({
  providedIn: 'root',
})

export class templateData {
  public templateId: number;
  public sections: any[];
  public id: number;
  public type: string;
  
}

export class GlobalConstants {

  public static settings: any;
  public static clientId = "";
  public static companyName = "";
  public static templateData: templateData[];
  public static permalink: string;
  public static typeChange: boolean = false;
  public static isPortalLinkModalModalOpen: boolean = false;
  public static isChangeModeModalOpen: boolean = false;
  public static editorMode = "";
  public static logFeedData: any;

  public static guidedTour: GuidedTour = {
    tourId: 'purchases-tour',
    useOrb: false,
    steps: [
      {
        title: 'Logo',
        selector: '.sidebar-header',
        content: 'Full branding for your portal site and login page.',
        orientation: Orientation.Right
      },
      {
        title: 'Search Bar',
        selector: '.navbar-form',
        content: "Type anything in this search bar to get to it quickly.  Ex. Enter 'handover' to go to this company.  Enter 'exchange' to find an exchange server. Other example searchs: Firewall, vmware, adp",
        orientation: Orientation.Bottom
      },
      {
        title: 'Notifications',
        selector: '.dropdown-toggle-notifications',
        content: 'Get notified on expiring device warranties, agreements, kb articles, and accounts. You can also get email notifications sent to you.',
        orientation: Orientation.Bottom
      },
      {
        title: 'Add/Import',
        selector: '#add-and-import-dropdown-toggle',
        content: 'Add/Import items',
        orientation: Orientation.Bottom
      },
      {
        title: 'Theme',
        selector: '.custom_toogle',
        content: 'Customized Theme',
        orientation: Orientation.TopRight
      },
      {
        title: 'Current Company',
        selector: '.comapny-name-nav',
        content: 'If you see this purple bar, then all data show in the menus below pertain to this company.',
        orientation: Orientation.Right
      },
      {
        title: 'Companies',
        selector: '.companies',
        content: "Expand to list a defined groups of companies, or find a company like 'Handover'",
        orientation: Orientation.Right
      },
      {
        title: 'Groupings',
        selector: '.view',
        content: 'List objects by Site, IP Networks, AD Domains, Rack Cabinets, and Facilities (Buildings in Sites). Also enumerate all services in a company.',
        orientation: Orientation.Right
      },
      {
        title: 'Accounts',
        selector: '.accounts',
        content: 'Accounts can be used to record credential logins, subscription, and support accounts used by a particular company. Examples: AD Logins, Office365, Domain Registrars',
        orientation: Orientation.Right
      },
      {
        title: 'Agreements',
        selector: '.agreements',
        content: 'Keep track and get expiration notifications on agreements like license keys, support contracts, certificates, and SLAs.',
        orientation: Orientation.Right
      },
      {
        title: 'Contacts',
        selector: '.contacts',
        content: 'Record information regarding a variety of users and consultants that work for a company',
        orientation: Orientation.Right
      },
      {
        title: 'Configurations',
        selector: '.configurations ',
        content: 'Examples of configurations includes applications, websites, disks, LUNs, applications, USB Drives, and Scheduled Tasks.',
        orientation: Orientation.Right,
      },
      {
        title: 'Devices',
        selector: '.devices',
        content: 'Record your Servers, workstations, firewalls, switches, printers, and any other device type you wish to define.',
        orientation: Orientation.Right
      },
      {
        title: 'Documents',
        selector: '.documents',
        content: 'Save important files, images, and notes about your environment as documents and relate them to devices and other objects. Sample documents include build books, diagrams, check lists, forms, DR documentation, policies and procedures. A repository can have no attached files, one main attached file, or sets of folders with associated files.',
        orientation: Orientation.Right
      },
      {
        title: 'KBs',
        selector: '.kbs',
        content: 'Create searchable knowledge base articles. KB articles should be used as general how to guides regarding the technologies that you use to support your infrastructure. ',
        orientation: Orientation.Right
      },
      {
        title: 'Tools',
        selector: '#notifications-dropdown-toggle',
        content: 'Access Admin settings,Password Settings,Report, User Settings and Log out',
        orientation: Orientation.Left
      }
    ]
  };

  public static receivedEditorFullScreenCommand: boolean = false;


  public static public = {
    permalink : "",
    publicPassword: "",
    globalpublicPassword: "",
    encryptionKey : ""
  }

  constructor(
    private toastr: ToastrService,
  ) {

  }

  public static setCompany(_clientID, _companyName) {
    this.clientId = _clientID;
    this.companyName = _companyName;
  }

  public static getCompany() {
    return {
      clientId: this.clientId,
      companyName: this.companyName
    }
  }

  public static setPermalink(permalink) {
    this.public.permalink = permalink;
  }

  public static getPermalink() {
    return this.public.permalink;
  }

  public static setPublicPassword(value) {
    this.public.publicPassword = value;
  }

  public static setGlobalPublicPassword(value) {
    this.public.globalpublicPassword = value;
  }

  public static setEncryptionKey(value) {
    this.public.encryptionKey = value;
  }
}
