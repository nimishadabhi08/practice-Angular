import {
  Component,
  AfterViewInit,
  HostBinding,
  OnInit,
  ViewChild,
  EventEmitter,
  Output,
  ViewEncapsulation,
  OnDestroy,
  Injector,
  AfterViewChecked,
  HostListener,
  NgZone,
  ChangeDetectorRef,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AccountsService } from '../accounts.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { MapsAPILoader } from '@agm/core';
import { AgmMap } from '@agm/core';
import { AppConfig } from '../../../app.config';
import { AddEditAccountModal } from '../add-edit-account/add-edit-account.component';
import { KEYS } from '../../../services/keys';
import { AccessListModalComponent } from '../../../shared/access-list/access-list.component';
import { PWDAccessListModalComponent } from '../../../shared/pwd-access-list/pwd-access-list.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { Title } from '@angular/platform-browser';
import { PortalDetailsBase } from '../../base-classes/portal-details-base';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { DomSanitizer } from '@angular/platform-browser';
import { finalize, concatMap, takeUntil } from 'rxjs/operators';
import { interval, Subscription, throwError } from 'rxjs';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import {
  TestPassportalMSPModel
} from './../../admin-settings/site-settings/integrations/passportalmsp/models/response/passportalmsp-model';
import { UntypedFormGroup, AbstractControl, UntypedFormBuilder, Validators } from '@angular/forms';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { parseBreadcrumbObjects } from '../../utils/base-details.utils';
import { CredentialsViewTabComponent } from '../../../shared/tabs/credentials-view-tab/credentials-view-tab.component';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { ShareCredentialComponent } from '../../../shared/share-credentials/share-credentials.component';
import { TranslateService } from '@ngx-translate/core';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { LoaderService } from '../../../components/loader/loader.service';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { ModalsService } from '../../../core/services/modals/modals.service';
import Swal from 'sweetalert2';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import { ECONNRESET } from 'constants';
import { DuoAuthComponent } from '../../../shared/duo-auth/duo-auth.component';
declare const google: any;
declare let moment: any;

