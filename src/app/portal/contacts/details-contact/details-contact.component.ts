import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, NgZone } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ContactsService } from './../contacts.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Subscription, throwError } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { AddEditContactModal } from '../add-edit-contact/add-edit-contact.component';
import { KEYS } from '../../../services/keys';
import { AccessListModalComponent } from '../../../shared/access-list/access-list.component';
import { PWDAccessListModalComponent } from '../../../shared/pwd-access-list/pwd-access-list.component';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { Title, DomSanitizer } from '@angular/platform-browser';
import { PortalDetailsBase } from '../../base-classes/portal-details-base';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { finalize, concatMap } from 'rxjs/operators';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { parseBreadcrumbObjects } from '../../utils/base-details.utils';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { Column } from '../../../shared/sorting-table/column.model';
import { LoaderService } from '../../../components/loader/loader.service';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { TranslateService } from '@ngx-translate/core';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';


declare const google: any;
declare let moment: any;

@Component({
  selector: 'details-contact',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './details-contact.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsContactModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'contact-edit';
  @ViewChild('detailsContactModal') public detailsContactModal: ModalDirective;
  @ViewChild('addEditContactModal', { static: true }) addEditContactModal: AddEditContactModal;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @ViewChild('pwdAccessListModalComponent', { static: true }) pwdAccessListModalComponent: PWDAccessListModalComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;

  moment = moment;
  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;
  ContactID = 0;
  ClientID: any = 0;
  interactions: any[] = [];
  interactionCount: number = 0;
  logs: any;
  relationshipInfo: any[] = [];
  accountRelations: any[] = [];
  companyRelations: any[] = [];
  title: string;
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
  contact: any;
  folderValue: any;
  showDiv: boolean = true;
  credentialValue: any;
  public changeInfo: ChangeInfo;
  locations: any[] = [];
  lat: any;
  lng: any;
  protected map: any;
  geocoder: any;
  zoom: number = 16;
  showRevision: boolean = false;
  readonly baseURL = this._config.config.rootURL;
  templates: any[] = [];
  isTemplateTab: boolean = false;
  templateTabId: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  isError: boolean = false;
  errorMessage: string = '';
  skillsValue: any;
  templateTabs: any;
  notes: any;
  revisedText: any;
  showRevisedText: boolean = false;
  devicesValue: any;
  relatedForms: any;
  objectKeys = Object.keys;
  activeFolderTab: string = 'list';
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string;
  noteDate: string;
  dateFormatForMoment: string;
  accessDeniedResponse: any = null;

  public assignedDeviceColumns: Array<Column> = [
    { header: 'Device Type', field: 'DeviceType', sortable: true, langKey: 'langType', selected: true },
    { header: 'Device', field: 'HostName', sortable: true, langKey: 'langHostName', selected: true },
    { header: 'Description', field: 'Description', sortable: true, langKey: 'langDescription', selected: true }
  ];
  public assignedConfigurationColumns: Array<any> = [
    { field: 'CitName', header: 'Configuration Type', name: 'CitName', sortable: true, langKey: 'langType', selected: true },
    { field: 'CiName', header: 'Configuration', name: 'CiName', sortable: true, langKey: 'langName', selected: true },
    { field: 'CiDescription', header: 'Description', name: 'CiDescription', sortable: true, langKey: 'langDescription', selected: true }
  ];
  perPageList: any = [10, 25, 50, 100];
  page: number = 1;
  itemsPerPage: number = 10;
  maxSize: number = 5;
  numPages: number = 1;
  length: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.assignedConfigurationColumns },
    filtering: { filterString: '' },
    className: ['contact-table', 'table-striped', 'table-bordered']
  };

  showDevicesList: boolean = false;
  activeTabId: any;
  paginatedList: any;
  filteredList: any;
  startPage: any;
  paginatedDeviceList: any;
  filteredDeviceList: any;
  deviceLength: number;
  deviceNumPages: number;
  deviceItemsPerPage: any;
  deviceTtemsPerPage: number;
  contactGroups: any[] = [];
  contactGroupDisplay: boolean = true;
  constructor(
    injector: Injector,
    private _config: AppConfig,
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected contactsService: ContactsService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    private loader: LoaderService,
    private ngZone: NgZone,
    private translate: TranslateService
  ) {
    super(injector);
    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.ContactID = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getContact();
    });


    this.contact = {
      Name: '',
      ClientID: 0,
      ExpireDate: undefined,
      Description: '',
      Representative: '',
      WebSite: '',
      TechTel: '',
      SalesTel: '',
      Fax: 0,
      ContactID: 0
    };

  }

  // tslint:disable-next-line: no-shadowed-variable
  protected mapReady(map) {
    this.map = map;
  }

  ngOnInit(): void {
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'Contact') {
      this.getContact();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }


  onMouseOver(title, gm) {
    this.title = title.replace(',', '\n');
    this.title = this.title.replace(/,/g, ' , ');
  }

  close() {
    this.detailsContactModal.hide();
  }

  async getContact(val?) {

    try {
      const contactResponse = await this.contactsService.getContact(this.ContactID, this.ClientID, 'View').toPromise();
      this.handleContactResponse(contactResponse, val);

      const dropdown = await this.getDropdown(this.ClientID, contactResponse, this.ContactID, 'Contact');
      dropdown.Items.push({
        ItemIcon: 'fa fa-print',
        ItemName: 'Print'
      });

      if (this.contact && this.contact.hasOwnProperty('InOut')) {
        if (this.contact.InOut === null || this.contact.InOut === undefined || this.contact.InOut === true) {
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
      this.getContactGroup();

      if (val)
        this.resetTabs();

    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingContactsError'));

      this.router.navigate(['app/contacts']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.contact && (this.contact.notebit || this.contact.NoteBit) && this.shouldDisplayNoteBitWarning('contact', this.ContactID)) {
      this.displayNoteBitWarning();
    }
  }


  handleContactResponse(response: any, val?: any): any {
    if (response) {
      if (response.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
        this.accessDeniedResponse = response;
      }
      if (response.Error) {
        this.isError = true;
        this.errorMessage = response.Error;
      }
      else {
        this.isError = false;
        this.contact = response;

        if (response.ClientName) {
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.ClientName, 'Contact').subscribe(res => {
            this.refreshCompanyName.emit();
          });
        }

        this.contact.Notes = this.contact.Notes == 'null' ? '' : this.contact.Notes;
        this.changeContactTitle();
        if (this.contact.Error) {
          this.errorMessage = response.Error;
          this.toastr.error(this.contact.Error);
          this.router.navigate(['/login']);
        } else {
          if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
            this.getCredentials();
          }
          const generalTab = document.getElementById('tab-General-detail');
          const generalTabContent = document.getElementById('tab-General');
          if (generalTab && generalTabContent) {
            generalTab.className = 'nav-link active';
            generalTabContent.className = 'tab-pane show active';
          }

          if (this.contact.Tabs) {
            this.contact.Tabs.filter(x => {
              if (document.getElementById('tab-' + x.TabName)) {
                document.getElementById('tab-' + x.TabName).className = 'tab-pane';
              }
            });

            this.templateTabs = this.contact.Tabs.filter(x => x.TabType === 'Templates');
            this.contact.Tabs = this.contact.Tabs.filter(x => x.TabType !== 'Templates');

            if (this.contact.Changes) {
              this.contact.Tabs.push({ Count: this.contact.ChangeCount, TabName: "Changes", TabType: "Tab" })
            }

            this.isSheetTab = false;
            this.isDrawTab = false;

            if (this.contact.Thumbnail) {
              this.contact.ThumbnailSafe = this.sanitizer.bypassSecurityTrustResourceUrl(this.contact.Thumbnail);
            }

            this.resetRelations();
            if (this.utilities.shouldDisplayRelationships(this.current_user) && this.contact.Tabs.find(x => x.TabName === 'Relationships')) {
              this.getRelationShips({ TabName: 'Relationships' });
            }

            const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();
            if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
              this.contact.Tabs = this.contact.Tabs.filter((tab) => tab.TabName != 'Changes');
          }
          this.sharedService.setTitle(response.HTMLTitle);
          this.helpers.handleInOutResponse(response);
        }
      }

      this.objectsToBreadcrumb = parseBreadcrumbObjects(response);

      this.CheckPasswordAccess(response, this.current_user);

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

  changeContactTitle() {
    const newTitle = this.contact.Title.replace(this.contact.FullName, '');
    this.contact.Title = newTitle;
  }

  getRevisions() {
    this.contactsService.getRevisions(this.ClientID, this.ContactID)
      .subscribe(response => {
        if (response) {
          this.notes = response;
          this.showRevision = true;
        }
      }, error => {
        console.log(error);
      });
  }

  onChange(val) {
    this.showRevisedText = true;
    this.revisedText = this.sanitizer.bypassSecurityTrustHtml(val);
  }

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(
      this.ContactID, 'Contact', this.ClientID).subscribe(response => {
        if (response) {
          this.interactionCount = response.InteractionsCount;
          this.interactions = response.Interactions;
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
        this.loading = false;
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.ContactID, this.ClientID, 'Contact').subscribe(response => {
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
          this.siteRelation = this.relationshipInfo.filter(x => x.ItemType == 'Site');
          this.cabinetRelation = this.relationshipInfo.filter(x => x.ItemType == 'Cabinet');
        }
        this.saveLoadedTab(tab.TabName);

        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getFolders(tab: any) {
    this.folderValue = null;
    this.loader.show();
    this.sharedService.getFolders(
      this.ContactID, this.ClientID, 'Contact').subscribe(response => {
        if (response) {
          response.Folders = response.Folders.filter(x => !x.Deleted);
          this.folderValue = response;
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
        this.loading = false;
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getCredentials(tab?: any) {
    this.loader.show();
    this.sharedService.getCredentials(
      this.ContactID, 'Contact', this.ClientID).subscribe(response => {
        if (response) {
          this.credentialValue = response;
          if (this.credentialValue['LocalCredentials'].length > 10) {
            this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
              return [item.Type];
            });
          }
          if (tab)
            this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
        this.loading = false;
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

  getChanges(tab: any) {
    this.loader.show();
    this.sharedService.getChanges(this.ContactID, this.ClientID, 'Contact').subscribe(response => {
      if (response) {
        this.changeInfo = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
      this.loading = false;
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getMap(tab: any) {
    this.canShowMap = true;
    this.loader.show();
    this.sharedService.getMaps(this.ContactID, 'Contact', this.ClientID).subscribe(response => {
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
        this.saveLoadedTab(tab.TabName);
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
      this.getMap({ TabName: 'Map' });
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

  editModal(template) {
    const record = {
      ContactID: this.ContactID,
      clientid: this.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditContactModal.show(record);
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('contact', this.ContactID, this.contact.Notes);
    this.isConfirmation = true;
    this.confirmationMessage = this.contact.Notes;
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.contact.notename;
    this.showUpOnceADay = "Contact Popup is displayed once per day";
    this.noteDate = this.contact.notedate;
  }

  deleteContact(contact) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + contact.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Contact';
    this.confirmationId = contact.ContactID;
    this.confirmationType = 'Contact';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Contact': this.confirmDeleteContact(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteContact(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.ContactID, this.ClientID, 'Contact').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langContactDeletedSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langContactDeletedSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(response.Reason);
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('error: ', error);
        this.toastr.error(this.translate.instant('langContactDeleteingError'));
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

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  getSkills(tab: any) {
    this.loader.show();
    this.sharedService.getSkills(this.contact.ContactID, 'Edit')
      .subscribe(response => {
        this.skillsValue = response;
        this.loader.hide();
        this.saveLoadedTab(tab.TabName);
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getDevices(tab: any) {
    this.sharedService.getAssignedDevices(this.ContactID, this.ClientID, 'View')
      .subscribe(response => {
        this.devicesValue = response;
        this.loader.hide();
        this.showDevicesList = true;

        this.paginatedList = this.devicesValue.Configurations.slice(0, this.itemsPerPage);
        this.filteredList = this.devicesValue.Configurations;
        this.length = parseInt(this.devicesValue.Configurations.length);
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);

        this.paginatedDeviceList = this.devicesValue.Devices.slice(0, this.itemsPerPage);
        this.filteredDeviceList = this.devicesValue.Devices;
        this.deviceLength = parseInt(this.devicesValue.Devices.length);
        this.deviceNumPages = (this.deviceLength % this.deviceItemsPerPage) == 0
          ? (this.length / this.deviceItemsPerPage)
          : (Math.floor((this.length / this.deviceTtemsPerPage)) + 1);
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  gotoDevices(deviceTypeID, deviceID?) {
    if (deviceID)
      return [`/app/devices/${this.ClientID}/${deviceID}`];
    else
      return [`/app/devices/${deviceTypeID}`];
  }

  public gotoConfigs(configTypeId: number, configId?: number) {
    if (configId)
      return [`/app/configurations/${this.ClientID}/${configId}`];
    else
      return [`/app/configurations/${configTypeId}`];
  }

  contactAccessList(contact) {
    const obj = {
      type: 'Contact',
      itemID: contact.ContactID,
      clientID: contact.ClientID
    };
    this.accessListModalComponent.show(obj);
  }

  accessList(contact, option) {
    switch (option.option) {
      case 'Contact Access':
        this.contactAccessList(contact);
        break;
      case 'PWD Access':
        this.pwdAccessList(contact);
        break;
      case 'Turn Subscription on!':
        this.switchSubscription(contact, option);
        break;
      case 'Turn Subscription off!':
        this.switchSubscription(contact, option);
        break;
      case 'Password Changes':
        this.pwdChangeList();
        return;
      case 'Print':
        if (this.credentialValue || this.objectIncludeCredentials(contact)) {
          this.displayPasswordsUnmasked.show();
        } else {
          this.printPDF();
        }

        break;
    }

    if (option.itemValue === OptionValues.MarkIn || option.itemValue === OptionValues.MarkOut) {
      this.toggleInOut({
        inOut: this.contact.InOut === null || this.contact.InOut === undefined || this.contact.InOut === true ? false : true,
        id: this.contact.ContactID,
        clientID: this.contact.ClientID,
      });
    }
  }

  public async printPDF(event?) {
    this.loader.show();
    this.displayPasswordsUnmasked.close();

    this.contactsService.printPdf([{ ContactID: this.ContactID, ClientID: this.ClientID }], event).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj)),
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langPrintngContactError'));
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, object.ContactID, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.ContactID, 'Contact');
        } else {
          this.toastr.error(this.translate.instant('langChangingSubscriptionError'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  pwdAccessList(contact) {
    const obj = {
      type: 'Contact',
      itemID: contact.ContactID,
      clientID: contact.ClientID
    };
    this.pwdAccessListModalComponent.show(obj);
  }

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('Contact', this.contact.ContactID, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.relatedForms = response;
          this.saveLoadedTab(tab.TabName);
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


  displayEditButton() {
    return this.contact.EditPermissions ||
      (this.contact.ContactID == this.current_user.MyContactID &&
        this.current_user.AccessLevel == 0 &&
        this.current_user.Inventory === false);
  }

  navigateToSite() {
    const path = `/app/sites/${this.contact.ClientID}/${this.contact.SiteID}`;
    this.router.navigateByUrl(path);
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  public removeAddress(contactId: number) {
    this.contact.address1 = null;
    this.contact.address2 = null;
    this.contact.city = null;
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
          this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      throw error;
    });
  }

  goToForms(form) {
    return [`/app/forms/${this.ClientID}/${form.FormInstanceID}`];
  }


  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    if (tab.TabName == 'Folders' && this.shouldLoadTab(tab.TabName))
      this.getFolders(tab);
    else if (tab.TabName == 'Credentials' && this.shouldLoadTab(tab.TabName))
      this.getCredentials(tab);
    else if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractions(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Changes' && this.shouldLoadTab(tab.TabName))
      this.getChanges(tab);
    else if (tab.TabName == 'Map' && this.shouldLoadTab(tab.TabName))
      this.getMap(tab);
    else if (tab.TabName == 'Skills' && this.shouldLoadTab(tab.TabName))
      this.getSkills(tab);
    else if (tab.TabName == 'Assigned Devices' && this.shouldLoadTab(tab.TabName))
      this.getDevices(tab);
    else if (tab.TabName == 'Forms' && this.shouldLoadTab(tab.TabName))
      this.getRelatedForms(tab);
    else if (tab.TabName === 'Sheets' && this.shouldLoadTab(tab.TabName)) {
      this.isSheetTab = true;
    }
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.detailedNotes.getDetailedNotes(this.contact.ContactID, this.ClientID, "Contact");
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
    else if (tab.TabName == 'Logs' && this.shouldLoadTab(tab.TabName)) {
      this.getLogs(tab);
    }
  }

  showDiagram() {
    this.relationShipDiagram.show(this.contact.ContactID, "Contact", this.contact.FullName);
  }



  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.contact.Notes = revision[0].RevisionText;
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
    this.confirmStatusModal.show(val, 'Contact');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.contact.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.contact.AlertActive = response.AlertActive;
    const option = this.contact.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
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
    this.handleDropdownResponse(this.contact.ObjectOptions);
  }


  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedList = this.filteredList.slice(event.first, end);
  }

  firstSortBy = (function () {
    function e(arg) {
      arg.thenSortBy = sort;
      return arg
    }

    function sort(y, x) {
      x = this;
      return e(function (a, b) {
        return x(a, b) || y(a, b)
      })
    }
    return e
  })();

  public changeDeviceSort(event): any {
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        this.filteredDeviceList = Object.assign([], this.filteredDeviceList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return -1;
            } else if (sortV1 > sortV2) {
              return 1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
        ));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredDeviceList = Object.assign([], this.filteredDeviceList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return 1;
            } else if (sortV1 > sortV2) {
              return -1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
        ));
      }
    }

    this.paginatedDeviceList = this.filteredDeviceList.slice(0, this.deviceItemsPerPage);
    this.deviceLength = parseInt(this.filteredDeviceList.length);
    this.page = 1;
    this.deviceNumPages = (this.length % this.deviceItemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return -1;
            } else if (sortV1 > sortV2) {
              return 1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
        ));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return 1;
            } else if (sortV1 > sortV2) {
              return -1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
        ));
      }
    }

    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    try {
      this.filteredList = this.utilities.searchCombined(config, this.devicesValue.Configurations);
      this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }


  getContactGroup() {
    this.loader.show();
    this.contactsService.getContactsGroups(this.contact.ContactID, this.contact.ClientID)
      .subscribe(response => {
        if (response) {
          this.contactGroups = response.Groups;
          if (response.Groups) {
            var groupSelected = response.Groups.filter((group) => group.Selected == true);
            if (groupSelected && groupSelected.length > 0)
              this.contactGroupDisplay = true;
            else
              this.contactGroupDisplay = false;
          }
        }
        this.loader.hide();
      }, (error) => {
        this.loader.hide();
      });

  }


  pwdChangeList() {
    const obj = {
      type: 'Contact',
      itemID: this.ContactID,
      clientID: this.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  getIcon(record) {
    if (record) {
      let icon = record.itemImage || record.img || record.icon;
      if (icon) {
        if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
          return icon;
        } else {
          return "fa " + icon;
        }
      }
    }
    return "";
  }

  toogleClickEvent(template) {
    this.editModal(template);
  }


  getLogs(tab: any) {
    this.loader.show();
    this.contactsService.getLogs(this.ContactID, this.ClientID).subscribe(response => {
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
