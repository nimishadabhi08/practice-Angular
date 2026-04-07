import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, ChangeDetectorRef, NgZone } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { SitesService } from '../sites.service';
import { Subject, Subscription, throwError } from 'rxjs';
import { KEYS } from '../../../services/keys';
import { AddCredentialComponent } from '../../../shared/add-edit-credentials/add-edit-credentials.component';
import { ShareCredentialComponent } from '../../../shared/share-credentials/share-credentials.component';
import { AgmMap } from '@agm/core';
import { AddEditSiteModal } from '../add-edit-site/add-edit-site.component'
import { AppConfig } from '../../../app.config';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { Title, DomSanitizer } from '@angular/platform-browser';
import { PortalDetailsBase } from './../../../portal/base-classes/portal-details-base';
import { finalize, concatMap } from 'rxjs/operators';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { MoveSiteComponent } from './../move-site/move-site.component';
import { Contact } from '../../../shared/models/contact.model';
import { Tab } from '../../../shared/models/tab.model';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { AccountDatagridItem } from '../../../shared/models/account-datagrid-item';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { TranslateService } from '@ngx-translate/core';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';
import { Configuration } from '../../../shared/models/configuration.model';

declare const google: any;
declare let moment: any;

@Component({
  selector: 'details-site',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './details-site.template.html',
  encapsulation: ViewEncapsulation.None
})

