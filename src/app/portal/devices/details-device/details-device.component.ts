import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, NgZone} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DevicesService } from './../devices.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { interval, Subscription, throwError } from 'rxjs';
import { KEYS } from '../../../services/keys';
import { AppConfig } from '../../../app.config';
import { AddEditDeviceModal } from '../add-edit-device/add-edit-device.component';
import { ListInfoModalComponent } from '../list-info/list-info.component';
import { AccessListModalComponent } from '../../../shared/access-list/access-list.component';
import { PWDAccessListModalComponent } from '../../../shared/pwd-access-list/pwd-access-list.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { finalize, concatMap, takeUntil } from 'rxjs/operators';
import { DomSanitizer, Title } from '@angular/platform-browser';
import { PortalDetailsBase } from '../../base-classes/portal-details-base';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { ObjectType } from '../../../shared/models/enums/object-type.enum';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { Tab } from '../../../shared/models/tab.model';
import { ObjectNote } from '../../../shared/models/object-note.model';
import { RMMItem } from '../../../shared/models/rmm-item.model';
import { VCenterVM } from '../../../shared/models/vcenter-vm.model';
import { VMInfo, VMInfoItem } from '../../../shared/models/vm-info-item.model';
import { VmListingComponent } from '../vm-listing/vm-listing.component';
import { VMType } from '../../../shared/models/enums/vm-type.enum';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { VmDetailsModal } from '../../../shared/vm-details-modal/vm-details-modal.component';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { parseBreadcrumbObjects } from '../../utils/base-details.utils';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { ShareCredentialComponent } from '../../../shared/share-credentials/share-credentials.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { TranslateService } from '@ngx-translate/core';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { ModalsService } from '../../../core/services/modals/modals.service';
import Swal from 'sweetalert2';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import { AccountsService } from '../../accounts/accounts.service';
import { DuoAuthComponent } from '../../../shared/duo-auth/duo-auth.component';
import { LoginService } from '../../../login/login.service';
import htmldiff from '../../../../assets/script/htmldiff.js';
import { LionGardMetrics } from '../liongard-metrics/liongard-metrics.component';
import { isEmpty } from 'lodash';
declare let moment: any;

