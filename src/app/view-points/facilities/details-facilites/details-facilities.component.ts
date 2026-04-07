import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, NgZone } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from '../../../forms/elements/elements.data';
import { Subscription, throwError } from 'rxjs';
import { FacilitiesService } from '../facilities.service';
import { KEYS } from '../../../services/keys';
import { AppConfig } from '../../../app.config';
import { AgmMap } from '@agm/core';
import { AddEditFacilitiesModal } from '../add-edit-facilites/add-edit-facilities.template';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { finalize, concatMap, takeUntil } from 'rxjs/operators';
import { AddCredentialComponent } from '../../../shared/add-edit-credentials/add-edit-credentials.component';
import { Title, DomSanitizer } from '@angular/platform-browser';
import { ShareCredentialComponent } from '../../../shared/share-credentials/share-credentials.component';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { PortalDetailsBase } from './../../../portal/base-classes/portal-details-base';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';

declare const google: any;
declare let moment: any;

@Component({
  selector: 'details-facility',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './details-facilites.template.html',
  encapsulation: ViewEncapsulation.None
})

export class DetailsFacilitesModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'account-edit';
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('detailsCabinetModal') public detailsCabinetModal: ModalDirective;
  @ViewChild('addEditFacilityModal', { static: true }) addEditFacilityModal: AddEditFacilitiesModal;
  @ViewChild('addEditCredentialModal', { static: true }) addEditCredentialModal: AddCredentialComponent;
  @ViewChild('shareCredentialModal', { static: true }) shareCredentialModal: ShareCredentialComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;

  moment = moment;
  private paramsSub: Subscription;
  category: any;
  public agmMap: AgmMap;
  popUp: number;
  loginPopUp: boolean = false;
  facilityId = 0;
  ClientID: any = 0;
  facility: any;
  folderValue: any;
  credentialValue: any;
  isAddFolder: boolean = false;
  interactions: any[] = [];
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
  current_user: any;
  isError: boolean = false;
  errorMessage: string;
  facilityValue: any;
  options: any[] = [];
  templateTabs: any;
  public changeInfo: ChangeInfo;
  locations: any[] = [];
  lat: number;
  lng: number;
  info: string = " ";
  title: string;
  zoom: number = 17;
  protected map: any;
  geocoder: any;
  showDiv: boolean = true;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  notes: any;
  showRevision: boolean = false;
  revisedText: any;
  showRevisedText: boolean = false;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  devicesValue: any[] = [];
  relatedForms: any;
  objectKeys = Object.keys;
  activeFolderTab: string = 'list';
  private readonly baseURL = this._config.config.rootURL;
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string;
  noteDate: string;
  DiagramImage: boolean;
  dateFormatForMoment: string;
  accessDeniedResponse: any = null;
  logs: any;
  public columns: Array<any> = [
    { field: 'deviceType', title: 'Device Type', name: 'deviceType', sort: '', langKey: 'langType', selected: true, sortable: true, },
    { field: 'hostname', title: 'Device', name: 'hostname', sort: '', langKey: 'langHostName', selected: true, sortable: true, },
    { field: 'location', title: 'Location', name: 'location', sort: '', langKey: 'langLocation', selected: true, sortable: true, },
    { field: 'ip', title: 'IP Address', name: 'ip', sort: '', langKey: 'langIPAddress', selected: true, sortable: true, },
    { field: 'Description', title: 'Description', name: 'Description', sort: '', langKey: 'langDescription', selected: true, sortable: true, },
    { field: 'Make', title: 'Make', name: 'Make', sort: '', langKey: 'langMake', selected: true, sortable: true, },
    { field: 'Model', title: 'Model', name: 'Model', sort: '', langKey: 'langModel', selected: true, sortable: true, },
  ];
  showDevicesList: boolean = false;

  cabinetList: any[] = [];
  activeTabId: any;
  facilityResponse: any;

  constructor(
    injector: Injector,
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected facilitiesService: FacilitiesService,
    private _config: AppConfig,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    sharedService: SharedService,
    private ngZone: NgZone,
    toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService,
  ) {

    super(injector);

    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.facilityId = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getfacility();
    });
  }

  // tslint:disable-next-line: no-shadowed-variable
  protected mapReady(map) {
    this.map = map;
  }

  ngOnInit(): void {
    this.sharedService.getFacilityList(0, this.ClientID, '&BreadCrumb=1').subscribe(response => {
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

    if (init && init == 'Facility') {
      this.getfacility();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  select2Changed = (event) => { };

  async getfacility(val?) {
    try {
      this.facilityResponse = await this.facilitiesService.getFacility(this.facilityId, this.ClientID, 'View').toPromise();
      this.handleFacilityResponse(this.facilityResponse, val);

      const dropdown = await this.getDropdown(this.ClientID, this.facilityResponse, this.facilityId, 'Facility');
      dropdown.Items.push({
        ItemIcon: 'fa fa-print',
        ItemName: 'Print'
      });

      if (this.facilityResponse.hasOwnProperty('InOut')) {
        if (this.facilityResponse.InOut === null || this.facilityResponse.InOut === undefined || this.facilityResponse.InOut === true) {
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

      if (val)
        this.resetTabs();
    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingFacilityError'));

      this.router.navigate(['app/facilities']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.facility && (this.facility.NoteBit || this.facility.noteBit) && this.shouldDisplayNoteBitWarning('facility', this.facilityId)) {
      this.displayNoteBitWarning();
    }
  }


  handleFacilityResponse(response: any, val?: any): any {
    if (response) {
      if (response.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
        this.accessDeniedResponse = response;
      }
      else if (response.Error) {
        this.isError = true;
        this.errorMessage = response.Error;
      } else {

        this.facility = response;
        if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
          this.getCredentials();
        }
        this.isError = false;
        this.facilityValue = response;

        if (response.ClientName) {
          //localStorage.setItem('company', response.ClientName);
          //localStorage.setItem('clientId', this.ClientID.toString());
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.ClientName);
          this.refreshCompanyName.emit();
        }

        this.facility.ContactName = this.facility.ContactName ? this.facility.ContactName == ' ' ? '' : this.facility.ContactName : '';
        this.facility.Notes = (this.facility.Notes == null || this.facility.Notes == "null") ? "" : this.facility.Notes;

        const generalTab = document.getElementById('tab-General-detail');
        const generalTabContent = document.getElementById('tab-General');
        if (generalTab && generalTabContent) {
          generalTab.className = 'nav-link active';
          generalTabContent.className = 'tab-pane show active';
        }

        if (this.facility.Tabs) {
          this.facility.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }
          });

          this.templateTabs = this.facility.Tabs.filter(x => x.TabType === 'Templates');
          this.facility.Tabs = this.facility.Tabs.filter(x => x.TabType !== 'Templates');

          if (this.facility.Changes) {
            this.facility.Tabs.push({ Count: this.facility.ChangeCount, TabName: "Changes", TabType: "Tab" })
          }

          this.isSheetTab = false;
          this.isDrawTab = false;

          this.resetRelations();
          if (this.utilities.shouldDisplayRelationships(this.current_user) && this.facility.Tabs.find(x => x.TabName === 'Relationships')) {
            this.getRelationShips({ TabName: 'Relationships' });
          }

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();
          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.facility.Tabs = this.facility.Tabs.filter((tab) => tab.TabName != 'Changes');

        }
        this.sharedService.setTitle(response.HTMLTitle);
        if (this.facility.filename != null) {
          let filenameExtension = this.facility.filename;
          filenameExtension = filenameExtension.slice(filenameExtension.length - 3, filenameExtension.length);
          if (filenameExtension == 'png' || filenameExtension == 'jpg') {
            this.DiagramImage = true;
          } else {
            this.DiagramImage = false;
          }
        }

        this.helpers.handleInOutResponse(response);
        this.CheckPasswordAccess(response, this.current_user);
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

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  onMouseOver(title, gm) {
    this.title = title.replace(',', '\n');
    this.title = this.title.replace(/,/g, ' , ');
  }

  getRevisions() {
    this.facilitiesService.getRevisions(this.ClientID, this.facilityId)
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

  editModal(template) {
    const record = {
      facilityID: this.facilityId,
      clientID: this.facility.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditFacilityModal.show(record);
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('facility', this.facilityId, this.facility.Notes);
    this.isConfirmation = true;
    this.confirmationMessage = this.facility.Notes;
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.facility.notename;
    this.showUpOnceADay = "Facility Popup is displayed once per day";
    this.noteDate = this.facility.notedate;
  }

  deleteFacility(facility) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + facility.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Facility';
    this.confirmationId = `${this.facilityId}`;
    this.confirmationType = 'Facility';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Facility': this.confirmDeleteAccount(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteAccount(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.facilityId, this.ClientID, 'Facility').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langFacilityDeletedSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langFacilityDeletedSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langFacilityDeleteError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langFacilityDeleteError'));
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

  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  getFolders(tab: any) {
    this.folderValue = null;
    this.loader.show();
    this.sharedService.getFolders(this.facilityId, this.ClientID, 'Facility').subscribe(response => {
      if (response) {
        response.Folders = response.Folders.filter(x => !x.Deleted)
        this.folderValue = response;
        this.saveLoadedTab(tab.TabName);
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

  goToContact(val?) {
    if (val) {
      return [`/app/contacts/${this.facility.ClientID}/${val}`];
    } else {
      return [`/app/contacts/${this.facility.ClientID}/${this.facility.ContactID}`];
    }
  }

  getCredentials(tab?: any) {
    this.loader.show();
    this.sharedService.getCredentials(
      this.facilityId, 'Facility', this.ClientID).subscribe(response => {
        if (response) {
          this.credentialValue = response;
          if (this.credentialValue['LocalCredentials'].length > 10) {
            this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
              return [item.Type];
            });
          }
          if (tab)
            this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });


  }

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.facilityId, 'Facility', this.ClientID).subscribe(response => {
      if (response) {
        this.interactions = response.Interactions;
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });

  }

  getMap(tab: any) {
    this.canShowMap = true;
    this.loader.show();
    this.sharedService.getMaps(this.facilityId, 'Facility', this.ClientID).subscribe(response => {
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

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.facilityId, this.ClientID, 'Facility').subscribe(response => {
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
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getChanges(tab: any) {
    this.loader.show();
    this.sharedService.getChanges(this.facilityId, this.ClientID, 'Facility').subscribe(response => {
      if (response) {
        this.changeInfo = response;
        this.loader.hide();
        this.saveLoadedTab(tab.TabName);
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  getDevices(tab: any) {
    this.facilitiesService.getDevices(this.facilityId, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.devicesValue = response;
          this.showDevicesList = true;
          this.saveLoadedTab(tab.TabName);
        }
      }, error => {
        console.log('error: ', error);
      });
  }

  gotoDevices(deviceTypeID, deviceID?) {
    if (deviceID)
      return [`/app/devices/${this.ClientID}/${deviceID}`];
    else
      return [`/app/devices/${deviceTypeID}`];
  }

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('Facility', this.facilityId, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.relatedForms = response;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  getCabinets(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedObjects('CabinetList', this.ClientID, this.facilityId)
      .subscribe(response => {
        this.cabinetList = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  goToCabinet(cabinetId: number) {
    return [`/app/cabinets/${this.ClientID}/${cabinetId}`];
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


  editCredential(credential) {
    this.addEditCredentialModal.show(credential, 'Site', true, this.ClientID);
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

  public removeAddress(facilityId: number) {
    this.facility.address1 = null;
    this.facility.address2 = null;
    this.facility.city = null;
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

  public accessList(object, option) {
    switch (option.option) {
      case 'Turn Subscription on!':
        this.switchSubscription(object, option);
        return;
      case 'Turn Subscription off!':
        this.switchSubscription(object, option);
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
        inOut: this.facility.InOut === null || this.facility.InOut === undefined || this.facility.InOut === true ? false : true,
        id: this.facility.FacilityID,
        clientID: this.facility.ClientID,
      });
    }
  }

  public async printPDF(shouldGetPasswords?) {
    this.loader.show();
    this.displayPasswordsUnmasked.close();

    this.facilitiesService.printPdf([{ FacilityID: this.facilityId, ClientID: this.ClientID }], shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj))
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, error => {
      this.toastr.error(this.translate.instant('langPrintingFacilityError'));
      this.loader.hide();
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, this.facilityId, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.facilityId, 'Facility');
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileChangingSubscription'));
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

  shareCredential(credential?) {
    this.shareCredentialModal.show(this.ClientID, this.facilityId, 'Facility', credential);
  }

  copyToClipboard(event) {
    this.utilities.checkIfNothingSelectedElseCopyToClipboard(event);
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
    else if (tab.TabName == 'Devices' && this.shouldLoadTab(tab.TabName))
      this.getDevices(tab);
    else if (tab.TabName == 'Changes' && this.shouldLoadTab(tab.TabName))
      this.getChanges(tab);
    else if (tab.TabName == 'Map' && this.shouldLoadTab(tab.TabName))
      this.getMap(tab);
    else if (tab.TabName == 'Forms' && this.shouldLoadTab(tab.TabName))
      this.getRelatedForms(tab);
    else if (tab.TabName == 'Cabinets' && this.shouldLoadTab(tab.TabName))
      this.getCabinets(tab);
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.detailedNotes.getDetailedNotes(this.facilityId, this.ClientID, "Facility");
    }
    else if (tab.TabName == 'Sheets')
      this.isSheetTab = true;
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
    else if (tab.TabName == 'Logs' && this.shouldLoadTab(tab.TabName)) {
      this.getLogs(tab);
    }
  }
  showDiagram() {
    this.relationShipDiagram.show(this.facilityId, "Facility", this.facilityValue.Title);
  }


  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.facility.Notes = revision[0].RevisionText;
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
    this.confirmStatusModal.show(val, 'Facility');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.facility.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.facility.AlertActive = response.AlertActive;
    const option = this.facilityResponse.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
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
    this.handleDropdownResponse(this.facilityResponse.ObjectOptions);
  }


  pwdChangeList() {
    const obj = {
      type: 'Facility',
      itemID: this.facilityId,
      clientID: this.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  toogleClickEvent(template) {
    this.editModal(template);
  }

  getLogs(tab: any) {
    this.loader.show();
    this.facilitiesService.getLogs(this.facilityId, this.ClientID).subscribe(response => {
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