export class DetailsSiteModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'account-edit';
  @ViewChild('detailsSiteModal') public detailsSiteModal: ModalDirective;
  @ViewChild('addEditCredentialModal', { static: true }) addEditCredentialModal: AddCredentialComponent;
  @ViewChild('shareCredentialModal', { static: true }) shareCredentialModal: ShareCredentialComponent;
  @ViewChild('addEditSiteModal', { static: true }) addEditSiteModal: AddEditSiteModal;
  @ViewChild('moveSiteModal', { static: true }) moveSiteModal: MoveSiteComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;

  moment = moment;
  public agmMap: AgmMap;
  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;
  loginPopUp: boolean = false;
  Siteid = 0;
  ClientID: any = 0;
  site: any;
  facility: any;
  interactions: any[] = [];
  credentialValue: any;
  folderValue: any;
  isAddFolder: boolean = false;
  relationshipInfo: any[] = [];
  accountRelations: any[] = [];
  companyRelations: any[] = [];

  agreementRelations: any[] = [];
  configObjectRelations: any[] = [];
  contactRelation: any[] = [];
  facilityRelation: any[] = [];
  ipNetworkRelation: any[] = [];
  kbRelation: any[] = [];
  deviceRelation: any[] = [];
  documentRelation: any[] = [];
  siteRelation: any[] = [];
  cabinetRelation: any[] = [];
  select2Options: any = {
    theme: 'bootstrap',
    width: '100%',
    // matcher: true,
    // allowClear: true,
    // multiple: true,
    // closeOnSelect: false,
    openOnEnter: true,
    // tslint:disable-next-line: no-shadowed-variable
    createSearchChoice: function (term, data) {
      if ($(data).filter(function () {
        return this.text.localeCompare(term) === 0;
      }).length === 0) {
        return { id: term, text: term };
      }
    },
    // data: [{ id: 0, text: 'story' }, { id: 1, text: 'bug' }, { id: 2, text: 'task' }]
  };
  isError: boolean = false;
  errorMessage: string;
  siteValue: any;
  templateTabs: any;
  showRevisedText: boolean = false;
  notes: any;
  revisionOptions: any[];
  showRevision: boolean = false;
  selectedRevision: any;
  revisedText: any;
  showDiv: boolean = true;
  public changeInfo: ChangeInfo;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  locations: any[] = [];
  lat: number;
  lng: number;
  info: string = " ";
  title: string;
  zoom: number = 17;
  protected map: any;
  geocoder: any;
  devicesValue: any[] = [];
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  private readonly baseURL = this._config.config.rootURL;
  relatedForms: any;
  activeFolderTab: string = 'list';
  objectKeys = Object.keys;
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string;
  noteDate: string;
  columns: number = 4;
  facilityList: any[] = [];
  cabinetList: any[] = [];
  ipNetworkList: any[] = [];
  DiagramImage: boolean;
  relatedAccountList: AccountDatagridItem[];
  relatedAgreementList: any[];
  relatedContactList: any[];
  dateFormatForMoment: string;
  timeFormatForMoment: string = 'HH:mm';
  contactsInSite: number = 0;
  logs: any;
  public cols: Array<any> = [
    { field: 'deviceType', title: 'Device Type', name: 'deviceType', sort: '', langKey: 'langType', sortable: true, selected: true, },
    { field: 'hostname', title: 'Device', name: 'hostname', sort: '', langKey: 'langHostName', sortable: true, selected: true, },
    { field: 'location', title: 'Location', name: 'location', sort: '', langKey: 'langLocation', sortable: true, selected: true, },
    { field: 'ip', title: 'IP Address', name: 'ip', sort: '', langKey: 'langIPAddress', sortable: true, selected: true, },
    { field: 'Description', title: 'Description', name: 'Description', sort: '', langKey: 'langDescription', sortable: true, selected: true, },
    { field: 'Make', title: 'Make', name: 'Make', sort: '', langKey: 'langMake', sortable: true, selected: true, },
    { field: 'Model', title: 'Model', name: 'Model', sort: '', langKey: 'langModel', sortable: true, selected: true, },
  ];

  showDevicesList: boolean = false;
  accessDeniedResponse: any = null;
  relatedContacts: Contact[];
  relatedConfig: any[];
  public contactColumns: Array<any> = [
    { field: 'itemType', title: 'Contact Type', name: 'itemType', langKey: 'langContactType', sortable: true, selected: true, },
    { field: 'item', title: 'Contact', name: 'item', langKey: 'langItem', sortable: true, selected: true, },
    { field: 'Description', title: 'Description', name: 'Description', langKey: 'langDescription', sortable: true, selected: true, },
    { field: 'email', title: 'Email', name: 'email', langKey: 'langEmail', sortable: true, selected: true, },
    { field: 'Telephone', title: 'Phone', name: 'Telephone', langKey: 'langPhone', sortable: true, selected: true, },
    { field: 'techtel', title: 'Mobile', name: 'techtel', langKey: 'langMobile', sortable: true, selected: true, },
  ];
  public showContacts: boolean = false;
  public showConfig: boolean = false;
  activeTabId: any;
  siteResponse: any;

  constructor(
    injector: Injector,
    private route: ActivatedRoute,
    public router: Router,
    protected sitesService: SitesService,
    private storageManager: LocalStoreManager,
    private _config: AppConfig,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    toastr: ToastrService,
    sharedService: SharedService,
    private loader: LoaderService,
    private translate: TranslateService,
    private ngZone: NgZone
  ) {
    super(injector);

    this.paramsSub = this.route.params.subscribe(params => {
      this.resetTabs();
      this.Siteid = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getSite();
    });
  }

  protected mapReady(map) {
    this.map = map;
  }

  ngOnInit(): void {
    this.sharedService.getSiteList(0, this.ClientID, '&BreadCrumb=1').subscribe(response => {
      if (response && response.dataGrid) {
        this.objectsToBreadcrumb = response.dataGrid.map(o => ({
          label: `${o.itemType} - ${o.item}`,
          value: o.itemID.toString()
        }));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingBreadcrumbError'));
      throw error;
    });
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'Site') {
      this.getSite();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  async getSite(val?) {
    try {
      this.siteResponse = await this.sitesService.getSite(this.Siteid, this.ClientID, 'View').toPromise();
      this.handleSiteResponse(this.siteResponse, val);

      const dropdown = await this.getDropdown(this.ClientID, this.siteResponse);

      dropdown.Items.push({
        ItemIcon: 'fa fa-print',
        ItemName: 'Print'
      });

      if (this.siteResponse.hasOwnProperty('InOut')) {
        if (this.siteResponse.InOut === null || this.siteResponse.InOut === undefined || this.siteResponse.InOut === true) {
          dropdown.Items.push({
            ItemName: this.translate.instant('langMarkOut'),
            ItemIcon: 'fa fa-toggle-off',
            ItemValue: OptionValues.MarkOut,
          });
        }
        else {
          dropdown.Items.push({
            ItemName: this.translate.instant('langMarkIn'),
            ItemIcon: 'fa fa-toggle-on',
            ItemValue: OptionValues.MarkIn,
          });
        }
      }

      this.handleDropdownResponse(dropdown);

      this.checkNoteBit();
    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingSiteError'));

      this.router.navigate(['app/sites']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.site && (this.site.NoteBit || this.site.noteBit) && this.shouldDisplayNoteBitWarning('site', this.Siteid)) {
      this.displayNoteBitWarning();
    }
  }


  handleSiteResponse(response: any, val?: any): any {
    if (response) {
      if (response.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
        this.accessDeniedResponse = response;
      }
      else if (response.Error) {
        this.isError = true;
        this.errorMessage = response.Error;
      }
      else {
        this.site = { ...response };
        if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
          this.getCredentials();
        }
        this.isError = false;
        this.site.Synopsis = this.utilities.setUpSynopsis(this.site.Synopsis, this.columns);

        this.site.telephone = this.site.telephone == 'null' ? '' : this.site.telephone;
        this.site.fax = this.site.fax == 'null' ? '' : this.site.fax;
        this.site.Notes = this.site.Notes == 'null' ? '' : this.site.Notes;

        this.siteValue = response;
        this.site.ContactName = this.site.ContactName ? this.site.ContactName == ' ' ? '' : this.site.ContactName : '';
        if (response.ClientName) {
          //localStorage.setItem('company', response.ClientName);
          //localStorage.setItem('clientId', this.ClientID.toString());
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.ClientName);
          this.refreshCompanyName.emit();
        }

        const generalTab = document.getElementById('tab-General-detail');
        const generalTabContent = document.getElementById('tab-General');
        if (generalTab && generalTabContent) {
          generalTab.className = 'nav-link active';
          generalTabContent.className = 'tab-pane show active';
        }

        this.site.Notes = (this.site.Notes == null || this.site.Notes == "null") ? "" : this.site.Notes;
        if (this.site.Tabs) {
          this.site.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }
          });

          this.templateTabs = this.site.Tabs.filter(x => x.TabType === 'Templates');
          this.site.Tabs = this.site.Tabs.filter(x => x.TabType !== 'Templates');

          if (this.site.Changes) {
            this.site.Tabs.push({ Count: this.site.ChangeCount, TabName: "Changes", TabType: "Tab" })
          }

          this.isSheetTab = false;
          this.isDrawTab = false;

          this.resetRelations();
          if (this.utilities.shouldDisplayRelationships(this.current_user) && this.site.Tabs.find(x => x.TabName === 'Relationships')) {
            this.getRelationShips({ TabName: 'Relationships' });
          }

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();

          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.site.Tabs = this.site.Tabs.filter((tab) => tab.TabName != 'Changes');
        }

        this.sharedService.setTitle(response.HTMLTitle);

        if (this.site.filename != null) {
          let filenameExtension = this.site.filename;
          filenameExtension = filenameExtension.slice(filenameExtension.length - 3, filenameExtension.length);
          if (filenameExtension == 'png' || filenameExtension == 'jpg') {
            this.DiagramImage = true;
          } else {
            this.DiagramImage = false;
          }
        }

        this.helpers.handleInOutResponse(this.site);
      }
    }
  }

  resetRelations() {
    this.relationshipInfo = [];
    this.relationshipInfo = [];
    this.accountRelations = [];
    this.companyRelations = [];
    this.agreementRelations = [];
    this.configObjectRelations = [];
    this.contactRelation = [];
    this.facilityRelation = [];
    this.ipNetworkRelation = [];
    this.kbRelation = [];
    this.deviceRelation = [];
    this.documentRelation = [];
    this.siteRelation = [];
    this.cabinetRelation = [];
  }

  public getTab(tab: Tab): void {
    switch (tab.TabName) {
      case 'Facilities':
        this.getFacilities();
        break;

      case 'Cabinets':
        this.getCabinets();
        break;

      case 'IP Networks':
        this.getIPNetworks();
        break;

      case 'Folders':
        this.getFolders();
        break;

      case 'Credentials':
        this.getCredentials();
        break;

      case 'Interaction':
        this.getInteractionsForSite();
        break;

      case 'Relationships':
        this.getRelationShips(tab);
        break;

      case 'Devices':
        this.getAssignedDevices();
        break;

      case 'Changes':
        this.getChanges();
        break;

      case 'Map':
        this.getMap();
        break;

      case 'Forms':
        this.getRelatedForms();
        break;

      case 'Accounts':
        this.getRelatedAccounts();
        break;

      case 'Contacts':
        this.getContacts();
        break;

      case 'Agreement':
        this.getRelatedAgreements();
        break;

      case 'Configurations':
        this.getConfigurations();
        break;

      case 'Logs': {
        if (this.shouldLoadTab(tab.TabName)) 
          this.getLogs(tab);
        break;
        }
    }
  }

  private getContacts() {
    this.sharedService.getContacts(this.siteValue.SiteID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.showContacts = true;
      this.relatedContacts = response;
    }, error => {
      this.toastr.error(this.translate.instant('langGettingContactsError'));
      throw error;
    });
  }

  private getConfigurations() {
    this.sharedService.getConfigs(this.siteValue.SiteID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.showConfig = true;
      this.relatedConfig = response;
    }, error => {
      this.toastr.error(this.translate.instant('langGettingContactsError'));
      throw error;
    });
  }
  
  private getRelatedAccounts() {
    this.loader.show();
    this.sharedService.getRelatedObjects('AccountList', null, null, this.siteValue.SiteID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.relatedAccountList = response;
    }, error => {
      this.toastr.error(this.translate.instant('langGettingAccountsError'));
      throw error;
    });
  }

  private getRelatedAgreements() {
    this.loader.show();
    this.sharedService.getRelatedObjects('AgreementList', null, null, this.siteValue.SiteID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.relatedAgreementList = response;
    }, error => {
      this.toastr.error(this.translate.instant('langGettingAgreementsError'));
      throw error;
    });
  }

  private getRelatedContacts() {
    this.loader.show();
    this.sharedService.getRelatedObjects('ContactList', null, null, this.siteValue.SiteID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.relatedContactList = response;
    }, error => {
      this.toastr.error(this.translate.instant('langGettingContactsError'));
      throw error;
    });
  }

  getIPNetworks() {
    this.loader.show();
    this.sharedService.getRelatedObjects('IPNetworkList', this.ClientID, null, this.siteValue.SiteID)
      .subscribe(response => {
        this.ipNetworkList = response;
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  onMouseOver(title, gm) {
    this.title = title.replace(',', '\n');
    this.title = this.title.replace(/,/g, ' , ');

  }

  getCabinets() {
    this.loader.show();
    this.sharedService.getRelatedObjects('CabinetList', this.ClientID, null, this.siteValue.SiteID)
      .subscribe(response => {
        this.cabinetList = response;
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getFacilities() {
    this.loader.show();
    this.sharedService.getRelatedObjects('FacilityList', this.ClientID, null, this.siteValue.SiteID)
      .subscribe(response => {
        this.facilityList = response;
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getGeneralTableColumns() {
    //const objects = ['Configs', 'ContactGroups', 'DeviceLinks', 'Devices', 'Documents', 'Services'];
    //for (const keys of objects) {
    //  if (keys === 'ContactGroups' || keys == 'DeviceLinks') {
    //    continue;
    //  }

    //  if (this.site.Synopsis[keys]) {
    //    this.site.Synopsis[keys].newItems = [];
    //    let count = 0;
    //    for (let row = 0; row < this.site.Synopsis[keys].Items.length / this.columns; row++) {
    //      const arr = [];
    //      for (let i = count; i < this.columns + count; i++) {
    //        arr.push(this.site.Synopsis[keys].Items[i]);
    //      }
    //      count += this.columns;
    //      this.site.Synopsis[keys].newItems.push(arr);
    //    }
    //  }
    //}

    for (const keys in this.site.Synopsis) {
      if (this.site.Synopsis[keys] && this.site.Synopsis[keys].Items) {
        this.site.Synopsis[keys].newItems = [];
        let count = 0;

        if (this.site.Synopsis[keys].Icon)
          this.site.Synopsis[keys].Icon = this.site.Synopsis[keys].Icon.replace("fa fas", "fas ").replace("fa fa ", "fa ");

        for (let row = 0; row < this.site.Synopsis[keys].Items.length / this.columns; row++) {
          const arr = [];
          for (let i = count; i < this.columns + count; i++) {
            if (this.site.Synopsis[keys].Items[i]
              && this.site.Synopsis[keys].Items[i].Icon)

              this.site.Synopsis[keys].Items[i].Icon =
                this.site.Synopsis[keys].Items[i].Icon.replace("fa fas", "fas").replace("fa fa ", "fa ");

            arr.push(this.site.Synopsis[keys].Items[i]);
          }
          count += this.columns;
          this.site.Synopsis[keys].newItems.push(arr);
        }
      }
    }
  }

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  goToContact(contactId?: number) {
    if (contactId) {
      return [`/app/contacts/${this.ClientID}/${contactId}`];
    } else {
      return [`/app/contacts/${this.ClientID}/${this.site.ContactID}`];
    }
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  gotoDevices(deviceTypeID, deviceID?, clientID?) {
    if (deviceID)
      return [`/app/devices/${clientID}/${deviceID}`];
    else
      return [`/app/devices/${deviceTypeID}`];
  }

  editModal(template) {
    const record = {
      siteID: this.site.SiteID,
      clientID: this.site.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditSiteModal.show(record);
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('site', this.Siteid, this.site.Notes);
    this.isConfirmation = true;
    this.confirmationMessage = this.site.Notes;
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.site.notename;
    this.showUpOnceADay = "Site Popup is displayed once per day";
    this.noteDate = this.site.notedate;
  }

  deleteSite(site) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + site.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Site';
    this.confirmationId = site.SiteID;
    this.confirmationType = 'Site';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Site': this.confirmDeleteSite(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteSite(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.site.SiteID, this.ClientID, 'Site').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langSiteDeleteSuccess'));
            this.isError = true;
            this.errorMessage = 'Site Deleted successfully';
          }
          else if (response.Status == "ActionRequired") {
            this.moveSiteModal.show(this.site.SiteID, this.ClientID, response);
          }
          else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else if (response.Message) {
              this.toastr.error(response.Message,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langSiteDeleteError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langSiteDeleteError'));
        this.closeConfirmation();
      });
    } else {
      this.closeConfirmation();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  getRevisions() {
    this.loader.show();
    this.sitesService.getRevisions(this.ClientID, this.Siteid)
      .subscribe(response => {
        if (response) {
          this.notes = response;
          this.revisionOptions = this.notes.NotesRevisions.map(r => ({
            label: `${moment(r.SubmitDate).format(this.dateFormatForMoment)}-${moment(r.SubmitTime).format(this.timeFormatForMoment)} - ${r.Name} - ${r.RevisionType}`,
            value: `${moment(r.SubmitDate).format(this.dateFormatForMoment)}-${moment(r.SubmitTime).format(this.timeFormatForMoment)} - ${r.Name} - ${r.RevisionType}`
          }));
          this.showRevision = true;
        }
        this.loader.hide();
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  onChange(val) {
    this.showRevisedText = true;
    this.revisedText = this.sanitizer.bypassSecurityTrustHtml(val);
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.Siteid, this.ClientID, 'site').subscribe(response => {
      if (response) {
        this.relationshipInfo = response;
        if (this.relationshipInfo) {
          this.accountRelations = this.relationshipInfo.filter(x => x.ItemType == 'Account');
          this.companyRelations = this.relationshipInfo.filter(x => x.ItemType == 'Company');
          this.agreementRelations = this.relationshipInfo.filter(x => x.ItemType == 'Agreement');
          this.configObjectRelations = this.relationshipInfo.filter(x => x.ItemType == 'ConfigObject');
          this.contactRelation = this.relationshipInfo.filter(x => x.ItemType == 'Contact');
          this.facilityRelation = this.relationshipInfo.filter(x => x.ItemType == 'Facility');
          this.ipNetworkRelation = this.relationshipInfo.filter(x => x.ItemType == 'IPNetwork');
          this.kbRelation = this.relationshipInfo.filter(x => x.ItemType == 'KB');
          this.deviceRelation = this.relationshipInfo.filter(x => x.ItemType == 'Device');
          this.documentRelation = this.relationshipInfo.filter(x => x.ItemType == 'Document');
          this.cabinetRelation = this.relationshipInfo.filter(x => x.ItemType == 'Cabinet');
          this.siteRelation = this.relationshipInfo.filter(x => x.ItemType == 'Site');
          this.saveLoadedTab(tab.TabName);
        }
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getFolders() {
    this.loader.show();
    this.sharedService.getFolders(this.Siteid, this.ClientID, 'Site').subscribe(response => {
      if (response) {
        response.Folders = response.Folders.filter(x => !x.Deleted)
        this.folderValue = response;
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  expandAll() {
    this.showDiv = !this.showDiv;
  }

  expandSingle(i) {
    const folder = document.getElementById(`name_${i}`);
    folder.style.display = folder.style.display == 'block' ? 'none' : 'block';
  }

  expandCreds(i) {
    const creds = document.getElementById(`creds_${i}`);
    creds.style.display = (creds.style.display == 'block' || creds.style.display == '') ? 'none' : 'block';
  }

  getCredentials() {
    this.loader.show();
    this.sharedService.getCredentials(this.Siteid, 'site', this.ClientID).subscribe(response => {
      if (response) {
        this.credentialValue = response;
        if (this.credentialValue['LocalCredentials'].length > 10) {
          this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
            return [item.Type];
          });
        }
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  editCredential(credential) {
    this.addEditCredentialModal.show(credential, 'Site', true, this.ClientID);
  }

  shareCredential(credential?) {
    this.shareCredentialModal.show(this.siteValue.ClientID, this.siteValue.SiteID, 'Site', credential);
  }

  getInteractionsForSite() {
    this.loader.show();
    this.sharedService.getInteractions(this.Siteid, 'site', this.ClientID).subscribe(response => {
      if (response) {
        this.interactions = response.Interactions;
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getChanges() {
    this.loader.show();
    this.sharedService.getChanges(this.Siteid, this.ClientID, 'Site').subscribe(response => {
      if (response) {
        this.changeInfo = response;
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getAssignedDevices() {
    this.loader.show();
    this.sitesService.getAssignedDevices(this.siteValue.SiteID, this.ClientID)
      .subscribe(response => {
        this.devicesValue = response;
        this.showDevicesList = true;
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  getMap() {
    this.canShowMap = true;
    this.loader.show();
    this.sharedService.getMaps(this.Siteid, 'Site', this.ClientID).subscribe(response => {
      if (response) {
        this.locations = response.Locations;

        if (this.locations.length > 0) {
          this.lat = parseFloat(this.locations[0].latitude);
          this.lng = parseFloat(this.locations[0].longitude);

          if (this.map && this.locations[0].latitude != 0) {
            this.map.setCenter({ lat: parseFloat(this.locations[0].latitude), lng: parseFloat(this.locations[0].longitude) });
          }

          if (this.locations.length != 0 && this.locations[0].latitude == 0 && this.locations[0].longitude == 0) {
            this.geocodeAddress(this.locations[0].address, this.locations[0].addressid, this.locations[0].object,
              this.locations[0].objectidname, this.locations[0].objectid, this.locations[0].objectname, this.locations[0].clientid,
              this.locations[0].random);
          }
        }

        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  geocodeAddress(address, addressID, object, objectidname, objectid, objectName, clientID, random) {
    if (!this.geocoder) this.geocoder = new google.maps.Geocoder();
    this.geocoder.geocode({
      'address': address
    }, (results, status) => {

      if (status == 'OK') {
        // decompose the result
        if (results[0].geometry) {

          this.locations[0].latitude = results[0].geometry.location.lat();
          this.locations[0].longitude = results[0].geometry.location.lng();
          this.lat = this.locations[0].latitude;
          this.lng = this.locations[0].longitude;

          if (this.map) {
            // this.zoom = 50;
            this.map.setCenter({ lat: this.locations[0].latitude, lng: this.locations[0].longitude });
          }

          this.updateAddressgeocode(addressID, results[0].geometry.location, status);
        }
      } else if (status === google.maps.GeocoderStatus.OVER_QUERY_LIMIT) {
        console.log('Geocode was not successful for the following reason: ' + status);
        this.restartGeocoding();
      } else {
        console.log('Geocode was not successful for the following reason: ' + status);
        this.updateAddressgeocode(addressID, '(0,0)', status);
        this.locations.shift();
      }
    });
  }

  restartGeocoding() {
    setTimeout(() => {
      this.getMap();
    }, 5000);
  }

  updateAddressgeocode(addressID, addressGeocode, geocodeStatus) {
    this.sharedService.updateLatLong(addressID, addressGeocode, geocodeStatus).subscribe(response => {
      if (response) {

      }
    }, error => {
      console.log('error', error);
    });
  }

  // devicelink(link) {
  //   link.split('&').map((val) => {
  //     let _ar = val.includes("DeviceTypeID=");
  //     if (_ar == true) {
  //       let p = val.split('DeviceTypeID=');
  //       let url = '/app/devices/' + p[1] + "/" + p[1];
  //       console.log(url);
  //       this.router.navigate([url]);
  //     }
  //   });
  // }

  // configLink(link) {
  //   console.log(link);
  //   link.split('&').map((val) => {
  //     console.log(val);
  //   })
  // }

  // contactLink(link){
  //   console.log(link);
  //   link.split('&').map((val) => {
  //     console.log(val);
  //   })
  // }

  dateConversion(dateValue) {
    const date = new Date(dateValue);
    return (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();
  }

  getRelatedForms() {
    this.loader.show();
    this.sharedService.getRelatedForms('Site', this.site.SiteID, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.relatedForms = response;
          this.loader.hide();
        }
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  setFolderTab(tab: 'list' | 'gallery') {
    this.activeFolderTab = tab;
  }

  fetchFolderGallery(folder) {
    if (!folder.gallery) {
      this.loader.show();
      this.sharedService.getFolderGallery(folder.ItemID, this.ClientID, folder.ItemType, folder.FolderID).subscribe(res => {
        if (res.files) {
          folder.gallery = res.files;
          this.loader.hide();
        }
      });
    }
  }

  navigateToURL(credential) {
    if (this.URLIsValid(credential.Url)) {
      window.open(credential.Url, '_blank');
    } else {
      this.editCredential(credential);
    }
  }

  URLIsValid(url: string): boolean {
    if (url.includes('://'))
      return true;
    else
      return false;
  }

  public hasContact(): boolean {
    try {
      if (this.site.Synopsis.ContactGroups.length > 0) {
        this.site.Synopsis.ContactGroups.forEach(contact => {
          if (contact.ItemCount > 0) {
            return true;
          }
        });
      }

      return false;

    } catch (error) {
      return false;
    }
  }

  gotoFacility(facilityId: number) {
    return [`/app/facilities/${this.ClientID}/${facilityId}`];
  }

  goToCabinet(cabinetId: number) {
    return [`/app/cabinets/${this.ClientID}/${cabinetId}`];
  }

  goToIpNetwork(ipNetworkId: number) {
    return [`/app/ipnetworks/${this.ClientID}/${ipNetworkId}`];
  }

  public removeAddress(siteId: number) {
    this.site.address1 = null;
    this.site.address2 = null;
    this.site.city = null;
  }

  public navigateToO365Event(link: string) {
    this.loader.show();
    this.sharedService.getO365Link(link).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Success === true && response.link) {
        window.open(response.link, '_blank');
      } else {
        if (response.hasOwnProperty("Message"))
          this.toastr.error(response.Message);
        else
          this.toastr.error(this.translate.instant('langOpening0365EditorError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langOpening0365EditorError'));
      throw error;
    });
  }

  public accessList(object, option) {
    switch (option.option) {
      case 'Turn Subscription on!':
        this.switchSubscription(object, option);
        return;
      case 'Turn Subscription off!':
        this.switchSubscription(object, option);
        return;
      case 'Add Facility':
        this.addFacility();
        return;
      case 'Password Changes':
        this.pwdChangeList();
        return;
      case 'Print':
        if (this.credentialValue || this.objectIncludeCredentials(object)) {
          this.displayPasswordsUnmasked.show();
        } else {
          this.printPDF();
        }
        return;
    }

    if (option.itemValue === OptionValues.MarkIn || option.itemValue === OptionValues.MarkOut) {
      this.toggleInOut({
        inOut: this.site.InOut === null || this.site.InOut === undefined || this.site.InOut === true ? false : true,
        id: this.site.SiteID,
        clientID: this.site.ClientID,
      });
    }
  }

  public async printPDF(shouldGetPasswords?) {
    this.displayPasswordsUnmasked.close();
    this.loader.show();
    this.sitesService.printReport([{ ID: this.site.SiteID, ClientID: this.site.ClientID }], shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj)),
      finalize(() => {
        this.loader.hide();
      })
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, (err) => {
      console.error(err);
      this.toastr.error(this.translate.instant('langPrintingPDFError'));
    });
  }

  addFacility() {
    var url = '/app/add-facility?siteID=' + this.Siteid + '&clientID=' + this.ClientID;
    this.router.navigateByUrl(url);
  }
  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, this.Siteid, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.Siteid, object.ItemType);
        } else {
          this.toastr.error(this.translate.instant('langChangingSubscriptionError'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  goToForms(form) {
    return [`/app/forms/${this.ClientID}/${form.FormInstanceID}`];
  }

  public navigateToContactType(contactTypeId: number) {
    return [`/app/contacts/${contactTypeId}`];
  }

  public navigateToContact(clientId: number, contactId: number) {
    return [`/app/contacts/${clientId}/${contactId}`];
  }

  goToObject(type, id) {
    return [`/app/${type}/${id}`];
  }

  moveSiteCompleted() {
    this.isError = true;
    this.errorMessage = 'Site Deleted successfully';
  }

  copyToClipboard(event: MouseEvent) {
    this.utilities.checkIfNothingSelectedElseCopyToClipboard(event);
  }

  checkCount(count) {
    if (!count)
      return false;
    else if (count === '')
      return false;
    else if (count == 0)
      return false;
    else
      return true;
  }


  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.detailedNotes.getDetailedNotes(this.Siteid, this.ClientID, "Site");
    }
    else if (tab.TabName == 'Sheets')
      this.isSheetTab = true;
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
    }

  showDiagram() {
    this.relationShipDiagram.show(this.Siteid, "Site", this.site.Title);
  }


  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.site.Notes = revision[0].RevisionText;
    }
    else
      this.showRevision = false;
  }
  /**
   * Toggles/marks the object as in or out.
   * 
   * @param val is the value to be sent to the endpoint.
   */
  toggleInOut(val: MarkInOutModel) {
    this.confirmStatusModal.show(val, 'site');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.site.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.site.AlertActive = response.AlertActive;
    const option = this.siteResponse.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
    if (response.inOut === null || response.inOut === undefined || response.inOut === true) {
      option.ItemName = this.translate.instant('langMarkOut');
      option.ItemIcon = 'fa fa-toggle-off';
      option.ItemValue = OptionValues.MarkOut;
    }
    else {
      option.ItemName = this.translate.instant('langMarkIn');
      option.ItemIcon = 'fa fa-toggle-on';
      option.ItemValue = OptionValues.MarkIn;
    }
    this.handleDropdownResponse(this.siteResponse.ObjectOptions);
  }


  pwdChangeList() {
    const obj = {
      type: 'Site',
      itemID: this.Siteid,
      clientID: this.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  toogleClickEvent(template) {
    this.editModal(template);
  }

  getLogs(tab: any) {
    this.loader.show();
    this.sitesService.getLogs(this.Siteid, this.ClientID).subscribe(response => {
      if (response) {
        this.logs = response;
        this.loader.hide();
        this.saveLoadedTab(tab.TabName);
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }
}