@Component({
  selector: 'details-device',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './details-device.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsDeviceModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @Output() refreshMenu: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'device-edit';
  @ViewChild('detailsDeviceModal') public detailsDeviceModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('addEditDeviceModal', { static: true }) addEditDeviceModal: AddEditDeviceModal;
  @ViewChild('listInfoModalComponent', { static: true }) listInfoModalComponent: ListInfoModalComponent;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @ViewChild('pwdAccessListModalComponent', { static: true }) pwdAccessListModalComponent: PWDAccessListModalComponent;
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild(VmListingComponent, { static: true }) vmListing: VmListingComponent;
  @ViewChild(VmDetailsModal, { static: true }) vmDetails: VmDetailsModal;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('shareCredentialModal', { static: true }) shareCredentialModal: ShareCredentialComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;
  @ViewChild('lionGardMetricsModal', { static: true }) lionGardMetricsModal: LionGardMetrics;
  moment = moment;
  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;
  deviceId = 0;
  device: any;
  interactions: any[] = [];
  ClientID: any = 0;
  interactionCount: number = 0;
  isError: boolean = false;
  errorMessage: string;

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
  devicesOverview: any[] = [];
  templateTabs: any;
  public changeInfo: ChangeInfo;
  templates: any[] = [];
  isTemplateTab: boolean = false;
  templateTabId: number;
  credentialValue: any;
  folderValue: any;
  showDiv: boolean = true;
  readonly baseURL = this._config.config.rootURL;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  detailedNotes: ObjectNote[];
  logs: any;
  WMI: any;
  wmiObject: any[] = [];
  wmiObjectType: any;
  wmiObjectSubType: any;
  wmiObjectItem: number;
  objectKeys = Object.keys;
  switchPorts: any;
  showUsername: boolean = false;
  spellUserName: boolean = false;
  UserSpelling: any;
  PasswordSpelling: any;
  showPassword: boolean = false;
  spellUserPassword: boolean = false;
  networkInterfaces: any;
  services: any[] = [];
  VCenterVms: VCenterVM[] = [];
  VMInfo: VMInfoItem[] = [];
  VHostVms: any[] = [];
  isCompareRevision: boolean = false;
  firstComparision: any;
  secondComparision: any;
  comparisionValue: any;
  firstComparisionError: boolean = false;
  secondComparisionError: boolean = false;
  relatedForms: any;
  activeFolderTab: string = 'list';
  confirmationWithoutCancel: boolean;
  prefferedAccessIPList: any[] = [];
  showManagement: boolean = true;
  showIPHref: boolean = false;
  showLastUpdatedPassword: boolean = false;
  config: any;
  dateFormatForMoment: string;
  isDellExists: boolean = false;
  accessDeniedResponse: any = null;
  public rmmList: RMMItem[] = [];
  public vmType = VMType;
  activeTabId: any;
  canRequestPasswordAccess: boolean = false;
  passwordAccessDeniedResponse: any = null;
  public current_user: any;
  account: any;
  _2FACode: string;
  interval;
  timeLeft: number = 30;
  showOTP: boolean = false;

  ManagementList: any;

  TwoFAcallBackType: string = "";
  twoFARecoveryCodes: any;
  lionGardMetrics: any[] = [];
  isLionGardMetrics: boolean = false;
  lionGardMetricsMessage: any;
  harmonyMetrics: any;
  constructor(
    helper: Helpers,
    injector: Injector,
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected devicesService: DevicesService,
    private _config: AppConfig,
    private sanitizer: DomSanitizer,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    config: AppConfig,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    sharedService: SharedService,
    toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sidebarService: SidebarService,
    private modals: ModalsService,
    protected accountsService: AccountsService,
    private ngZone: NgZone,
    protected loginService: LoginService
  ) {
    super(injector);
    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.deviceId = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.switchPorts = null;
      this.lionGardMetrics = [];
      this.lionGardMetricsMessage=null;
      this.getDateTimeFormat();
      this.getDevices();
      this.config = config.getConfig();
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
    });
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'Device') {
      this.getDevices();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  ngOnInit(): void {
  }

  ngOnDestroy() {
    this.stopOTPExpireTimer();
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  async getDevices(val?) {
    try {
      const deviceResponse = await this.devicesService.getDevice(this.deviceId, this.ClientID, 'View').toPromise();
      this.handleDeviceResponse(deviceResponse, val);

      const dropdown = await this.getDropdown(this.ClientID, deviceResponse, this.deviceId, 'Device');
      dropdown.Items.push({
        ItemIcon: 'fa fa-print',
        ItemName: 'Print'
      });

      if (this.device && this.device.hasOwnProperty("InOut")) {
        this.device.inout = this.device.InOut;
      }

      if (this.device && this.device.hasOwnProperty('inout')) {
        if (this.device.inout === null || this.device.inout === undefined || this.device.inout === true) {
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

    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingDeviceError'));

      this.router.navigate(['app/devices']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  async getAccount(val?) {
    const accountResponse = await this.accountsService.getAccount(this.device.AccountID, this.ClientID, 'View').toPromise();
    if (accountResponse) {
      this.account = accountResponse;
    }
  }

  private checkNoteBit(): void {
    if (this.device) {
      if (this.device.NoteBit || this.device.notebit) {
        this.displayNoteBitWarning();
      }
    }
  }


  checkShowManagement() {
    if (!this.showIPHref && !this.device.altLink)
      this.showManagement = false;
    else
      this.showManagement = true;
  }

  checkIPHref() {
    if (this.device.IPLink) {
      let tempIPHref = this.device.IPLink;
      tempIPHref = tempIPHref.replace(this.device.PrefferedAccess.toString().toLowerCase() + '://', '');
      tempIPHref = tempIPHref.replace(':' + this.device.Port, '');

      if (tempIPHref.length !== 0 && this.device.PrefferedAccess)
        this.showIPHref = true;
    } else
      this.showIPHref = false;
  }

  handleDeviceResponse(response: any, val?: any): any {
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
        this.lionGardMetrics = [];
        this.lionGardMetricsMessage = null;
        this.harmonyMetrics = null;
        this.twoFARecoveryCodes = '';
        this.showOTP = false;
        this.device = response;
        if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
          this.getCredentials();
        }
        if (this.device.AccountID) {
          this.getAccount();
        }
        this.isError = false;
        this.device.ContactName = this.device.ContactName == null || this.device.ContactName == 'null'
          ? ''
          : this.device.ContactName.toString().trim();
        this.getNetworkInterfaces();
        this.checkIPHref();
        this.checkShowManagement();

        if (this.device.Make && this.device.Make.toString().toLowerCase().includes("dell")) {
          this.isDellExists = true;
        }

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

        if (this.device.Location == null || this.device.Location == "") {
          if (this.device.AddressID) {
            this.device.Location = "";
            if (this.device.address1)
              this.device.Location += this.device.address1 + "<br>";
            if (this.device.address2)
              this.device.Location += this.device.address2 + "<br>";
            if (this.device.city || this.device.state)
              this.device.Location += this.device.city + " , " + this.device.state;
            if (this.device.zip)
              this.device.Location += " " + this.device.zip + "<br>";
            if (this.device.telephone)
              this.device.Location += "Tel : " + this.device.telephone;

            //if (this.device.Location)
            //  this.device.Location = this.device.Location.substring(0, this.device.Location.length - 1);
          }
        }

        if (this.device.Tabs) {
          this.device.Tabs.filter(x => {
            if (x.TabType === 'RMM') {
              this.rmmList.push({
                value: null,
                tab: x
              });
            }

            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }
          });
        }

        this.templateTabs = this.device.Tabs.filter(x => x.TabType === 'Templates');
        this.device.Tabs = this.device.Tabs.filter(x => x.TabType !== 'Templates');

        if (this.device.Changes) 
          this.device.Tabs.push({ Count: this.device.ChangeCount, TabName: "Changes", TabType: "Tab" })

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();

          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.device.Tabs = this.device.Tabs.filter((tab) => tab.TabName != 'Changes');

        this.device.Integrations.forEach((integration: any) => {
          if (integration.ForeignType == "LG") {
            this.device.Tabs.push({ TabName: "LionGard Metrics", TabType: "Tab" })
          }
          if (integration.ForeignType == "HRM") {
            this.device.Tabs.push({ TabName: "Harmony Metrics", TabType: "Tab" })
            if (integration.JsonData)
            this.harmonyMetrics = Object.keys(integration.JsonData).map(key => ({ key, value: integration.JsonData[key] }));

          }
        });
        
        
        this.isSheetTab = false;
        this.isDrawTab = false;

        this.resetRelations();
        if (this.utilities.shouldDisplayRelationships(this.current_user) && this.device.Tabs.find(x => x.TabName === 'Relationships')) {
          this.getRelationShips({ TabName: 'Relationships' });
        }

        this.sharedService.setTitle(response.HTMLTitle);

        if (this.device.LastPasswordUpdated != null && this.device.LastPasswordUpdated != "")
          this.showLastUpdatedPassword = true;
        else
          this.showLastUpdatedPassword = false;

        this.helpers.handleInOutResponse(response);

        // Sort device configurations
        if (this.device.DeviceConfiguration && this.device.DeviceConfiguration.Files) {
          const files = this.device.DeviceConfiguration.Files.map(f => ({
            ...f,
            SubmitDate: new Date(f.SubmitTime)
          }));
          this.device.DeviceConfiguration.Files = files.sort((a, b) => {
            if (a.SubmitDate > b.SubmitDate) {
              return 1;
            }
            else if (a.SubmitDate < b.SubmitDate) {
              return -1;
            }
            else {
              return 0;
            }
          });
        }

        // Populate dropdown and breadcrumb options
        this.objectsToBreadcrumb = parseBreadcrumbObjects(response);
        if (!this.device.CredentialAccess) {
          if (this.current_user.DenyEncryptCode ||
            !this.current_user.PasswordAccess) {
            this.canRequestPasswordAccess = true;
          }
        }

        this.CheckPasswordAccess(response, this.current_user);
        if (this.device.DMURLs) {
          this.device.DMURLs.map((col) => {
            col.IPIcon = "";
            col.PreferredAccessURL = col.URL;
            Helpers.getPreferredAccessNew(this.baseURL, col);
          });
        }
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

  getNetworkInterfaces() {
    this.sharedService.getNetworkInterfaces(this.deviceId, this.ClientID, 'View')
      .subscribe(response => {
        if (response) {
          this.networkInterfaces = response;
          if (this.networkInterfaces?.NetworkInterfaces?.length) {
            this.networkInterfaces['networkInterfaceList'] = [];
            this.networkInterfaces['switchPortList'] = [];
            this.networkInterfaces.NetworkInterfaces.forEach(networkInterface => {
              if (!isEmpty(networkInterface?.IPAddress) || !isEmpty(networkInterface?.MACAddress)) {
                this.networkInterfaces['networkInterfaceList'].push(networkInterface);
              } else {
                this.networkInterfaces['switchPortList'].push(networkInterface);
              }
            });
          }
        }
      }, error => {
        console.log('error: ', error);
      });
  }

  displayUser(type?: any) {
    this.loader.show();
    const credentialID = type == 'account' ? this.account.credentialID : this.device.credentialID;
    const credentialType = type == 'account' ? this.account.credentialType : this.device.credentialType;
    this.sharedService.getUsername(credentialID, credentialType)
      .subscribe(response => {
        if (response) {
          if (type == 'account') {
            this.account.UserName = response.UserName;
          } else {
            this.device.UserName = response.UserName;
          }
          this.showUsername = !this.showUsername;
          this.spellUserName = false;
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  copyDeviceUserName(type?: any) {
    const credentialID = type == 'account' ? this.account.credentialID : this.device.credentialID;
    const credentialType = type == 'account' ? this.account.credentialType : this.device.credentialType;
    this.sharedService.getUsername(credentialID, credentialType)
      .subscribe(response => {
        this.copyToClipboard(response.UserName);
        this.toastr.success(this.translate.instant('langUsernameCopied'));
      });
  }

  openDell(make) {
    window.open(`https://www.dell.com/support/home/us/en/19/product-support/servicetag/${make}`, '_blank')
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

  spellUser(type?: any) {
    this.loader.show();
    const credentialID = type == 'account' ? this.account.credentialID : this.device.credentialID;
    const credentialType = type == 'account' ? this.account.credentialType : this.device.credentialType;
    this.sharedService.getUsername(credentialID, credentialType)
      .subscribe(response => {
        if (response) {
          this.devicesService.spellPassword(this.ClientID, response.UserNameEncrypted)
            // tslint:disable-next-line: no-shadowed-variable
            .subscribe(response => {
              this.UserSpelling = response;
              this.spellUserName = !this.spellUserName;
              this.showUsername = false;
              this.loader.hide();
            }, error => {
              console.log('Error: ', error);
              this.loader.hide();
            });
        }
      });
  }

  displayPassword(type?: any) {
    const credentialID = this.device.credentialID;
    const credentialType = this.device.credentialType;
    this.promptCredentialAccessReason().then(
      (val) => {
        this.loader.show();
        this.sharedService.getPassword(credentialID, credentialType)
          .subscribe(response => {
            if (response.hasOwnProperty("2FARequired")) {
              if (response.Error) {
                this.toastr.error(response.Error);
                this.loader.hide();
              }
              else {
                if (response["2FAType"] == "DOTP") {
                  this.TwoFAcallBackType = "displayPassword";
                  this.duoAuthModal.show(credentialID, credentialType, null, response["2FAType"]);
                }
                else {
                  // Prompt for 2FA
                  this.prompt2FA(credentialID, credentialType, null, response["2FAType"]).then(
                    (responsePassword) => {
                      if (responsePassword) {
                        if (type == 'account') {
                          this.account.UserPassword = responsePassword["Password"];
                        } else {
                          this.device.UserPassword = responsePassword["Password"];
                        }
                        this.showPassword = !this.showPassword;
                        this.spellUserPassword = false;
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
              if (type == 'account') {
                this.account.UserPassword = response.Password;
              } else {
                this.device.UserPassword = response.Password;
              }
              this.showPassword = !this.showPassword;
              this.spellUserPassword = false;
              this.loader.hide();
            }

          }, error => {
            console.log('Error: ', error);
            this.loader.hide();
          });
      },
      (err) => {
        if (err)
          this.toastr.error(err);
        this.loader.hide();
      }
    );
  }

  copyUserPassword(type?: any) {
    const credentialID = type == 'account' ? this.account.credentialID : this.device.credentialID;
    const credentialType = type == 'account' ? this.account.credentialType : this.device.credentialType;
    this.promptCredentialAccessReason().then(
      (val) => {
        this.sharedService.getPassword(credentialID, credentialType)
          .subscribe(response => {
            if (response.hasOwnProperty("2FARequired")) {
              if (response.Error) {
                this.toastr.error(response.Error);
                this.loader.hide();
              }
              else {
                if (response["2FAType"] == "DOTP") {
                  this.TwoFAcallBackType = "copyUserPassword";
                  this.duoAuthModal.show(credentialID, credentialType, null, response["2FAType"]);
                }
                else {
                  // Prompt for 2FA
                  this.prompt2FA(credentialID, credentialType, null, response["2FAType"]).then(
                    (responsePassword) => {
                      if (responsePassword) {
                        this.copyToClipboard(responsePassword["Password"]);
                        this.toastr.success(this.translate.instant('langPasswordCopied'));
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
              this.copyToClipboard(response.Password);
              this.toastr.success(this.translate.instant('langPasswordCopied'));
              this.loader.hide();
            }
          });
      },
      (err) => {
        this.loader.hide();
        if (err)
          this.toastr.error(err);
      }
    );
  }

  spellPassword(type?: any) {
    const credentialID = type == 'account' ? this.account.credentialID : this.device.credentialID;
    const credentialType = type == 'account' ? this.account.credentialType : this.device.credentialType;
    this.promptCredentialAccessReason().then(
      (val) => {
        this.loader.show();
        this.sharedService.getPassword(credentialID, credentialType)
          .subscribe(response => {

            var self = this;

            var doSpellPassword = function (response) {
              self.devicesService.spellPassword(self.ClientID, response.PasswordEncrypted)
                // tslint:disable-next-line: no-shadowed-variable
                .subscribe(response => {
                  self.PasswordSpelling = response;
                  self.spellUserPassword = !self.spellUserPassword;
                  self.showPassword = false;
                  self.loader.hide();
                }, error => {
                  console.log('Error: ', error);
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
                  this.duoAuthModal.show(credentialID, credentialType, null, response["2FAType"]);
                }
                else {
                  // Prompt for 2FA
                  this.prompt2FA(credentialID, credentialType, null, response["2FAType"]).then(
                    (responsePassword) => {
                      if (responsePassword) {
                        doSpellPassword(responsePassword);
                      }
                      else {
                        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                      }
                    }, (err) => {
                      if (err)
                        this.toastr.error(err);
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

  editModal(template) {
    const record = {
      deviceID: this.deviceId,
      clientID: this.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditDeviceModal.show(record);
  }

  private displayNoteBitWarning(): void {
    this.isConfirmation = true;
    this.confirmationMessage = 'Please pay attention to the notes of this Device.';
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
  }

  deleteDevice(device) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + device.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete device';
    this.confirmationId = `${this.deviceId}`;
    this.confirmationType = 'Device';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Device': this.confirmDeleteDevice(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteDevice(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.deviceId, this.ClientID, 'Device').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langDeleteDeviceSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langDeleteDeviceSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langDeleteDeviceError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langDeleteDeviceError'));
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

  getFolders(tab: any) {
    this.folderValue = null;
    this.loader.show();
    this.sharedService.getFolders(this.deviceId, this.ClientID, 'Device').subscribe(response => {
      if (response) {
        response.Folders = response.Folders.filter(x => !x.Deleted)
        this.folderValue = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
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

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.deviceId, 'Device', this.ClientID).subscribe(response => {
      if (response) {
        this.interactionCount = response.InteractionCount;
        this.interactions = response.Interactions;
      }
      this.saveLoadedTab(tab.TabName);
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });

  }

  getCredentials(tab?: any) {
    this.loader.show();
    this.sharedService.getCredentials(this.deviceId, 'Device', this.ClientID)
      .subscribe(response => {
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
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.deviceId, this.ClientID, 'Device').subscribe(response => {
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
    this.sharedService.getChanges(this.deviceId, this.ClientID, 'Device').subscribe(response => {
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

  getLogs(tab: any) {
    this.loader.show();
    this.devicesService.getLogs(this.deviceId, this.ClientID).subscribe(response => {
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

  getNotes(tab: any) {
    this.loader.show();
    this.sharedService.getDetailedNotes(this.deviceId, this.ClientID, 'View', "Device")
      .subscribe(response => {
        if (response) {
          this.detailedNotes = response;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  sanitizeHtml(data) {
    try {
      return this.sanitizer.bypassSecurityTrustHtml(data);
    } catch (error) {

    }
  }

  sanitizeUrl(url: string) {
    return this.sanitizer.bypassSecurityTrustUrl(url);
  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  getWMI(tab: any) {
    this.loader.show();
    this.devicesService.getWMI(this.deviceId, this.ClientID)
      .subscribe(response => {
        if (response) {
          if (response.DisplayWMI) {
            this.WMI = response.WMI;
            if (this.WMI)
              this.wmiObjectDetails(this.WMI[0], 0);
          }
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  wmiObjectDetails(wmi, index) {
    this.loader.show();
    this.devicesService.objectDetails(wmi.WMIObjectDetailsUrl)
      .subscribe(response => {
        if (response) {
          this.wmiObjectItem = index;
          this.wmiObjectType = response.WMIObjectType;
          this.wmiObjectSubType = response.WMIObjectType.substring(0, response.WMIObjectType.length - 1);
          if (response.WMIObjectType == 'ScheduledTasks') {
            if (response.hasOwnProperty(response.WMIObjectType)) {
              response[`${response.WMIObjectType}`][0].ScheduledTask.filter(x => {
                if (x.Property == 'Task Info') this.wmiObject = x.Value;
              });
            }
            else
              this.wmiObject = [];
          } else {
            this.wmiObject = response[`${response.WMIObjectType}`] ? response[`${response.WMIObjectType}`] : [];
          }
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  softwareDetails(item, key) {
    switch (this.wmiObjectType) {
      case 'Softwares':
        if (key == 'Name')
          this.listInfoModalComponent.show(item['Name-URL'], this.wmiObjectType);
        else if (key == 'Vendor')
          this.listInfoModalComponent.show(item['Vendor-URL'], 'Vendor');
        break;
      case 'Processes':
        this.listInfoModalComponent.show(item['Caption-URL'], this.wmiObjectType);
    }
  }

  getSwitchPorts(tab: any) {
    this.loader.show();
    this.devicesService.getSwitchPorts(this.deviceId, this.ClientID, 'View')
      .subscribe(response => {
        if (response) {
          this.switchPorts = response;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getServices(tab: any) {
    this.loader.show();
    this.sharedService.getService(this.deviceId, 'View')
      .subscribe(response => {
        if (response) {
          this.services = response.Services;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getVCenterVMs(tab: any) {
    this.loader.show();
    this.devicesService.getVCenterVMs(this.deviceId, this.ClientID)
      .subscribe(response => {
        this.VCenterVms = response.VCenterVMs;
        this.VCenterVms.shift();
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        this.loader.hide();
        throw error;
      });
  }

  public getVM(key: string, item: VCenterVM): void {
    switch (key) {
      case this.vmType.vCenterServer:
        this.listInfoModalComponent.show(item[`${key}-URL`], 'VCenterVMs');
        break;
      case 'VMName':
        this.listInfoModalComponent.show(item[`${key}-URL`], 'VMs');
        break;
      case this.vmType.Host:
        this.listInfoModalComponent.show(item[`${key}-URL`], 'Hosts');
        break;
      case this.vmType.ResourcePool:
        this.listInfoModalComponent.show(item['ResourcePool-URL'], 'ResourcePools');
        break;
      case this.vmType.Cluster:
        this.listInfoModalComponent.show(item['Cluster-URL'], 'Clusters');
        break;
    }
  }

  public getVMDetails(vmInfo: VMInfo, type?: VMType): void {
    this.loader.show();
    if (type) {
      vmInfo.Property = type;

      switch (type) {
        case this.vmType.vCenterServer:
          vmInfo.URL = vmInfo['vCenterServer-URL'];
          break;
        case this.vmType.Host:
          vmInfo.URL = vmInfo['Host-URL'];
          break;
        case this.vmType.ResourcePool:
          vmInfo.URL = vmInfo['ResourcePool-URL'];
          break;
        case this.vmType.Cluster:
          vmInfo.URL = vmInfo['Cluster-URL'];
          break;
      }
    }

    this.devicesService.objectDetails(vmInfo.URL).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.VCenterVMs) {
        if (response.VCenterVMs.length > 0) {
          response.VCenterVMs.shift();
          this.vmListing.show(vmInfo.Property, response.Title, response.VCenterVMs);
        } else {
          this.toastr.info(this.translate.instant('langNotAnyVCenterVM'));
        }
      }

      if (response.Hosts && response.Hosts.length > 0 && response.Hosts[0]) {
        if (response.Hosts[0].length > 0) {
          response.Hosts[0].shift();
          this.vmListing.show(vmInfo.Property, response.Title, response.Hosts[0]);
        } else {
          this.toastr.info(this.translate.instant('langNotAnyHost'));
        }
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGettingVmError'));
      throw error;
    });
  }

  public getVMDetailsByName(record: any): void {
    console.log(record);
    this.devicesService.getVM(record.VMID, this.ClientID).subscribe(response => {
      const data = response.VMs[0].VM;

      this.vmDetails.show(record, data);
      this.loader.hide();
    }, error => {
      this.loader.hide();
      throw error;
    }
    );
  }

  public getVMDetailsByHost(vmInfo: VMInfo): void {
    this.loader.show();
    let server = '';
    let host = '';
    for (const row of this.VMInfo[0].VM) {
      if (row.Property === this.vmType.vCenterServer) {
        server = row.Value;
      }
      if (row.Property === this.vmType.Host) {
        host = row.Value;
      }
    }

    this.devicesService.getVMWareVMs(server, host, this.ClientID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.VCenterVMs) {
        if (response.VCenterVMs.length > 0) {
          response.VCenterVMs.shift();
          this.vmListing.show(vmInfo.Property, response.Title, response.VCenterVMs);
        } else {
          this.toastr.info(this.translate.instant('langNotAnyVCenterVM'));
        }
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGettingVmError'));
      throw error;
    });
  }

  getVMInfo(tab: any) {
    this.loader.show();
    this.devicesService.getVMInfo(this.deviceId, this.ClientID)
      .subscribe(response => {
        this.VMInfo = response.VMs;
        this.loader.hide();
        this.saveLoadedTab(tab.TabName);
      }, error => {
        this.loader.hide();
        throw error;
      });
  }

  getVMHost(tab: any) {
    this.loader.show();
    this.devicesService.getVMHost(this.deviceId, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.VHostVms = response.VCenterVMs;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log('Erorr: ', error);
        this.loader.hide();
      });
  }

  compareRevisions() {
    this.isCompareRevision = true;
  }

  onChange(val, type) {
    switch (type) {
      case 1:
        if (val)
          this.firstComparision = val;
        break;
      case 2:
        if (val)
          this.secondComparision = val;
        break;
    }
  }

  getComparision() {
    this.loader.show();
    if (this.firstComparision && this.secondComparision) {
      this.firstComparisionError = false;
      this.secondComparisionError = false;
      const obj = {
        firstConfig: this.firstComparision,
        secondConfig: this.secondComparision
      };
      this.devicesService.getComparision(this.deviceId, this.ClientID, obj)
        .subscribe(response => {
          if (response) {
            this.comparisionValue = response;
            this.comparisionValue['afterComparision']=htmldiff(response.FirstValue, response.SecondValue);
          }
          this.loader.hide();
        }, error => {
          console.log('Error: ', error);
          this.loader.hide();
        });
    } else {
      if (!this.firstComparision) {
        this.firstComparisionError = true;
      }
      if (!this.secondComparision)
        this.secondComparisionError = true;
      this.loader.hide();
    }
  }

  deviceAccessList(device) {
    const obj = {
      type: 'Device',
      itemID: device.DeviceID,
      clientID: device.ClientID
    };
    this.accessListModalComponent.show(obj);
  }

  accessList(device, option) {
    switch (option.option) {
      case 'Device Access':
        this.deviceAccessList(device);
        return;
      case 'Password Access':
        this.pwdAccessList(device);
        return;
      case 'PWD Changes':
        this.pwdChangeList(device);
        return;
      case 'Password Changes':
        this.pwdChangeList(device);
        return;
      case 'Update Device':
        this.updateDevice(device, false);
        return;
      case 'Update Device (txt)':
        this.updateDevice(device, true);
        return;
      case 'Turn Subscription on!':
        this.switchSubscription(device, option);
        return;
      case 'Turn Subscription off!':
        this.switchSubscription(device, option);
        return;
      case 'Copy Device':
        this.copyObject(ObjectType.Device, device.DeviceID, this.ClientID);
        return;
      case 'Print':
        if (this.credentialValue || this.objectIncludeCredentials(device)) {
          this.displayPasswordsUnmasked.show();
        } else {
          this.printPDF();
        }

        return;
    }

    if (option.itemValue === OptionValues.MarkIn || option.itemValue === OptionValues.MarkOut) {
      this.toggleInOut({
        inOut: this.device.inout === null || this.device.inout === undefined || this.device.inout === true ? false : true,
        id: this.device.DeviceID,
        clientID: this.device.ClientID,
      });
    }
  }

  public async printPDF(shouldGetPasswords?) {
    this.loader.show();
    this.displayPasswordsUnmasked.close();

    this.devicesService.printPdf([{ DeviceID: this.deviceId, ClientID: this.ClientID }], shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj))
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, error => {
      this.toastr.error(this.translate.instant('langPrintingDeviceError'));
      this.loader.hide();
      throw error;
    });
  }

  private copyObject(objectType: ObjectType, objectId: number, clientId: number) {
    this.sharedService.copyObject(objectType, objectId, clientId).subscribe(response => {
      if (response.Success === false) this.toastr.error(response.Message);
      if (response.Success === true) {
        this.toastr.success(response.Message);
        this.router.navigate([`app/devices/${this.ClientID}/${response.DeviceID}`]);
      }
    }, error => {
      this.toastr.error(this.translate.instant('langCopyingObjectError'));
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, object.DeviceID, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.deviceId, 'Device');
        } else {
          this.toastr.error(this.translate.instant('langChangingSubscriptionError'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  pwdAccessList(device) {
    const obj = {
      type: 'Device',
      itemID: device.DeviceID,
      clientID: device.ClientID
    };
    this.pwdAccessListModalComponent.show(obj);
  }

  pwdChangeList(device) {
    const obj = {
      type: 'Device',
      itemID: device.DeviceID,
      clientID: device.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('Device', this.device.DeviceID, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.relatedForms = response;
        }
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  sanitize(url: string) {
    return this.sanitizer.bypassSecurityTrustUrl(url);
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

  visitSite(network) {
    return ['/app/ipnetworks/' + network.ClientID + '/' + network.SubnetID];
  }

  getMemory(value) {
    return Helpers.formatMB(value)
  }

  updateDevice(device, isTxt) {
    var URL = this.config.apiURL + '/updates/?rID=WMI&fID=Update1&DeviceID=' + device.DeviceID + '&Method=Edit&ClientID=' + device.ClientID + "&SiteID=" + device.SiteID;
    if (isTxt)
      URL = URL + "&Txt=1";

    // window.location.href = URL;
    window.open(URL, '_blank');
  }

  clickPort(clientID, network) {
    return ['/app/devices/' + clientID + '/' + network.DeviceID];
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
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

  checkConfig(compare) {
    return Object.keys(compare).length > 0 ? true : false;
  }

  gotTo(type, id) {
    return [`/app/${type}/${this.ClientID}/${id}`];
  }

  gotToDefaultGW(device) {
    return [`/app/devices/${device.GWClientID}/${device.GWDeviceID}`];
  }

  goToForms(form) {
    return [`/app/forms/${this.ClientID}/${form.FormInstanceID}`];
  }

  getPurchasePrice(value) {
    if (Number.isInteger(value))
      return value;
    else
      return value.toFixed(2);

  }

  public getRMMData(event) {
    const index: number = event.index;
    if (!this.rmmList[index].value) {
      const itemId = (this.rmmList[index].tab as Tab).TabID;

      this.devicesService.getRMMData(itemId).subscribe(response => {
        this.rmmList[index].value = response;
      }, error => {
        this.toastr.error(this.translate.instant('langGettingIntegrationError'));
        throw error;
      });
    }

  }

  shareCredential(credential?) {
    this.shareCredentialModal.show(this.ClientID, this.deviceId, "Device", credential);
  }

  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    if (tab.TabName == 'Folders' && this.shouldLoadTab(tab.TabName)) {
      this.getFolders(tab);
    }
    else if (tab.TabName == 'Credentials' && this.shouldLoadTab(tab.TabName)) {
      this.getCredentials(tab);
    }
    else if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName)) {
      this.getInteractions(tab);
    }
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName)) {
      this.getRelationShips(tab);
    }
    else if (tab.TabName == 'Logs' && this.shouldLoadTab(tab.TabName)) {
      this.getLogs(tab);
    }
    else if (tab.TabName == 'Changes' && this.shouldLoadTab(tab.TabName)) {
      this.getChanges(tab);
    }
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.getNotes(tab);
    }
    else if (tab.TabName == 'WMI' && this.shouldLoadTab(tab.TabName)) {
      this.getWMI(tab);
    }
    else if (tab.TabName == 'Switch Ports' && this.shouldLoadTab(tab.TabName)) {
      this.getSwitchPorts(tab);
    }
    else if (tab.TabName == 'Services' && this.shouldLoadTab(tab.TabName)) {
      this.getServices(tab);
    }
    else if (tab.TabName == 'VCenter VMs' && this.shouldLoadTab(tab.TabName)) {
      this.getVCenterVMs(tab);
    }
    else if (tab.TabName == 'VM Info' && this.shouldLoadTab(tab.TabName)) {
      this.getVMInfo(tab);
    }
    else if (tab.TabName == 'Host VMs' && this.shouldLoadTab(tab.TabName)) {
      this.getVMHost(tab);
    }
    else if (tab.TabName == 'Forms' && this.shouldLoadTab(tab.TabName)) {
      this.getRelatedForms(tab);
    }
    else if (tab.TabName === 'Sheets') {
      this.isSheetTab = true;
    }
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
    else if (tab.TabName == 'LionGard Metrics') {
      this.getLionGardMetrics();
    }
  }

  getRequestAccess() {
    this.loading = true;
    this.sharedService.getRequestAccessInfo(
      this.ClientID, this.deviceId, 'Account').subscribe(response => {
        this.loading = false;
        this.canRequestPasswordAccess = false;
        this.passwordAccessDeniedResponse = response;
      }, error => {
        console.log('error: ', error);
        this.loading = false;
      });
  }

  showDiagram() {
    this.relationShipDiagram.show(this.deviceId, "Device", this.device.Title);
  }

  /**
   * Toggles/marks the object as in or out.
   * 
   * @param val is the value to be sent to the endpoint.
   */
  toggleInOut(val: MarkInOutModel) {
    this.confirmStatusModal.show(val, 'Device');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.device.inout = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.device.AlertActive = response.AlertActive;
    const option = this.device.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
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
    this.handleDropdownResponse(this.device.ObjectOptions);
  }

  getIcon(record) {
    if (record) {
      let icon = record.itemImage || record.img;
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

  onChangeConfiguration($event) {
    this.sidebarService.manualUpdate.next(true);
    this.refreshMenu.emit();
  }

  promptCredentialAccessReason() {

    var self = this;
    var promise = new Promise((resolve, reject) => {
      if (this.current_user.Prompt == "1") {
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
                self.sharedService.submitPasswordAccessReason(reason, self.deviceId, 'Device')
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

  showNotes(record) {
    this.modals.enqueue({
      title: this.translate.instant('langNotes'),
      html: "<div style='text-align:left'>" + record.Notes.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>") + "</div>",
      showCloseButton: true,
      showConfirmButton: false,
      width: 650
    }, DefaultPriorities.SHOW_NOTES, record.DeviceID, true).subscribe();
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

  public async generateOTP() {
    this._2FACode = "";
    //this.showOTP = false;
    this.stopOTPExpireTimer();
    this.loader.show();

    var itemType = "";
    var itemID = 0;

    if (this.device["2FA_Type"] == "Account") {
      itemType = "Account";
      itemID = this.device.AccountID;
    }
    else {
      itemType = "Device";
      itemID = this.deviceId
    }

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

    this.sharedService.getOTP(this.ClientID,itemType, itemID)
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
                this.duoAuthModal.show(itemID, itemType, null, response["2FAType"], true);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(itemID, itemType, null, response["2FAType"], true).then(
                  (responsePassword) => {
                    if (responsePassword) {
                      dohandleResponse(responsePassword);
                    }
                    else {
                      this.toastr.error(this.translate.instant('langGenerateOtpError'));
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

  copy2FACode() {
    this.loader.show();


    var itemType = "";
    var itemID = 0;

    if (this.device["2FA_Type"] == "Account") {
      itemType = "Account";
      itemID = this.device.AccountID;
    }
    else {
      itemType = "Device";
      itemID = this.deviceId
    }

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

    this.sharedService.getOTP(this.ClientID,itemType, itemID)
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
                this.TwoFAcallBackType = "copy2FACode";
                this.duoAuthModal.show(itemID, itemType, null, response["2FAType"], true);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(itemID, itemType, null, response["2FAType"], true).then(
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

  gotToSecondarySite(id) {
    return [`/app/sites/${this.device.ClientTwoID}/${id}`];
  }

  goToSecondaryCompany() {
    return [`/app/companies/${this.device.ClientTwoID}`];
  }

  async duoAuthCompleted(response) {
    if (this.TwoFAcallBackType == "displayPassword") {
      if (response) {
        this.device.UserPassword = response["Password"];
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
        this.devicesService.spellPassword(this.ClientID, response.PasswordEncrypted)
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
    else if (this.TwoFAcallBackType == "copy2FACode") {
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

  toogleClickEvent(template) {
    this.editModal(template);
  }

  showHideByHostName(device) {
    if (device.HostName) {
      if (!device.Domain && (device.HostName == device.Name))
        return false;
      else if (!device.Domain && (device.HostName != device.Name))
        return true;
      else if (device.Domain && (device.HostName == device.Name))
        return true;
      else if (device.Domain && (device.HostName != device.Name))
        return true;
    }
    else
      return false;
  }

  getAddressLink(location) {
    return 'https://maps.google.com/?q=' + location;
  }

  get2faRecoveryCodes() {
    this.loader.show();
    this.devicesService.getTwoFARecoveryCodes(this.device.DeviceID).subscribe(response => {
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
    }, error => {
    console.log('Error: ', error);
    this.loader.hide();
    });
  }


  public async getLionGardMetrics() {
    try {
      this.loader.show();
      this.isLionGardMetrics = true;
      const response = await this.devicesService.getLionGardMetrics(this.deviceId).toPromise();

      if (response) {
        if (response.Success) {
          if (response.Data && response.Data.length > 0) {
            this.lionGardMetrics = response.Data[0].Value;
            this.lionGardMetricsMessage = '';
            this.loader.hide();
          }
        }
        else {
          this.lionGardMetrics=response.Message;
          this.loader.hide();
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langLionGardMetricsError'));
      this.loader.hide();
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  getMetricValueType(value) {
    if (value) {
      if (typeof value === 'object') {
        if (Array.isArray(value)) {
          if (value.every(element => typeof element === 'string'))
            return "isArray";
          else
            return "isObject";
        } else {
          return "isObject";
        }
      } else {
        return 'value';
      }
    }
  }

  openObjectModel(metricValue) {
    this.lionGardMetricsModal.show(metricValue);
  }

  isHtml(value: string): boolean {
    const htmlPattern = /<[^>]*>/;
    return htmlPattern.test(value);
  }
}
