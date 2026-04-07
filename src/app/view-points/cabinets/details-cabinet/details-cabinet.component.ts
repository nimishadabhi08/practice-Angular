import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, NgZone } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CabinetsService } from './../cabinets.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { Subscription, throwError } from 'rxjs';
import { KEYS } from '../../../services/keys';
import { AddCredentialComponent } from '../../../shared/add-edit-credentials/add-edit-credentials.component';
import { ShareCredentialComponent } from '../../../shared/share-credentials/share-credentials.component';
import { AddEditcabinetModal } from '../add-edit-cabinet/add-edit-cabinet.template';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { finalize, concatMap, takeUntil } from 'rxjs/operators';
import { Title, DomSanitizer } from '@angular/platform-browser';
import { AppConfig } from '../../../app.config';
import { PortalDetailsBase } from './../../../portal/base-classes/portal-details-base';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { TranslateService } from '@ngx-translate/core';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';

declare const google: any;
declare let moment: any;

@Component({
  selector: 'details-cabinet',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './details-cabinet.template.html',
  encapsulation: ViewEncapsulation.None
})

export class DetailsCabinetModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'account-edit';
  @ViewChild('detailsCabinetModal') public detailsCabinetModal: ModalDirective;
  @ViewChild('shareCredentialModal') shareCredentialModal: ShareCredentialComponent;
  @ViewChild('addEditCredentialModal', { static: true }) addEditCredentialModal: AddCredentialComponent;
  @ViewChild('addEditCabinetModal', { static: true }) addEditCabinetModal: AddEditcabinetModal;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;

  moment = moment;
  private paramsSub: Subscription;
  category: any;
  popUp: number;
  loginPopUp: boolean = false;
  cabinetId = 0;
  ClientID: any = 0;
  interactions: any[] = [];
  cabinetInfo: any;
  cabinetInfoValue: any;
  folderValue: any;
  credentialValue: any;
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
  logs: any;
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
  templateTabs: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  zoom: number = 17;
  templates: any[] = [];
  isTemplateTab: boolean = false;
  templateTabId: number;
  protected map: any;
  locations: any[] = [];
  lat: number;
  lng: number;
  geocoder: any;
  public changeInfo: ChangeInfo;
  showDiv: boolean = true;
  notes: any;
  showRevision: boolean = false;
  revisedText: any;
  showRevisedText: boolean = false;
  devicesValue: any[] = [];
  activeFolderTab: string = 'list';
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string;
  noteDate: string;
  private readonly baseURL = this._config.config.rootURL;
  DiagramImage: boolean;
  dateFormatForMoment: string;
  objectKeys = Object.keys;

  public columns: Array<any> = [
    { title: 'Device Type', name: 'deviceType', sort: '' },
    { title: 'Device', name: 'hostname', sort: '' },
    { title: 'Location', name: 'location', sort: '' },
    { title: 'Description', name: 'Description', sort: '' },
    //{ title: 'Site', name: 'sitename', sort: '' },
    { title: 'Preferred Access', name: 'IPLink', sort: '' },
    { title: 'Make', name: 'Make', sort: '' },
    { title: 'Model', name: 'Model', sort: '' },
  ];
  showDevicesList: boolean = false;
  relatedForms: any;
  accessDeniedResponse: any = null;
  activeTabId: any;
  cabinetResponse: any;

  constructor(
    injector: Injector,
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected cabinetsService: CabinetsService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private _config: AppConfig,
    private titleService: Title,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    toastr: ToastrService,
    sharedService: SharedService,
    private ngZone: NgZone,
    private loader: LoaderService,
    private translate: TranslateService,
  ) {
    super(injector);

    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.cabinetId = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getCabinet();
    });

    this.cabinetInfo = {
      Name: '',
      ClientID: 0,
      Description: '',
    };
  }

  ngOnInit(): void {
    this.sharedService.getCabinetList(0, this.ClientID, '&BreadCrumb=1').subscribe(response => {
      if (response && response.dataGrid) {
        this.objectsToBreadcrumb = response.dataGrid.map(o => ({
          label: `${o.itemType} - ${o.item}`,
          value: o.itemID.toString(),
        }));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingBreadcrumbError'));
      throw error;
    });
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'Cabinets') {
      this.getCabinet();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  onMouseOver(title, gm) {
    this.title = title.replace(',', '\n');
    this.title = this.title.replace(/,/g, ' , ');
  }

  select2Changed = (event) => { }


  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  async getCabinet(val?) {
    try {
      this.cabinetResponse = await this.cabinetsService.getCabinet(this.cabinetId, this.ClientID, 'View').toPromise();
      this.handleCabinetResponse(this.cabinetResponse, val);

      const dropdown = await this.getDropdown(this.ClientID, this.cabinetResponse, this.cabinetId, 'Cabinet');
      dropdown.Items.push({
        ItemIcon: 'fa fa-print',
        ItemName: 'Print'
      });

      if (this.cabinetResponse && this.cabinetResponse.hasOwnProperty('InOut')) {
        if (this.cabinetResponse.InOut === null || this.cabinetResponse.InOut === undefined || this.cabinetResponse.InOut === true) {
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
        this.toastr.error(this.translate.instant(this.translate.instant('langGettingCabinetError')));

      this.router.navigate(['app/cabinets']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.cabinetInfoValue && (this.cabinetInfoValue.NoteBit || this.cabinetInfoValue.noteBit) && this.shouldDisplayNoteBitWarning('cabinetInfoValue', this.cabinetId)) {
      this.displayNoteBitWarning();
    }
  }


  handleCabinetResponse(response: any, val?: any): any {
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

        this.cabinetInfo = response;
        if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
          this.getCredentials();
        }
        this.isError = false;
        this.cabinetInfo.ContactName = this.cabinetInfo.ContactName
          ? this.cabinetInfo.ContactName == ' '
            ? '' : this.cabinetInfo.ContactName : '';

        this.cabinetInfo.Notes = (this.cabinetInfo.Notes == null || this.cabinetInfo.Notes == 'null') ? "" : this.cabinetInfo.Notes

        this.cabinetInfoValue = response;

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

        if (this.cabinetInfo.Tabs) {
        /*  this.cabinetInfo.Tabs = this.cabinetInfo.Tabs.filter(x => x.TabName != 'Logs');*/
          this.cabinetInfo.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }
          });

          this.templateTabs = this.cabinetInfo.Tabs.filter(x => x.TabType === 'Templates');
          this.cabinetInfo.Tabs = this.cabinetInfo.Tabs.filter(x => x.TabType !== 'Templates');

          if (this.cabinetInfo.Changes) {
            this.cabinetInfo.Tabs.push({ Count: this.cabinetInfo.ChangeCount, TabName: "Changes", TabType: "Tab" })
          }

          this.isSheetTab = false;
          this.isDrawTab = false;

          this.resetRelations();
          if (this.utilities.shouldDisplayRelationships(this.current_user) && this.cabinetInfo.Tabs.find(x => x.TabName === 'Relationships')) {
            this.getRelationShips({ TabName: 'Relationships' });
          }

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();
          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.cabinetInfo.Tabs = this.cabinetInfo.Tabs.filter((tab) => tab.TabName != 'Changes');

        }
        this.sharedService.setTitle(response.HTMLTitle);
        if (this.cabinetInfo.filename != null) {
          let filenameExtension = this.cabinetInfo.filename;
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

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('Cabinet', this.cabinetId, this.ClientID)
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

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  goToContact() {
    return [`/app/contacts/${this.ClientID}/${this.cabinetInfo.ContactID}`];
  }

  gotoDevices(deviceTypeID, deviceID?) {
    if (deviceID)
      return [`/app/devices/${this.ClientID}/${deviceID}`];
    else
      return [`/app/devices/${deviceTypeID}`];
  }

  editModal(template) {
    const record = {
      siteID: this.cabinetInfo.SiteID,
      clientID: this.cabinetInfo.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditCabinetModal.show(record);
  }

  // tslint:disable-next-line: no-shadowed-variable
  protected mapReady(map) {
    this.map = map;
  }

  getMap(tab: any) {
    this.canShowMap = true;
    this.loader.show();
    this.sharedService.getMaps(this.cabinetId, 'Cabinet', this.ClientID).subscribe(response => {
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

  getRevisions() {
    this.cabinetsService.getRevisions(this.ClientID, this.cabinetId)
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

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('cabinetInfoValue', this.cabinetId, this.cabinetInfo.Notes);
    this.isConfirmation = true;
    this.confirmationMessage = this.cabinetInfo.Notes;
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.cabinetInfo.notename;
    this.showUpOnceADay = "Cabinet Popup is displayed once per day";
    this.noteDate = this.cabinetInfo.notedate;
  }

  deleteSite(cabinetInfo) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + cabinetInfo.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Cabinet';
    this.confirmationId = cabinetInfo.SiteID;
    this.confirmationType = 'Site';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Site': this.confirmDeleteAccount(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteAccount(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.cabinetId, this.ClientID, 'Cabinet').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langCabinetDeleteSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langCabinetDeleteSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langCabinetDeleteError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langCabinetDeleteError'));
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

  getInteractionsForCabinet(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.cabinetId, 'Cabinet', this.ClientID).subscribe(response => {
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

  getFolders(tab: any) {
    this.folderValue = null;
    this.loader.show();
    this.sharedService.getFolders(this.cabinetId, this.ClientID, 'Cabinet').subscribe(response => {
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

  getCredentials(tab?: any) {
    this.loader.show();
    this.sharedService.getCredentials(this.cabinetId, 'Cabinet', this.ClientID).subscribe(response => {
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

  public editCredential(credential, event?): void {
    if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
      this.addEditCredentialModal.show(credential, 'Cabinet', true, this.ClientID);
    }
  }

  shareCredential(credential?) {
    this.shareCredentialModal.show(this.cabinetInfo.ClientID, this.cabinetInfo.SiteID, 'Cabinet', credential);
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.cabinetId, this.ClientID, 'Cabinet').subscribe(response => {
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
    this.sharedService.getChanges(this.cabinetId, this.ClientID, 'Cabinet').subscribe(response => {
      if (response) {
        this.changeInfo = response;
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getDevices(tab: any) {
    this.cabinetsService.getDevices(this.cabinetId, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.devicesValue = response;

          this.devicesValue.map((col) => {
            if (col.PrefferedAccess == null)
              col.PrefferedAccess = "";
            Helpers.getPreferredAccess(this.baseURL, col);
          });

          this.showDevicesList = true;
          this.saveLoadedTab(tab.TabName);
        }
      }, error => {
        console.log('error: ', error);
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


  navigateToURL(event, credential) {
    if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
      if (this.URLIsValid(credential.Url)) {
        window.open(credential.Url, '_blank');
      } else {
        this.editCredential(credential, event);
      }
    }
  }

  URLIsValid(url: string): boolean {
    if (url.includes('://'))
      return true;
    else
      return false;
  }

  public removeAddress(siteId: number) {
    this.cabinetInfo.address1 = null;
    this.cabinetInfo.address2 = null;
    this.cabinetInfo.city = null;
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
        inOut: this.cabinetInfo.InOut === null || this.cabinetInfo.InOut === undefined || this.cabinetInfo.InOut === true ? false : true,
        id: this.cabinetId,
        clientID: this.cabinetInfo.ClientID,
      });
    }
  }

  public async printPDF(shouldGetPasswords?) {
    this.loader.show();
    this.displayPasswordsUnmasked.close();

    this.cabinetsService.printPdf([{ CabinetID: this.cabinetId, ClientID: this.ClientID }], shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj)),
      finalize(() => {
        this.loader.hide();
      })
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, error => {
      this.toastr.error(this.translate.instant('langPrintingCabinetError'));
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, object.SiteID, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.cabinetId, 'Cabinet');
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileChangingSubscription'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  checkIPHref(device) {
    if (device.IPLink) {
      let tempIPHref = device.IPLink;
      tempIPHref = tempIPHref.replace(device.PrefferedAccess.toLowerCase() + '://', '');
      tempIPHref = tempIPHref.replace(':' + device.Port, '');

      if (tempIPHref.length !== 0 && device.PrefferedAccess)
        return true;
    } else
      return false;

    return false;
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
      this.getInteractionsForCabinet(tab);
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
    else if (tab.TabName == 'Logs' && this.shouldLoadTab(tab.TabName))
      this.getLogs(tab);
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.detailedNotes.getDetailedNotes(this.cabinetId, this.ClientID, "Cabinet");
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
    this.relationShipDiagram.show(this.cabinetId, "Cabinet", this.cabinetInfo.Title);
  }


  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.cabinetInfo.Notes = revision[0].RevisionText;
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
    this.confirmStatusModal.show(val, 'Cabinet');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.cabinetInfo.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.cabinetInfo.AlertActive = response.AlertActive;
    const option = this.cabinetResponse.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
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
    this.handleDropdownResponse(this.cabinetResponse.ObjectOptions);
  }

  pwdChangeList() {
    const obj = {
      type: 'Cabinet',
      itemID: this.cabinetId,
      clientID: this.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  toogleClickEvent(template) {
    this.editModal(template);
  }

  getLogs(tab: any) {
    this.loader.show();
    this.cabinetsService.getLogs(this.cabinetId, this.ClientID).subscribe(response => {
      if (response) {
        this.logs = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

}