@Component({
  selector: 'details-account',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './details-account.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsAccountModal extends PortalDetailsBase implements OnInit, AfterViewInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'account-edit';
  @ViewChild('detailsAccountModal') public detailsAccountModal: ModalDirective;
  @ViewChild('addEditAccountModal', { static: true }) addEditAccountModal: AddEditAccountModal;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @ViewChild('pwdAccessListModalComponent', { static: true }) pwdAccessListModalComponent: PWDAccessListModalComponent;
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild(CredentialsViewTabComponent, { static: true }) credentialsViewTab: CredentialsViewTabComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('shareCredentialModal', { static: true }) shareCredentialModal: ShareCredentialComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;
  @HostListener('window:afterprint')
  screensize: any;
  isTestPP: boolean = false;
  @HostListener('window:resize', ['$event'])
  onWindowResize() {
    this.screensize = window.innerWidth;
  }
  showDiv: boolean = true;
  public agmMap: AgmMap;
  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;
  loginPopUp: boolean = false;
  showUsername: boolean = false;
  showPassword: boolean = false;
  showLastUpdatedPassword: boolean = false;
  templateTabs: any;
  templateFields: any;
  accountValue: any;
  Fields: any[] = [];
  referenceIds: any[] = [];
  moment = moment;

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
  AccountID = 0;
  ClientID = 0;
  account: any;
  folderValue: any;
  credentialValue: any;
  interactions: any[] = [];
  logs: any;
  public changeInfo: ChangeInfo;
  locations: any[] = [];
  lat: number;
  lng: number;
  info: string = ' ';

  zoom: number = 17;
  protected map: any;
  geocoder: any;
  title: string;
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
  PasswordSpelling: any;
  UserSpelling: any;
  spellUserName: boolean = false;
  spellUserPassword: boolean = false;
  notes: any;
  showRevision: boolean = false;
  revisedText: any;
  showRevisedText: boolean = false;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  readonly baseURL = this._config.config.rootURL;
  isError: boolean = false;
  errorMessage: string;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectKeys = Object.keys;
  relatedForms: any;
  activeFolderTab: string = 'list';
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string;
  noteDate: string;
  userAgent: boolean;
  dateFormatForNg2Datetime: string;
  dateFormatForMoment: string;

  displayPPUserPasswordSection = false;
  displayPPUserPasswordContainer = false;
  showPPUsername: boolean = false;
  showPPPassword: boolean = false;
  testPassportalMSPModel: TestPassportalMSPModel;
  PPTokenPromptModel: any;
  passportalMSPForm: UntypedFormGroup;
  isSheetTab: boolean = false;

  get ppEmail(): AbstractControl { return this.passportalMSPForm.get('ppEmail'); }
  get ppPass(): AbstractControl { return this.passportalMSPForm.get('ppPass'); }
  get ppPassphrase(): AbstractControl { return this.passportalMSPForm.get('ppPassphrase'); }

  @ViewChild('PPCredentialModal', { static: true }) public PPCredentialModal: ModalDirective;


  is_2fa_qr_code_available: boolean = false;
  _2FACode: string;
  showOTP: boolean = false;
  accessDeniedResponse: any = null;
  passwordAccessDeniedResponse: any = null;
  activeTabId: string | number;
  canRequestPasswordAccess: boolean = false;

  timeLeft: number = 30;
  interval;

  TwoFAcallBackType: string = "";
  accountLinkDevice: any;
  twoFARecoveryCodes: any;
  constructor(
    injector: Injector,
    private _config: AppConfig,
    private route: ActivatedRoute,
    private storageManager: LocalStoreManager,
    protected accountsService: AccountsService,
    public mapsApiLoader: MapsAPILoader,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    private fb: UntypedFormBuilder,
    private translate: TranslateService,
    private loader: LoaderService,
    private modals: ModalsService,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef
  ) {
    super(injector);
    this.screensize = window.innerWidth;
    /* If the broswer is Safari - true  else- false*/
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    this.userAgent = isSafari;
    //var isSafari = /constructor/i.test(window.HTMLElement) || (function (p) { return p.toString() === "[object SafariRemoteNotification]"; })(!window['safari'] || (typeof safari !== 'undefined' && safari.pushNotification));
    //this.userAgent = isSafari;
    //console.log(this.userAgent);
    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.AccountID = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

      this.loader.show();
      this.getDateTimeFormat();
      this.getAccount();
    });


    this.account = {
      Name: '',
      ClientID: 0,
      ExpireDate: undefined,
      Description: '',
      Representative: '',
      WebSite: '',
      TechTel: '',
      SalesTel: '',
      Fax: 0,
      AccountID: 0
    };

  }

  // tslint:disable-next-line: no-shadowed-variable
  protected mapReady(map) {
    this.map = map;
  }

  ngAfterViewInit(): void {

  }

  ngOnInit(): void {
    this.passportalMSPForm = this.fb.group({
      ppEmail: ['', Validators.required],
      ppPass: ['', Validators.required],
      ppPassphrase: ['', Validators.required],
    });
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'Account') {
      this.getAccount();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  onMouseOver(title, gm) {
    console.log(title)
    console.log(gm)
    this.title = title.replace(',', '\n');
    this.title = this.title.replace(/,/g, ' , ');
  }

  close() {
    this.detailsAccountModal.hide();
  }

  async getAccount(val?) {
    try {
      const accountResponse = await this.accountsService.getAccount(this.AccountID, this.ClientID, 'View').toPromise();
      this.handleAccountResponse(accountResponse, val);

      const dropdown = await this.getDropdown(this.ClientID, accountResponse, this.AccountID, 'Account');

      if (this.account && this.account.hasOwnProperty('InOut')) {
        if (this.account.InOut === null || this.account.InOut === undefined || this.account.InOut === true) {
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

      this.showPassword = false;
      this.showUsername = false;
      this.showPPUsername = false;
      this.showPPPassword = false;

    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langErrorWhileGettingAccount'));

      this.router.navigate(['app/dashboard']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.account && (this.account.notebit || this.account.NoteBit) && this.shouldDisplayNoteBitWarning('account', this.AccountID)) {
      this.displayNoteBitWarning();
    }
  }


  handleAccountResponse(response: any, val?: any): void {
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
        this.twoFARecoveryCodes = '';
        this.showOTP = false;
        this.isError = false;
        this.account = response;
        if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
          this.getCredentials();
        }
        this.account.Telephone = this.account.Telephone == 'null' ? '' : this.account.Telephone;
        this.account.fax = this.account.fax == 'null' ? '' : this.account.fax;
        this.account.TechTel = this.account.TechTel == 'null' ? '' : this.account.TechTel;
        this.account.SalesTel = this.account.SalesTel == 'null' ? '' : this.account.SalesTel;
        this.account.account = this.account.account == 'null' ? '' : this.account.account;
        this.account.Representative = this.account.Representative == 'null' ? '' : this.account.Representative;
        this.account.EmailAddress = this.account.EmailAddress == 'null' ? '' : this.account.EmailAddress;
        // this.account.ExpireDate = this.account.ExpireDate ? this.dateConversion(this.account.ExpireDate) : '';
        this.account.Notes = this.account.Notes == 'null' ? '' : this.account.Notes;

        if (this.account.Error) {
          this.toastr.error(this.account.Error);
          this.router.navigate(['/login']);
        } else if (this.account.Redirect) {
          window.open(`${this.account.Redirect}`, '_blank');
        } else {
          this.accountValue = response;

          if (response.ClientName) {
            this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.ClientName, 'Account');
            this.sharedService.setTitle(response.HTMLTitle)
            this.refreshCompanyName.emit();
          }

          this.sharedService.setTitle(response.HTMLTitle)

          if (this.account.Tabs) {

            //if (this.current_user.DenyEncryptCode == true || this.account.CredentialAccess == false)
            //  this.account.Tabs = this.account.Tabs.filter(x => x.TabName != "Credentials");

            const generalTab = document.getElementById('tab-General-detail');
            const generalTabContent = document.getElementById('tab-General');
            if (generalTab && generalTabContent) {
              generalTab.className = 'nav-link active';
              generalTabContent.className = 'tab-pane show active';
            }

            this.account.Tabs.filter(x => {
              if (document.getElementById('tab-' + x.TabName)) {
                document.getElementById('tab-' + x.TabName).className = 'tab-pane';
              }
            });

            this.resetRelations();
            if (this.utilities.shouldDisplayRelationships(this.current_user) && this.account.Tabs.find(x => x.TabName === 'Relationships')) {
              this.getRelationShips({ TabName: 'Relationships' });
            }

            this.templateTabs = this.account.Tabs.filter(x => x.TabType === 'Templates');
            this.account.Tabs = this.account.Tabs.filter(x => x.TabType !== 'Templates');

           if (this.account.Changes)
             this.account.Tabs.push({ Count: this.account.ChangeCount, TabName: "Changes", TabType: "Tab" })
            
            this.isSheetTab = false;
            this.isDrawTab = false;

            const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();

            if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
              this.account.Tabs = this.account.Tabs.filter((tab) => tab.TabName != 'Changes');
          }
        }

        if (this.account.LastPasswordUpdated != null && this.account.LastPasswordUpdated != "")
          this.showLastUpdatedPassword = true;
        else
          this.showLastUpdatedPassword = false;

        this.helpers.handleInOutResponse(response);

        if (this.account.MSPppAccountID) {
          this.checkPPTokenUser();
        }

        this.is_2fa_qr_code_available = this.account.is_2fa_qr_code_available;

        this.objectsToBreadcrumb = parseBreadcrumbObjects(response);

        if (!this.account.CredentialAccess) {
          if (this.current_user.DenyEncryptCode ||
            !this.current_user.PasswordAccess) {
            this.canRequestPasswordAccess = true;
          }
        }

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

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  ngOnDestroy() {
    this.stopOTPExpireTimer();
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  templateTab(tabId) {
    this.templateTabId = tabId;
    this.activeTabId = tabId;
  }

  onlyUnique(value, index, self) {
    return self.indexOf(value) === index;
  }

  getFolders(tab: any) {
    this.folderValue = null;
    this.loader.show();
    this.sharedService.getFolders(
      this.AccountID, this.ClientID, 'Account').subscribe(response => {
        response.Folders = response.Folders.filter(x => !x.Deleted);
        this.folderValue = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getCredentials(tab?: any) {
    this.loader.show();
    this.sharedService.getCredentials(
      this.AccountID, 'Account', this.ClientID).subscribe(response => {
        this.credentialValue = response;
        if (this.credentialValue['LocalCredentials'].length > 10) {
          this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
            return [item.Type];
          });
        }
        if(tab)
           this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(
      this.AccountID, 'Account', this.ClientID).subscribe(response => {
        if (response) {
          this.interactions = response.Interactions;
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });

  }

  getLogs(tab: any) {
    this.loader.show();
    this.accountsService.getLogs(this.AccountID, this.ClientID).subscribe(response => {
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

  getChanges(tab: any) {
    this.loader.show();
    this.sharedService.getChanges(this.AccountID, this.ClientID, 'Account').subscribe(response => {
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

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.AccountID, this.ClientID, 'Account').subscribe(response => {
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
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getMap(tab: any) {
    this.canShowMap = true;
    this.loader.show();
    this.sharedService.getMaps(this.AccountID, 'Account', this.ClientID).subscribe(response => {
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
      this.loading = false;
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
      this.getMap({ tabName: 'Map' });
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

  displayUser() {
    this.sharedService.getUsername(this.account.credentialID, this.account.credentialType)
      .subscribe(response => {
        if (response) {
          this.account.UserName = response.UserName;
          this.showUsername = !this.showUsername;
          this.spellUserName = false;

          if (this.account.CredentialSharing !== true) {
            setTimeout(() => {
              this.utilities.preventCopyOn('.prevent-copy');
            }, 100);
          }
        }
      });
  }

  copyAccountUserName() {
    this.sharedService.getUsername(this.account.credentialID, this.account.credentialType)
      .subscribe(response => {
        if (response) {
          this.copyToClipboard(response.UserName);
          this.toastr.success(this.translate.instant('langUsernameCopied'));
        }
      });
  }

  copyToClipboard(value: string) {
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


  displayPassword() {
    this.promptCredentialAccessReason().then(
      (val) => {
        this.sharedService.getPassword(this.account.credentialID, this.account.credentialType)
          .subscribe(response => {
            if (response) {
              if (response.hasOwnProperty("2FARequired")) {
                if (response.Error) {
                  this.toastr.error(response.Error);
                  this.loader.hide();
                }
                else {
                  if (response["2FAType"] == "DOTP") {
                    this.TwoFAcallBackType = "displayPassword";
                    this.duoAuthModal.show(this.account.credentialID, this.account.credentialType, null, response["2FAType"]);
                  }
                  else {
                    // Prompt for 2FA
                    this.prompt2FA(this.account.credentialID, this.account.credentialType, null, response["2FAType"]).then(
                      (responsePassword) => {
                        if (responsePassword) {
                          this.account.UserPassword = responsePassword["Password"];
                          this.showPassword = !this.showPassword;
                          this.spellUserPassword = false;

                          if (this.account.CredentialSharing !== true) {
                            setTimeout(() => {
                              this.utilities.preventCopyOn('.prevent-copy');
                            }, 100);
                          }

                          this.loader.hide();
                        }
                        else {
                          this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                          this.loader.hide();
                        }
                      }, (err) => {
                        if (err)
                          this.toastr.error(err);
                        this.loader.hide();
                      });
                  }
                }
              }
              else {
                this.account.UserPassword = response.Password;
                this.showPassword = !this.showPassword;
                this.spellUserPassword = false;

                if (this.account.CredentialSharing !== true) {
                  setTimeout(() => {
                    this.utilities.preventCopyOn('.prevent-copy');
                  }, 100);
                }
              }
            }
          });
      },
      (err) => {
        if (err)
          this.toastr.error(err);

        this.loader.hide();
      }
    );
  }

  copyUserPassword() {
    this.promptCredentialAccessReason().then(
      (val) => {
        this.sharedService.getPassword(this.account.credentialID, this.account.credentialType)
          .subscribe(response => {
            if (response.hasOwnProperty("2FARequired")) {
              if (response.Error) {
                this.toastr.error(response.Error);
                this.loader.hide();
              }
              else {
                if (response["2FAType"] == "DOTP") {
                  this.TwoFAcallBackType = "copyUserPassword";
                  this.duoAuthModal.show(this.account.credentialID, this.account.credentialType, null, response["2FAType"]);
                }
                else {
                  // Prompt for 2FA
                  this.prompt2FA(this.account.credentialID, this.account.credentialType, null, response["2FAType"]).then(
                    (responsePassword) => {
                      if (responsePassword) {
                        this.copyToClipboard(responsePassword["Password"]);
                        this.toastr.success(this.translate.instant('langPasswordCopied'));
                      }
                      else {
                        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                        this.loader.hide();
                      }
                    }, (err) => {
                      if (err)
                        this.toastr.error(err);
                      this.loader.hide();
                    });
                }
              }
            }
            else {
              this.copyToClipboard(response.Password);
              this.toastr.success(this.translate.instant('langPasswordCopied'));
            }
          });
      },
      (err) => {
        if (err)
          this.toastr.error(err);
      }
    );

  }

  spellUser() {
    this.sharedService.getUsername(this.account.credentialID, this.account.credentialType)
      .subscribe(response => {
        if (response) {
          this.accountsService.spellPassword(this.account.ClientID, response.UserNameEncrypted)
            // tslint:disable-next-line: no-shadowed-variable
            .subscribe(response => {
              if (response) {
                this.UserSpelling = response;
                this.spellUserName = !this.spellUserName;
                this.showUsername = false;
              }
            });
        }
      });
  }

  spellPassword() {
    this.promptCredentialAccessReason().then(
      (val) => {
        this.sharedService.getPassword(this.account.credentialID, this.account.credentialType)
          .subscribe(response => {
            var self = this;

            var doSpellPassword = function (response) {
              self.accountsService.spellPassword(self.account.ClientID, response.PasswordEncrypted)
                // tslint:disable-next-line: no-shadowed-variable
                .subscribe(response => {
                  if (response) {
                    self.PasswordSpelling = response;
                    self.spellUserPassword = !self.spellUserPassword;
                    self.showPassword = false;
                  }
                  self.loader.hide();
                });
            }

            if (response.hasOwnProperty("2FARequired")) {
              if (response.Error) {
                this.toastr.error(response.Error);
                this.loader.hide();
              }
              else {
                if (response["2FAType"] == "DOTP") {
                  this.TwoFAcallBackType = "spellPassword";
                  this.duoAuthModal.show(this.account.credentialID, this.account.credentialType, null, response["2FAType"]);
                }
                else {
                  // Prompt for 2FA
                  this.prompt2FA(this.account.credentialID, this.account.credentialType, null, response["2FAType"]).then(
                    (responsePassword) => {
                      if (responsePassword) {
                        doSpellPassword(responsePassword);
                      }
                      else {
                        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                        this.loader.hide();
                      }
                    }, (err) => {
                      if (err)
                        this.toastr.error(err);
                      this.loader.hide();
                    });
                }
              }
            }
            else {
              doSpellPassword(response);
            }
          });
      },
      (err) => {
        if (err)
          this.toastr.error(err);
      }
    );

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

  editModal(template) {
    const record = {
      accountID: this.account.AccountID,
      clientID: this.account.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditAccountModal.show(record);
  }

  getRevisions() {
    this.loader.show();
    this.accountsService.getRevisions(this.ClientID, this.AccountID)
      .subscribe(response => {
        if (response) {
          this.notes = response;
          this.showRevision = true;
          this.loader.hide();
        }
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  onChange(val) {
    this.showRevisedText = true;
    this.revisedText = this.sanitizer.bypassSecurityTrustHtml(val);
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('account', this.AccountID, this.account.Notes);
    this.isConfirmation = true;
    this.confirmationMessage = this.account.Notes;
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.account.notename;
    this.showUpOnceADay = "Account Popup is displayed once per day";
    this.noteDate = this.account.notedate;
  }

  deleteAccount(account) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + account.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Account';
    this.confirmationId = account.AccountID;
    this.confirmationType = 'Account';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Account': this.confirmDeleteAccount(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteAccount(val: number) {
    this.loader.show();
    if (val) {
      this.sharedService.deleteObject(this.AccountID, this.ClientID, 'Account').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langAccountDeletedSucces'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langAccountDeletedSucces');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langErrorWhileDeletingAccount'));
          }
          this.closeConfirmation();

          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.toastr.error(this.translate.instant('langErrorWhileDeletingAccount'));
        this.loader.hide();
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

  dateConversion(dateValue) {
    const date = new Date(dateValue);
    return (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();
  }

  accountAccessList(account) {
    const obj = {
      type: 'Account',
      itemID: account.AccountID,
      clientID: account.ClientID
    };
    this.accessListModalComponent.show(obj);
  }

  accessList(account, option) {
    switch (option.option) {
      case 'Account Access':
        this.accountAccessList(account);
        return;
      case 'Password Access':
        this.pwdAccessList(account);
        return;
      case 'PWD Changes':
        this.pwdChangeList(account);
        return;
      case 'Password Changes':
        this.pwdChangeList(account);
        return;
      case 'Turn Subscription on!':
        this.switchSubscription(account, option);
        return;
      case 'Turn Subscription off!':
        this.switchSubscription(account, option);
        return;
      case 'Print':
        if (this.credentialValue || this.is_2fa_qr_code_available || this.objectIncludeCredentials(this.account)) {
          this.displayPasswordsUnmasked.show();
        } else {
          this.printPDF();
        }

        return;
    }

    if (option.itemValue === OptionValues.MarkIn || option.itemValue === OptionValues.MarkOut) {
      this.toggleInOut({
        inOut: this.account.InOut === null || this.account.InOut === undefined || this.account.InOut === true ? false : true,
        id: this.account.AccountID,
        clientID: this.account.ClientID,
      });
    }
  }

  public async printPDF(shouldGetPasswords?) {
    this.loader.show();
    this.displayPasswordsUnmasked.close();
    this.accountsService.printPdf([{ AccountID: this.AccountID, ClientID: this.ClientID }], shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj)),
    ).subscribe(res => {
     this.ngZone.run(() => {
      this.loader.hide();
      });
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhilePrintingAcc'));
      this.loader.hide();
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, object.AccountID, status, object.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.AccountID, 'Account');
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileChangingSubscription'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  pwdAccessList(account) {
    const obj = {
      type: 'Account',
      itemID: account.AccountID,
      clientID: account.ClientID
    };
    this.pwdAccessListModalComponent.show(obj);
  }

  pwdChangeList(account) {
    const obj = {
      type: 'Account',
      itemID: account.AccountID,
      clientID: account.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('Account', this.account.AccountID, this.ClientID)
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

  print(account) {
    const url = `
      ${this._config.config.rootURL}
      /portal3/ajax-print/?rID=Account&AccountID=${account.AccountID}&Method=View&ClientID=${account.ClientID}
    `;

    window.open(url, '_blank');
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

  public removeAddress(accountId: number) {
    this.account.Address1 = null;
    this.account.Address2 = null;
    this.account.City = null;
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

  checkPPTokenUser() {
    this.accountsService.checkPPTokenUser(this.account.MSPppAccountID)
      .subscribe(response => {
        if (response) {
          if (response.Success) {
            this.displayPPUserPasswordSection = true;
            this.displayPPUserPasswordContainer = true;
          }
          else {
            if (response.Message) {
              this.toastr.error(response.Message);
              this.displayPPUserPasswordContainer = false;
            }
            else {
              this.displayPPUserPasswordContainer = true;
            }
          }
        }
      });
  }

  public displayPPUsername(): void {
    if (this.showPPUsername) {
      this.showPPUsername = !this.showPPUsername;
      return;
    }

    this.accountsService.getPPUsername(this.account.MSPppAccountID, this.AccountID, this.ClientID)
      .subscribe(response => {
        this.handlePPUserNamePasswordResponse(response, () => {
          this.account.PPUserName = response.UserName;
          this.account.PPUserNameKey = response.Key;
          this.showPPUsername = !this.showPPUsername;
          this.spellUserName = false;
        });
      });
  }

  public copyAccountPPUserName(): void {
    this.accountsService.getPPUsername(this.account.MSPppAccountID, this.AccountID, this.ClientID)
      .subscribe(response => {
        this.handlePPUserNamePasswordResponse(response, () => {
          this.copyToClipboard(response.UserName);
          this.toastr.success(this.translate.instant('langUsernameCopied'));
        });
      });
  }

  public displayPPPassword(): void {
    if (this.showPPPassword) {
      this.showPPPassword = !this.showPPPassword;
      return;
    }

    this.accountsService.getPPPassword(this.account.MSPppAccountID, this.AccountID, this.ClientID)
      .subscribe(response => {
        this.handlePPUserNamePasswordResponse(response, () => {
          this.account.PPPassword = response.Password;
          this.account.PPPasswordKey = response.Key;
          this.showPPPassword = !this.showPPPassword;
          this.spellUserPassword = false;
        });
      });
  }

  public copyAccountPPPassword(): void {
    this.accountsService.getPPPassword(this.account.MSPppAccountID, this.AccountID, this.ClientID)
      .subscribe(response => {
        this.handlePPUserNamePasswordResponse(response, () => {
          this.copyToClipboard(response.Password);
          this.toastr.success(this.translate.instant('langPasswordCopied'));
        })
      });
  }

  public spellPPUser(): void {
    if (this.spellUserName) {
      this.spellUserName = !this.spellUserName;
      return;
    }

    this.accountsService.getPPUsername(this.account.MSPppAccountID, this.AccountID, this.ClientID)
      .subscribe(response => {
        this.handlePPUserNamePasswordResponse(response, () => {
          this.accountsService.spellPassword(this.account.ClientID, response.Key)
            .subscribe(response => {
              if (response) {
                this.UserSpelling = response;
                this.spellUserName = !this.spellUserName;
                this.showPPUsername = false;
              }
            });
        });
      });
  }

  public spellPPPassword(): void {
    if (this.spellUserPassword) {
      this.spellUserPassword = !this.spellUserPassword;
      return;
    }

    this.accountsService.getPPPassword(this.account.MSPppAccountID, this.AccountID, this.ClientID)
      .subscribe(response => {
        this.handlePPUserNamePasswordResponse(response, () => {
          this.accountsService.spellPassword(this.account.ClientID, response.Key)
            .subscribe(response => {
              if (response) {
                this.PasswordSpelling = response;
                this.spellUserPassword = !this.spellUserPassword;
                this.showPPPassword = false;
              }
            });
        });
      });
  }

  handlePPUserNamePasswordResponse(response, callBack) {
    if (response) {
      if (response.Success) {
        if (callBack)
          callBack();
      }
      else {
        if (response.InvalidToken) {
          // Open PP modal for reauthorize.
        }
        else {
          this.toastr.error(response.Message);
        }
      }
    }
  }

  getPpTokenPrompt() {
    this.loader.show();
    this.PPTokenPromptModel = null;
    this.accountsService.getPpTokenPrompt()
      .subscribe(response => {
        this.loader.hide();
        if (response) {
          this.PPTokenPromptModel = response;
          this.PPCredentialModal.show();
          this.testPassportalMSPModel = null;
          this.isTestPP = true;
        }
        else
          this.toastr.error(this.translate.instant('langErrorWhileGetPassportalToken'));
      });
  }

  public async savePPSetting(isTest) {
    try {
      this.isTestPP = isTest;
      this.loader.show();
      const data = {
        Data: {
          ppEmail: this.passportalMSPForm.value.ppEmail,
          ppPass: this.passportalMSPForm.value.ppPass,
          ppPassphrase: this.passportalMSPForm.value.ppPassphrase,
          ppTFKey: "",
          ppTFCode: "",
          ppTokenUserSave: this.isTestPP
        }
      };

      if (this.testPassportalMSPModel) {
        data.Data.ppTFKey = this.testPassportalMSPModel.TwoFAKey;
        data.Data.ppTFCode = this.testPassportalMSPModel.TwoFACode.Text;
      }

      const response = await this.accountsService.saveUserPP(data).toPromise();

      if (response) {
        if (response.Success === true) {

          if (response["2FAEnabled"] == true) {

            response.TwoFAEnabled = response["2FAEnabled"];
            response.TwoFAMethod = response["2FAMethod"];
            response.TwoFACode = response["2FACode"];
            response.TwoFAKey = response["2FAKey"];

            this.testPassportalMSPModel = response;

            this.toastr.error(this.translate.instant('langEnterTwoFactorAuth'),
              null, { positionClass: 'toast-top-left', timeOut: 3000 });
          }
          else {
            this.testPassportalMSPModel = null;
            this.toastr.success(response.Message);
            if (!this.isTestPP) {
              this.PPCredentialModal.hide();
              this.checkPPTokenUser();
            }
          }
        } else if (response.Success === false) {
          this.testPassportalMSPModel = null;
          this.toastr.error(response.Message, "", {
            enableHtml: true,
          });
        } else {
          if (this.isTestPP)
            this.toastr.error(this.translate.instant('langErrorInPassportalMSP'));
          else
            this.toastr.error(this.translate.instant('langErrorInsavePassportalMSP'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      if (this.isTestPP)
        this.toastr.error(this.translate.instant('langErrorInPassportalMSP'));
      else
        this.toastr.error(this.translate.instant('langErrorInsavePassportalMSP'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  closePPSettingModel() {
    this.PPCredentialModal.hide();
  }


  public async generateOTP() {
    this._2FACode = "";
    //this.showOTP = false;
    this.stopOTPExpireTimer();
    this.loader.show();

    var self = this;

    var dohandleResponse = function (response) {
      if (response.Success) {
        try {
          const message = response.Message;
          if (message.Error)
            self.toastr.error(message.Error);
          else {
            // Modified formula to obtain the time left, according to the changes in the message structure
            // Counter: is the current time provided in the message
            // ExpiresIn: a little bit confusing, it provides the time it was previously updated
            // Formula is as next: 30 seconds - (current time - previous update time)
            self.timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
            self.startOTPExpireTimer();
            self.showOTP = true;
            self._2FACode = message.OTP;
            self.account.TwoFactorCode = message.OTP;
            self.twoFARecoveryCodes = '';
          }
        }
        catch (e) {
          console.log(e);
          self.toastr.error(self.translate.instant('langGenerateOtpError'));
        }
      }
      else {
        try {
          let parsedMessage = response.Message;
          if (typeof parsedMessage !== 'object') {
            parsedMessage = JSON.parse(response.Message);
          }

          if (parsedMessage && typeof parsedMessage === 'object' && parsedMessage.ERROR) {
            self.toastr.error(parsedMessage.ERROR)
          }
          else {
            self.toastr.error(self.translate.instant('langGenerateOtpError'));
          }
        }
        catch (err) {
          if (response.Message && typeof response.Message === 'string') {
            self.toastr.error(response.Message);
          }
          else {
            self.toastr.error(self.translate.instant('langGenerateOtpError'));
          }
        }
      }
    }

    this.sharedService.getOTP(this.ClientID,"Account", this.AccountID)
      .subscribe(response => {
        if (response) {
          this.loader.hide();
          if (response.hasOwnProperty("2FARequired")) {
            if (response.Error) {
              this.toastr.error(response.Error);
              this.loader.hide();
            }
            else {
              if (response["2FAType"] == "DOTP") {
                this.TwoFAcallBackType = "generateOTP";
                this.duoAuthModal.show(this.AccountID, "Account", null, response["2FAType"], true);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(this.AccountID, "Account", null, response["2FAType"], true).then(
                  (responsePassword) => {
                    if (responsePassword) {
                      dohandleResponse(responsePassword);
                    }
                    else {
                      this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                      this.loader.hide();
                    }
                  }, (err) => {
                    if (err)
                      this.toastr.error(err);
                    this.loader.hide();
                  });
              }
            }
          }
          else {
            dohandleResponse(response);
          }
        }
      });
  }

  goToForms(form) {
    return [`/app/forms/${this.ClientID}/${form.FormInstanceID}`];
  }

  copyAccount2FACode() {
    this.loader.show();

    var self = this;

    var dohandleResponse = function (response) {
      if (response.Success) {
        try {
          var message = response.Message;
          if (message.Error)
            self.toastr.error(message.Error);
          else {
            var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
            var copyCodeMessage = self.translate.instant('langCopy2faCodeSuccess') + ' ' + self.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + self.translate.instant('langSeconds');
            self.copyToClipboard(message.OTP);
            self.toastr.success(copyCodeMessage, null, {
              enableHtml: true
            });

            var interval = setInterval(function () {
              timeLeft = timeLeft - 1;
              if (timeLeft == 0)
                clearInterval(interval);
              $(".timeLeft").html(timeLeft.toString());
            }, 1000)
          }
        }
        catch (e) {
          console.log(e);
          self.toastr.error(self.translate.instant('langErrorInOTPGenerate'));
        }
      }
      else {
        try {
          let parsedMessage = response.Message;
          if (typeof parsedMessage !== 'object') {
            parsedMessage = JSON.parse(response.Message);
          }

          if (parsedMessage && typeof parsedMessage === 'object' && parsedMessage.ERROR) {
            self.toastr.error(parsedMessage.ERROR)
          }
          else {
            self.toastr.error(self.translate.instant('langGenerateOtpError'));
          }
        }
        catch (err) {
          if (response.Message && typeof response.Message === 'string') {
            self.toastr.error(response.Message);
          }
          else {
            self.toastr.error(self.translate.instant('langGenerateOtpError'));
          }
        }
      }
    }

    this.sharedService.getOTP(this.ClientID,"Account", this.AccountID)
      .subscribe(response => {
        if (response) {
          this.loader.hide();
          if (response.hasOwnProperty("2FARequired")) {
            if (response.Error) {
              this.toastr.error(response.Error);
              this.loader.hide();
            }
            else {
              if (response["2FAType"] == "DOTP") {
                this.TwoFAcallBackType = "copyAccount2FACode";
                this.duoAuthModal.show(this.AccountID, "Account", null, response["2FAType"], true);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(this.AccountID, "Account", null, response["2FAType"], true).then(
                  (responsePassword) => {
                    if (responsePassword) {
                      dohandleResponse(responsePassword);
                    }
                    else {
                      this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                      this.loader.hide();
                    }
                  }, (err) => {
                    if (err)
                      this.toastr.error(err);
                    this.loader.hide();
                  });
              }
            }
          }
          else {
            dohandleResponse(response);
          }
        }
      });
  }

  shareCredential(credential?) {
    this.shareCredentialModal.show('', this.account.AccountID, "Account", credential);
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
    else if (tab.TabName == 'Logs' && this.shouldLoadTab(tab.TabName))
      this.getLogs(tab);
    else if (tab.TabName == 'Changes' && this.shouldLoadTab(tab.TabName))
      this.getChanges(tab);
    else if (tab.TabName == 'Map' && this.shouldLoadTab(tab.TabName))
      this.getMap(tab);
    else if (tab.TabName == 'Forms' && this.shouldLoadTab(tab.TabName))
      this.getRelatedForms(tab);
    else if (tab.TabName == 'Sheets') {
      this.isSheetTab = true;
    }
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.detailedNotes.getDetailedNotes(this.AccountID, this.ClientID, "Account");
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
    else if (tab.TabName == 'Linked Devices' && this.shouldLoadTab(tab.TabName))
      this.getAccountLinkedDevices();
  }

  getRequestAccess() {
    this.loading = true;
    this.sharedService.getRequestAccessInfo(
      this.ClientID, this.AccountID, 'Account').subscribe(response => {
        this.loading = false;
        this.canRequestPasswordAccess = false;
        this.passwordAccessDeniedResponse = response;
      }, error => {
        console.log('error: ', error);
        this.loading = false;
      });
  }

  showDiagram() {
    this.relationShipDiagram.show(this.AccountID, "Account", this.account.Title);
  }

  onChangeObject(event) {
    // Need to clear some state before navigating
    this.account.UserName = '';
    this.showUsername = false;
    this.spellUserName = false;
    this.UserSpelling = null;
    this.PasswordSpelling = null;
    this.spellUserPassword = false;
    this.showPassword = false;
    this.sharedService.onChangeObject('accounts', this.ClientID, event);
  }


  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.account.Notes = revision[0].RevisionText;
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
    this.confirmStatusModal.show(val, 'Account');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.account.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.account.AlertActive = response.AlertActive;
    const option = this.account.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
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
    this.handleDropdownResponse(this.account.ObjectOptions);
  }

  startOTPExpireTimer() {
    this.interval = interval(1000).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(() => {
      if (this.timeLeft > 1) {
        this.timeLeft--;
      } else {
        this.generateOTP();
      }
    });
  }

  stopOTPExpireTimer() {
    if (this.interval) {
      this.interval.unsubscribe();
    }
  }

  promptCredentialAccessReason() {

    var self = this;
    var promise = new Promise((resolve, reject) => {
      if (this.current_user.Prompt == "1") {
        this.modals = new ModalsService();
        this.modals.enqueue({
          title: 'Specify why you need this password.',
          input: 'text',
          inputAttributes: {
            autocapitalize: 'off'
          },
          showCancelButton: false,
          confirmButtonText: 'Submit',
          showLoaderOnConfirm: true,
          preConfirm: (reason) => {
            return new Promise(function (resolve, reject) {
              if (reason) {
                self.sharedService.submitPasswordAccessReason(reason, self.account.AccountID, 'Account')
                  .subscribe(response => {
                    if (response.Save == 'Success') {
                      resolve(true);
                    } else {
                      reject('Some error occurs while submit reason!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
              else
                reject("Please input reason");
            }).catch(error => {
              Swal.showValidationMessage(error)
            });
          },
          allowOutsideClick: () => !Swal.isLoading()
        }, DefaultPriorities.ACCESS_PASSWORD_REASON).subscribe(({ result }) => {
          if (result.isConfirmed) {
            resolve(result.value);
          }
          else
            reject("");
        });
      }
      else
        resolve(true);
    })

    return promise;

  }


  async duoAuthCompleted(response) {
    if (this.TwoFAcallBackType == "displayPassword") {
      if (response) {
        this.account.UserPassword = response["Password"];
        this.showPassword = !this.showPassword;
        this.spellUserPassword = false;
      }
      else {
        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
      }
    }
    else if (this.TwoFAcallBackType == "copyUserPassword") {
      if (response) {
        this.copyToClipboard(response["Password"]);
        this.toastr.success(this.translate.instant('langPasswordCopied'));
        this.loader.hide();
      }
      else {
        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
        this.loader.hide();
      }
    }
    else if (this.TwoFAcallBackType == "spellPassword") {
      if (response) {
        this.loader.show();
        this.accountsService.spellPassword(this.ClientID, response.PasswordEncrypted)
          // tslint:disable-next-line: no-shadowed-variable
          .subscribe(response => {
            this.PasswordSpelling = response;
            this.spellUserPassword = !this.spellUserPassword;
            this.showPassword = false;
            this.loader.hide();
          }, error => {
            console.log('Error: ', error);
            this.loader.hide();
          });
      }
      else {
        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
        this.loader.hide();
      }
    }
    else if (this.TwoFAcallBackType == "generateOTP") {
      if (response.Success) {
        try {
          const message = response.Message;
          if (message.Error)
            this.toastr.error(message.Error);
          else {
            // Modified formula to obtain the time left, according to the changes in the message structure
            // Counter: is the current time provided in the message
            // ExpiresIn: a little bit confusing, it provides the time it was previously updated
            // Formula is as next: 30 seconds - (current time - previous update time)
            this.timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
            this.startOTPExpireTimer();
            this.showOTP = true;
            this._2FACode = message.OTP;
            this.account.TwoFactorCode = message.OTP;
          }
        }
        catch (e) {
          console.log(e);
          this.toastr.error(this.translate.instant('langGenerateOtpError'));
        }
      }
      else {
        try {
          let parsedMessage = response.Message;
          if (typeof parsedMessage !== 'object') {
            parsedMessage = JSON.parse(response.Message);
          }

          if (parsedMessage && typeof parsedMessage === 'object' && parsedMessage.ERROR) {
            this.toastr.error(parsedMessage.ERROR)
          }
          else {
            this.toastr.error(this.translate.instant('langGenerateOtpError'));
          }
        }
        catch (err) {
          if (response.Message && typeof response.Message === 'string') {
            this.toastr.error(response.Message);
          }
          else {
            this.toastr.error(this.translate.instant('langGenerateOtpError'));
          }
        }
      }
    }
    else if (this.TwoFAcallBackType == "copyAccount2FACode") {
      if (response.Success) {
        try {
          var message = response.Message;
          if (message.Error)
            this.toastr.error(message.Error);
          else {
            var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
            var copyCodeMessage = this.translate.instant('langCopy2faCodeSuccess') + ' ' + this.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + this.translate.instant('langSeconds');
            this.copyToClipboard(message.OTP);
            this.toastr.success(copyCodeMessage, null, {
              enableHtml: true
            });

            var interval = setInterval(function () {
              timeLeft = timeLeft - 1;
              if (timeLeft == 0)
                clearInterval(interval);
              $(".timeLeft").html(timeLeft.toString());
            }, 1000)
          }
        }
        catch (e) {
          console.log(e);
          this.toastr.error(this.translate.instant('langErrorInOTPGenerate'));
        }
      }
      else {
        try {
          let parsedMessage = response.Message;
          if (typeof parsedMessage !== 'object') {
            parsedMessage = JSON.parse(response.Message);
          }

          if (parsedMessage && typeof parsedMessage === 'object' && parsedMessage.ERROR) {
            this.toastr.error(parsedMessage.ERROR)
          }
          else {
            this.toastr.error(this.translate.instant('langGenerateOtpError'));
          }
        }
        catch (err) {
          if (response.Message && typeof response.Message === 'string') {
            this.toastr.error(response.Message);
          }
          else {
            this.toastr.error(this.translate.instant('langGenerateOtpError'));
          }
        }
      }
    }
  }

  public async verifyPush(isVerify) {
    try {
      this.loader.show();
      const data = {
        Data: {
          SendCode: isVerify,
          ppTFKey: this.testPassportalMSPModel.TwoFAKey,
          ppTFCode: this.testPassportalMSPModel.TwoFACode.Text,
          ppTokenUserSave: this.isTestPP,
          UserID: Helpers.getUserID(this.current_user),
          ppUrl: this.passportalMSPForm.value.ppUrl,
          ppEmail: this.passportalMSPForm.value.ppEmail,
          ppPass: this.passportalMSPForm.value.ppPass,
          ppPassphrase: this.passportalMSPForm.value.ppPassphrase
        }
      };

      const response = await this.accountsService.verifyPush(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(this.translate.instant('langConnectionToPassPortalMSPSuccess'));
          this.testPassportalMSPModel = null;
        } else if (response.Success === false) {
          this.toastr.error(response.Message, "", {
            enableHtml: true,
            timeOut: 50000
          });

        } else {
          if (isVerify)
            this.toastr.error(this.translate.instant('langErrorVerify'));
          else
            this.toastr.error(this.translate.instant('langErrorPush'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      if (isVerify)
        this.toastr.error(this.translate.instant('langErrorVerify'));
      else
        this.toastr.error(this.translate.instant('langErrorPush'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  toogleClickEvent(template) {
    this.editModal(template);
  }
  getAccountLinkedDevices() {
    this.accountsService.getAccountLinkDevices(this.ClientID, this.AccountID)
      .subscribe(response => {
        this.accountLinkDevice = response;
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }
  get2faRecoveryCodes() {
    this.loader.show();
    this.accountsService.getTwoFARecoveryCodes(this.account.AccountID).subscribe(response => {
      if (response) {
        if (response.Success) {
          this.twoFARecoveryCodes = response.Message;
          this.showOTP = false;
          this.loader.hide();
        }
        else {
          this.toastr.error(response.Message);
          this.loader.hide();
        }
      }
    },error => {
      console.log('Error: ', error);
      this.loader.hide();
    });
  }
  onAfterPrint() {
    alert();
  }
}
