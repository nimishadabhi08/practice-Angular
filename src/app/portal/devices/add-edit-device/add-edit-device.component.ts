import {
  Component,
  HostBinding,
  OnInit,
  ViewChild,
  EventEmitter,
  Output,
  ViewEncapsulation,
  HostListener,
  ChangeDetectorRef,
  OnDestroy
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DevicesService } from './../devices.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { EditDeviceRelationshipModalComponent } from './edit-device-reationships/edit-device-relationship.component';
import { KEYS } from '../../../services/keys';
import { AppConfig } from './../../../app.config';
import { Utilities } from './../../../services/utilities';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { timer, Subscription } from 'rxjs';
import { AddEditConfigModal } from '../../configs/add-edit-config/add-edit-config.component';
import { EditNotesModalComponent } from './edit-notes/edit-notes.component';
import { finalize, take } from 'rxjs/operators';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../base-classes/portal-edit-base';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';
import { ErrorStatusComponent } from '../../../shared/error-status/error-status.component';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { Helpers } from '../../../core/helpers/customHelpers';
import { NetworkInterface } from '../../../shared/models/network-interface.model';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { TranslateService } from '@ngx-translate/core';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { Tab } from '../../../shared/models/tab.model';
import { DeviceManagementComponent } from '../management/management.component';
import Swal from 'sweetalert2';
import { AccountsService } from '../../accounts/accounts.service';
import base32Encode from 'base32-encode';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import { DuoAuthComponent } from '../../../shared/duo-auth/duo-auth.component';
import { ExpiringFrequency } from '../../admin-settings/site-settings/smtp-notifications/models/response/smtp-notifications.model';
import { FileUpload } from 'primeng/fileupload';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';
declare let moment: any;
declare let jQuery: any;

@Component({
  selector: 'add-edit-device',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-device.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddEditDeviceModal extends PortalEditBase implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'device-edit';
  @ViewChild('addEditDeviceModal', { static: true }) public addEditDeviceModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditDeviceRelationshipModalComponent;
  @ViewChild('addEditConfigModal', { static: true }) addEditConfigModal: AddEditConfigModal;
  @ViewChild('editNotesModal', { static: true }) editNotesModal: EditNotesModalComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @ViewChild('pop') pop;
  @Output() _refreshSelectedCompanyGlobally: EventEmitter<any> = new EventEmitter();
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  @ViewChild('deviceManagement') public deviceManagement: DeviceManagementComponent;

  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild('form') fileUpload: FileUpload;
  @Output() _emitterForPagination: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('contactEntitySearch') contactEntitySearch: EntitySearchBarComponent;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  @ViewChild('secondarySiteEntitySearch') secondarySiteEntitySearch: EntitySearchBarComponent;
  @ViewChild('ipNetworkNewEntitySearch') ipNetworkNewEntitySearch: EntitySearchBarComponent;
  @ViewChild('defaultGWEntitySearch') defaultGWEntitySearch: EntitySearchBarComponent;
  emptyRelationships: boolean;
  activeTabId: any;
  memoryType: any;
  memoryTypeList: any[] = [];
  type: string;
  AccountID: any;
  mappedAccountName: any = "";
  pinToTheTop: boolean = false;

  @HostListener('document:click', ['$event'])
  clickout(event) {
    if (event.target.name != 'searchCompnayInput') {
      this.isSearch = false;
    }
    if (event.target.name == 'searchCompany') {
      this.isSearch = !this.isSearch;
    }

    if (jQuery('.ui-dropdown-open').length) {
      jQuery('#tab-Network').removeClass('scroll-popupbody');
      jQuery('#table-tab-Network').removeClass('table-responsive');

      if (window.innerWidth < 1023) {
        jQuery('#table-tab-Network')[0].style.overflowX = 'auto';
        jQuery('#table-tab-Network')[0].style.overflowY = 'hidden';
        jQuery('#table-tab-Network')[0].style.minHeight = '310px';
        jQuery('#table-tab-Network')[0].style.maxHeight = '500px';
        jQuery('#table-tab-Network')[0].style.height = '500px';

      }
    } else {
      if (!$('#tab-Network').hasClass('scroll-popupbody')) {
        jQuery('#tab-Network').addClass('scroll-popupbody');
      }

      if (window.innerWidth < 1023 && jQuery('#table-tab-Network')[0].style.minHeight) {
        jQuery('#table-tab-Network')[0].style.minHeight = '';
      }

      if (!$('#table-tab-Network').hasClass('scroll-popupbody')) {
        jQuery('#table-tab-Network').addClass('table-responsive');
      }
    }

    this.searchResultofCompany = [];
    this.searchResult = [];
  }

  moment = moment;
  relationshipAdd: any;
  isRelationshipSearch: boolean = false;
  isVendorSearch: boolean = false;
  searchResultofCompany: any[] = [];
  networkInterfaceArray: any[] = [];
  device: any;
  deviceValue: any;
  clientId: any;
  loading: boolean = false;
  isNetworkInterfaceLoading: boolean = false;
  isApplyAll: boolean = false;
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
  isTab: boolean = false;
  clientIDChanged: boolean = false;
  page: string;
  credentialValue: any;
  newType: boolean = false;
  errorhtml: any = '';
  interactions: any[] = [];
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  company: any;
  current_user: any;
  modal: any;
  config: any;
  accessLevel: number = 0;
  userGroupGeneral: any[] = [];
  userGroupEdit: any[] = [];
  userGroupDelete: any[] = [];
  selectUserGeneral: any = undefined;
  selectGroupGeneral: any = undefined;
  selectUserEdit: any = undefined;
  selectGroupEdit: any = undefined;
  selectUserDelete: any = undefined;
  selectGroupDelete: any = undefined;
  editModal: boolean = false;

  deviceType: any[] = [];
  assignedContacts: any[] = [];
  deviceDomains: any[] = [];
  companySites: any[] = [];
  secondarySites: any[] = [];
  facilities: any[] = [];
  cabinets: any[] = [];
  installedByContacts: any[] = [];
  manufacturers: any[] = [];
  socketNumbers: any[] = [];
  deviceModels: any[] = [];
  gwTypes: any[] = [];
  gwIPList: any[] = [];
  prefferedAccessList: any[] = [];
  prefferedAccessIPList: any[] = [];
  users: any[] = [];
  groupsList: any[] = [];
  usersList: any[] = [];
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  uploadedFiles: any[] = [];
  note: string = '';
  credentialType: any[] = [];
  securityInfo: any;
  isUserGeneral: boolean = false;
  isUserEdit: boolean = false;
  isUserDelete: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  selectedRelation: any;
  isSearchCompany: boolean = false;
  searchResult: any[] = [];
  searchValue: any;
  isSearch: boolean = false;
  objectClientId: string = '';
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  objectList: any;
  accountLink: any;
  templateTabs: any;
  uploadFile: boolean = false;
  templates: any[] = [];
  isTemplateTab: boolean = false;
  templateTabId: number;
  isAddDeviceType: boolean = false;
  newDeviceType: string = '';
  isAddDomainType: boolean = false;
  newDomainType: string = '';
  isAddCompanyType: boolean = false;
  newCompanyType: string = '';
  isAddManufacturerType: boolean = false;
  newManufacturerType: string = '';
  isAddProtocolType: boolean = false;
  newProtocolType: string = '';
  isAddModelType: boolean = false;
  newModelType: string = '';
  isAddOSType: boolean = false;
  isAddVersionType: boolean = false;
  newOSType: string = '';
  newVersionType: string = '';
  configObjectTypes: any[] = [];
  isOSSearch: boolean = false;
  isSearchOS: boolean = false;
  searchOSValue: string = '';
  searchResultOS: any[] = [];
  searchResultVersions: any[] = [];
  form: any;
  detailedNotes: any;
  isAddConfiguration: boolean = false;
  isUpload: boolean = false;
  switchPorts: any;
  networkInterfaces: any = [];
  private readonly baseURL = this._config.config.rootURL;
  isAddNotes: boolean = false;
  deviceConfigNotes: string = '';
  revisionId: any;
  isDeviceConfigUpdate: boolean = false;
  ipNetwork: any[] = [];
  ipNetworkAll: any[] = [];
  switchPort: any[] = [];
  showId: any[] = [];
  services: any[] = [];
  defaultGWType: any[] = [];
  defaultGWTypeId: any;
  GW: any[] = [];
  GWId: any;
  showDefaultGW: boolean = true;
  portRange: any;
  portDescription: any;
  fpcNumber: any;
  slot: any;
  startingPort: any;
  endingPort: any;
  ipAddress: any;
  IPID: any;
  ipDescriptionNetworkInterface: any;
  ipDescriptionTrunkPorts: any;
  MACAddress: any;
  SubnetIDNetworkInterface: any;
  SubnetIDTrunkPorts: any;
  switchPortDevices: any[] = [];
  showAssignPort: any[] = [];
  selectedServices: any[] = [];
  notes: string = '';
  notesDescription: string = '';
  switchPortCompany: string = '';
  vendor: string = '';
  switchPortCompanyId: any;
  memoryError: boolean = false;
  pruchaseError: boolean = false;
  startingPortError: boolean = false;
  endingPortError: boolean = false;
  endingPortMaxLimit: boolean = false;
  portRangeError: boolean = false;
  startingPortNullError: boolean = false;
  endingPortNullError: boolean = false;
  fpcNumberError: boolean = false;
  fpcNumberLimmitError: boolean = false;
  nameLengthError: boolean = false;
  hostnameLengthError: boolean = false;
  descriptionLengthError: boolean = false;
  newDeviceTypeLengthError: boolean = false;
  newDomainTypeLengthError: boolean = false;
  locationLengthError: boolean = false;
  newManufacturerLengthError: boolean = false;
  newModelLengthError: boolean = false;
  tagLengthError: boolean = false;
  serialLengthError: boolean = false;
  osLengthError: boolean = false;
  versionLengthError: boolean = false;
  servicePackLengthError: boolean = false;
  buildLengthError: boolean = false;
  productLengthError: boolean = false;
  loginLengthError: boolean = false;
  IMEILengthError: boolean = false;
  CPULengthError: boolean = false;
  memoryLengthError: boolean = false;
  memoryLimitError: boolean = false;
  hardDiskLengthError: boolean = false;
  raidLengthError: boolean = false;
  SCSILengthError: boolean = false;
  vendorLengthError: boolean = false;
  purchaseLengthError: boolean = false;
  invoiceLengthError: boolean = false;
  notesDescriptionLengthError: boolean = false;
  newProtocolLengthError: boolean = false;
  TCPLengthError: boolean = false;
  altLinkLengthError: boolean = false;
  altLinkDescriptionLengthError: boolean = false;
  relationshipNoteLengthError: boolean = false;
  defaultGWTextLengthError: boolean = false;
  portRangeLengthError: boolean = false;
  portDescriptionLengthError: boolean = false;
  slotLengthError: boolean = false;
  interactionNoteLengthError: boolean = false;
  newCredentialTypeLengthError: boolean = false;
  ipAddressLengthError: boolean = false;
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;

  isEditUsernamePassword: boolean = false;
  newUserName: string = '';
  newPassword: string = '';
  credentialNotes: string = '';
  checkPawned: boolean = false;
  showpassword: boolean = false;
  submitStatus: boolean = false;
  clearUsername: boolean = false;
  clearMessage: boolean = false;
  overwriteExistingFiles: boolean = true;
  saving: boolean = false;
  useExistingVendor: boolean = false;

  addConfigurationGroup: UntypedFormGroup;

  isCompanySearchAll: boolean = true;
  ipFormHasChanged: boolean = false;
  @ViewChild('errorMessage', { static: true }) errorMessage: ErrorStatusComponent;


  get configurationType(): AbstractControl { return this.addConfigurationGroup.get('type'); }
  get configurationName(): AbstractControl { return this.addConfigurationGroup.get('name'); }
  get configurationDescription(): AbstractControl { return this.addConfigurationGroup.get('description'); }

  // Draft related variables
  draftTimeString: string = '';
  draftTime: number;
  draftExists: boolean;
  discardDraftText: string;
  showAllOpts: boolean = false;

  accessDeniedResponse: any = null;
  public companySearchResult: any[] = [];
  public selectedRelationshipCompany: string;
  public selectedRelationshipCompanyName: string;
  deviceModel: string = "0";
  uploadFileList: any[];
  isChangeAccount: boolean = false;
  isEdit: boolean = false;
  @Output() onChangeConfiguration = new EventEmitter<string>();

  showHideIPNetwork: boolean = true;

  uploadQRCodeResponse: string = "";
  is_2fa_qr_code_available: boolean = false;
  qrCodeStep: 'prompt' | 'image' | 'secret';
  otpCode = '';
  secretEncodeType: string = "base32";

  uploadedQRCodeFiles: any[] = [];
  formData: FormData;
  otpCodeLengthError: boolean = false;


  SecondaryClientName: any;

  isEditNote: boolean = false;

  isOpenGeneratePassword: boolean = false;
  IPLists = [];
  IPListDeviceName = [];

  ipNetworkNew = [];
  draftTimeSec: string = '';
  twoFARecoveryCodes: any;
  isTwoFARecoveryCodes: boolean = false;
  ConfigurationValue: any;
  configObject: any;
  indexOfConfig: any;
  spaceNotAllow: boolean = false;
  isNetworkInterface: boolean = false;

  assignedContactsResult = [];
  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected devicesService: DevicesService,
    private _config: AppConfig,
    private sharedService: SharedService,
    private sidebarService: SidebarService,
    private toastr: ToastrService,
    protected utilities: Utilities,
    private cdref: ChangeDetectorRef,
    private _fb: UntypedFormBuilder,
    private _dateFormatService: DateFormatService,
    private translate: TranslateService,
    private modals: ModalsService,
    private loader: LoaderService,
    protected accountsService: AccountsService,
    private helpers: Helpers
  ) {

    super(modals);
    this.addConfigurationGroup = this._fb.group({
      type: [''],
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', Validators.maxLength(350)]
    });

    this.company = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.current_user)
      this.modal = {
        length: this.current_user.PGLength,
        lowerCase: this.current_user.PGLC == 'on' ? true : false,
        upperCase: this.current_user.PGUC == 'on' ? true : false,
        Numeric: this.current_user.PGN == 'on' ? true : false,
        spclChar: this.current_user.PGSC == 'on' ? true : false
      };

    this.device = {
      Name: '',
      ClientID: 0,
      ExpireDate: undefined,
      Description: '',
      Representative: '',
      WebSite: '',
      TechTel: '',
      SalesTel: '',
      Fax: 0,
    };

    this.networkInterfaces = {
      DefaultGW: ''
    };

    this.deviceValue = {
      company: ''
    };

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };

    this.config = _config.getConfig();
  }

  select2Changed = (event) => { };

  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  getselectAllObjectsList(): SelectOptionData[] {
    return data.selectAllObjects;
  }

  selectObjectsChanged(event) {
    this.objectClientId = this.objectClientId == '' ? this.clientId : this.objectClientId;
    this.loader.show();
    this.accountLink = event.value;
    if (event.value == '') {
      this.emptyRelationships = true;
      this.objectList = [];
      this.loader.hide();
      return;
    }

    this.emptyRelationships = false;

    if (event.value == 'Site' || event.value == 'Facility') {
      this.typeSite = true;
    } else {
      this.typeSite = false;
    }

    if (event.value == 'Company')
      this.typeCompany = true;
    else
      this.typeCompany = false;
    if (event.value == 'Document')
      this.typeDocument = true;
    else
      this.typeDocument = false;

    const method = 'Edit';
    this.sharedService.ObjectList('Device', event.value, method, this.deviceValue.deviceID, this.objectClientId)
      .subscribe(response => {
        if (response) {
          this.objectList = response;
        }
        this.loader.hide();
      }, error => {
        console.log('error', error);
        this.loader.hide();
      });
  }

  ngOnInit(): void {
    this.handleDraftInterval();
    this.addEditDeviceModal.onHidden.subscribe(() => {
      if (this.contactEntitySearch) {
        this.contactEntitySearch.resetSearch();
      }
      if (this.siteEntitySearch) {
        this.siteEntitySearch.resetSearch();
      }
      if (this.ipNetworkNewEntitySearch) {
        this.ipNetworkNewEntitySearch.resetSearch();
      }
      if (this.defaultGWEntitySearch) {
        this.defaultGWEntitySearch.resetSearch();
      }
      if (this.secondarySiteEntitySearch) {
        this.secondarySiteEntitySearch.resetSearch();
      }
    });
  }

  ngOnDestroy() {
    localStorage.removeItem('errorMessage');
    this.disconnectObserver();
  }

  show(device: any, paginationObject?): void {
    this.reset();
    this.loader.show();
    this.deviceValue = device;
    this.clientId = device.clientID;
    this.page = device.page;
    this.isEditUsernamePassword = false;
    this.switchPortCompany = GlobalConstants.companyName ? GlobalConstants.companyName : '';
    this.switchPortCompanyId = GlobalConstants.clientId ? GlobalConstants.clientId : '';
    this.getDateTimeFormat();
    this.template = device.template;
    this.paginationObject = paginationObject;
    if (this.template) {
      this.templateTab(this.template.TabID);
    }
    this.getDevice(device.deviceID, device.clientID);
    if (localStorage.getItem('DisplayAllTabs') != '' || localStorage.getItem('DisplayAllTabs') != null)
      this.isTab = localStorage.getItem('DisplayAllTabs') == 'true' ? true : false;
    this.accessLevel = this.current_user.AccessLevel;
    this.userGroupGeneral = [
      { label: 'Select User or Group', value: undefined },
      { label: 'Add User', value: -1 },
      { label: 'Add Group', value: -2 }
    ];
    this.userGroupEdit = [
      { label: 'Select User or Group', value: undefined },
      { label: 'Add User', value: -1 },
      { label: 'Add Group', value: -2 }
    ];
    this.userGroupDelete = [
      { label: 'Select User or Group', value: undefined },
      { label: 'Add User', value: -1 },
      { label: 'Add Group', value: -2 }
    ];
    this.editModal = true;
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        if (response && response?.DatePickerFormat) {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        }
      });
  }

  getDevice(deviceID, clientID,configEdit=false) {
    this.deviceModel = "0";
    this.devicesService.getDevice(deviceID, clientID, 'Edit')
      .subscribe(response => {
        if (response) {
          if (response['Login'] === 'Failed') {
            this.router.navigate(['/login']);
          }
          else if (response.AccessDenied) {
            //this.toastr.error(response.Message, "", {
            //  enableHtml: true
            //});
            this.accessDeniedResponse = response;
            this.accessDeniedModal.show();
            this.loader.hide();
          }
          else if (response.Error) {
            this.loader.hide();
            this.toastr.error(response.Error, "", {
              enableHtml: true,
              timeOut: 3000
            });
          }
          else {
            if (configEdit) {
              this.addEditConfigModal.editModal = false;
              this.device.Configurations = response.Configurations;
              return;
            }
            this.loadDate = true;
            this.device = response;
            this.objectType = "Device";
            this.setCustomExpireNotification(response,'Device');

            this.IPListDeviceName = [];
            if (response.Name == response.HostName) {
              this.IPListDeviceName.push({ label: response.Name, value: response.Name });
            }
            if (response.Name != response.HostName) {
              this.IPListDeviceName.push({ label: response.Name, value: response.Name });
              this.IPListDeviceName.push({ label: response.HostName, value: response.HostName });
            }

            this.oldType = response.DeviceTypeID;
            this.oldClientId = response.ClientID;


            if (response.hasOwnProperty("Warning") && response.Warning) {
              this.toastr.warning(response.Warning, '', {
                timeOut: 4000,
                enableHtml: true
              });
            }

            if (this.device.SiteTwoID) {
              this.selectcompany({ name: this.device.ClientTwoName, clientId: this.device.ClientTwoID }, 1, true);
            }
            this.memoryTypeList = [];
            this.memoryTypeList.push({ label: 'MiB', value: 'MB' });
            this.memoryTypeList.push({ label: 'GiB', value: 'GB' });
            this.memoryTypeList.push({ label: 'TiB', value: 'TB' });
            if (this.device.Memory == 0 || this.device.Memory == null || this.device.Memory == 'null') {
              this.memoryType = 'GB';
            } else {
              this.memoryType = Helpers.formatMB(this.device.Memory, 2, false, true,true);
            }
            this.device.Memory = Helpers.formatMB(this.device.Memory, 2, true, false);

            if (this.device.AccountID) {
              this.AccountID = this.device.AccountID;
              this.getMappedAccount();
            }

            if (this.device.HostName == null)
              this.device.HostName = "";
            if (this.device.os)
              this.getOSVersionList();

            if (this.device.FacilityID)
              this.getCabinetByFacilityList();

            this.selectedRelationshipCompany = this.device.ClientName ? this.device.ClientName : '';
            this.selectedRelationshipCompanyName = this.device.ClientName ? this.device.ClientName : '';

            var noteTab = this.device.Tabs.find((tab) => tab.TabName == 'Notes - Editor');
            if (noteTab) 
              this.getNotes(noteTab,true)

            if (this.device.NotesDraft) {
              this.draftExists = true;
              this.notes = this.device.NotesDraft.DraftNotes;
              this.notesDescription = this.device.NotesDraft.Description;
              this.discardDraftText = this.sharedService.getDiscardDraftText(this.device.NotesDraft.DraftUserName, this.device.NotesDraft.DraftDateTime);
            } else {
              this.draftExists = false;
              this.notes = this.device.Notes;
            }

            this.device.FollowUpDate = this.device.FollowUpDate ? new Date(this.device.FollowUpDate) : undefined;

            this.device.InstallDate = this.device.InstallDate ? new Date(this.device.InstallDate) : undefined;

            this.device.WarrantyExpires = this.device.WarrantyExpires ? new Date(this.device.WarrantyExpires) : undefined;

            this.device.RetireDate = this.device.RetireDate ? new Date(this.device.RetireDate) : undefined;

            this.device.LeaseEndDate = this.device.LeaseEndDate ? new Date(this.device.LeaseEndDate) : undefined;

            this.device.PurchaseDate = this.device.PurchaseDate ? new Date(this.device.PurchaseDate) : undefined;

            this.isTwoFARecoveryCodes = this.device.is_2fa_qr_recovery_codes_available?true:false;

            if (this.router.url.search('add-device') !== -1)
              this.device.WarrantyExpires = this.device.RetireDate = this.device.InstallDate = null;

            this.deviceType = [];
            this.assignedContacts = [];
            this.deviceDomains = [];
            this.companySites = [];
            this.secondarySites = [];
            this.facilities = [];
            this.cabinets = [];
            this.installedByContacts = [];
            this.manufacturers = [];
            this.socketNumbers = [];
            this.deviceModels = [];
            this.gwTypes = [];
            this.gwIPList = [];
            this.prefferedAccessList = [];
            this.prefferedAccessIPList = [];
            this.users = [];
            this.searchResultOS = [];
            this.searchResultVersions = [];

            if (this.device.NumberCPU == null)
              this.device.NumberCPU = "";

            if (this.device.Description == null)
              this.device.Description = "";

            this.socketNumbers.push({ label: "", value: "" });
            for (var i = 1; i <= 512; i++) {
              this.socketNumbers.push({ label: i, value: i });
            }

            this.companySites.push({ label: this.translate.instant('langSelectSite'), value: 0 });

            if (!this.device.ClientTwoID)
              this.secondarySites.push({
                label: this.translate.instant('langToSelectSecondaryCmpyFirstToGetSecondarySite'),
                value: 0,
              });

            this.device.Dropdowns.filter(y => {
              if (y.DeviceTypes)
                y.DeviceTypes.filter(x => {
                  this.deviceType.push({ label: x.DeviceTypeCingular, value: +x.DeviceTypeID });
                });
              if (y.AssignedContacts)
                y.AssignedContacts.filter(x => {
                  this.assignedContacts.push({ label: x.FullName, value: +x.ContactID });
                });
              if (y.DeviceDomains)
                y.DeviceDomains.filter(x => {
                  if (x.DomainName.toLowerCase().search('select') !== -1)
                    x.DomainID = null;
                  this.deviceDomains.push({ label: x.DomainName, value: x.DomainID });
                });

              if (y.CompanySites)
                y.CompanySites.filter(x => {
                  this.companySites.push({ label: x.Name, value: +x.SiteID });
                });


              if (y.SecondarySites && this.device.ClientTwoID)
                y.SecondarySites.filter(x => {
                  this.secondarySites.push({ label: x.Name, value: +x.SiteID });
                });

              if (y.SiteFacilities)
                y.SiteFacilities.filter(x => {
                  this.facilities.push({ label: x.Name, value: +x.FacilityID });
                });
              if (y.Cabinets)
                y.Cabinets.filter(x => {
                  this.cabinets.push({ label: x.Name, value: +x.SiteID });
                });
              if (y.InstalledByContacts)
                y.InstalledByContacts.filter(x => {
                  this.installedByContacts.push({ label: x.FullName, value: +x.ContactID });
                });
              if (y.Manufacturers)
                y.Manufacturers.filter(x => {
                  this.manufacturers.push({ label: x.MakeName, value: x.MakeID });
                });
              // if (y.DeviceModels)
              //   y.DeviceModels.filter(x => {
              //     this.deviceModels.push({ label: x.Model, value: x.ModelID });
              //   });


              if (y.GWTypes)
                y.GWTypes.filter(x => {
                  this.gwTypes.push({ label: x.GWTypeName, value: x.GWTypeID });
                });
              if (y.GWIPList) {
                //const gwipList = JSON.parse(y.GWIPList);
                const gwipList = y.GWIPList;
                gwipList.filter(x => {
                  this.gwIPList.push({ label: x.HostName, value: +x.IpID });
                });
              }
              if (y.PrefferedAccessList)
                y.PrefferedAccessList.filter(x => {
                  this.prefferedAccessList.push({ label: x.access, value: x.accessID });
                });
              if (y.PrefferedAccessIPList)
                y.PrefferedAccessIPList.filter(x => {
                  this.prefferedAccessIPList.push({ label: x.ip, value: +x.IpID });
                });

              if (y.Users)
                y.Users.filter(x => {
                  this.users.push({ label: x.User, value: +x.UserID });
                });
              if (y.ConfigObjectTypes) {
                if (y.ConfigObjectTypes.length > 0) {
                  this.addConfigurationGroup.patchValue({
                    type: y.ConfigObjectTypes[0].ConfigObjectTypeID
                  });
                }

                y.ConfigObjectTypes.filter(x => {
                  this.configObjectTypes.push({ label: x.citName, value: +x.ConfigObjectTypeID });
                });
              }
              if (y.OSs)
                y.OSs.filter(x => {
                  this.searchResultOS.push({ label: x.OS, value: x.OSID });
                });

              if (this.device.os)
                this.device.os = this.device.os.toString();

              if (y.Versions)
                y.Versions.filter(x => {
                  this.searchResultVersions.push({ label: x.Version, value: x.VersionID });
                });

              if (this.device.Version)
                this.device.Version = this.device.Version.toString();
            });


            if (this.device.GWClientID) {
              this.switchPortCompany = this.device.GWClientName;
              this.switchPortCompanyId = this.device.GWClientID;
            }

            if (this.switchPortCompany) {
              this.getGW(this.switchPortCompanyId);
            }
           
            this.ShowLessTabs(this.device.Tabs, 'Device', this.isNoteThere, this.detailedNotes);

            this.device.Tabs.filter(x => {
              this.utilities.setUpActiveTab(x);

              if (x.TabName == "Services")
                this.getServices(x);

            });
            this.templateTabs = this.device.Tabs.filter(x => x.TabType == 'Templates');
            this.device.Tabs = this.device.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');
           
            this.preloadTabs(this.device.Tabs);

            if (this.device.PurchasePrice)
              this.device.PurchasePrice = this.getPurchasePrice(this.device.PurchasePrice);


            this.objectClientId = this.device.ClientID;

            if (!this.device.UsernameExists && !this.device.PasswordExists) {
              this.isOpenGeneratePassword = true;
              this.isEditUsernamePassword = true;
            }
            else {
              this.isOpenGeneratePassword = false;
              //this.getUserNamePassword();
              this.isEditUsernamePassword = false;
            }

            this.is_2fa_qr_code_available = this.device.is_2fa_qr_code_available;

            this.addEditDeviceModal.show();

            if (this.template) {
              this.templateTabActive();
            }
            //this.sharedService.toogleZoom(false);
            var self = this;
            if (self.device.Make)
              self.getModel({ value: self.device.Make }, function () {
                self.deviceModel = self.device.Model.toString();
                self.cdref.detectChanges();
              })

            this.credentialNotes = this.device.CredentialNotes;
            this.CheckPasswordAccess(response, this.current_user);

            if (this.device.SiteID == null || this.device.SiteID == "")
              this.device.SiteID = 0;

            this.device.ImageNameRecover = this.device.ImageName ? this.device.ImageName : '';
            if (this.device.FileDeleted == true) {
              this.device.ImageName = '';
            }

            
          }

          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  checkLength(item) {
    switch (item) {
      case 'name':
        if (this.device.Name.length == 255) {
          this.nameLengthError = true;
        } else {
          this.nameLengthError = false;
        }
        break;
      case 'hostname':
        if (this.device.HostName.length == 255) {
          this.hostnameLengthError = true;
        } else {
          this.hostnameLengthError = false;
        }
        break;
      case 'description':
        if (this.device.Description.length == 250) {
          this.descriptionLengthError = true;
        } else {
          this.descriptionLengthError = false;
        }
        break;
      case 'newDevice':
        if (this.newDeviceType.length == 100) {
          this.newDeviceTypeLengthError = true;
        } else {
          this.newDeviceTypeLengthError = false;
        }
        break;
      case 'newDomain':
        if (this.newDomainType.length == 250) {
          this.newDomainTypeLengthError = true;
        } else {
          this.newDomainTypeLengthError = false;
        }
        break;
      case 'location':
        if (this.device.Location.length == 100) {
          this.locationLengthError = true;
        } else {
          this.locationLengthError = false;
        }
        break;
      case 'newManufacturer':
        if (this.newManufacturerType.length == 50) {
          this.newManufacturerLengthError = true;
        } else {
          this.newManufacturerLengthError = false;
        }
        break;
      case 'newModel':
        if (this.newModelType.length == 50) {
          this.newModelLengthError = true;
        } else {
          this.newModelLengthError = false;
        }
        break;
      case 'tag':
        if (this.device.Tag.length == 100) {
          this.tagLengthError = true;
        } else {
          this.tagLengthError = false;
        }
        break;
      case 'serial':
        if (this.device.Serial.length == 100) {
          this.serialLengthError = true;
        } else {
          this.serialLengthError = false;
        }
        break;
      case 'OS':
        if (this.newOSType.length == 50) {
          this.osLengthError = true;
        } else {
          this.osLengthError = false;
        }
        break;
      case 'servicePack':
        if (this.device.ServicePack.length == 50) {
          this.servicePackLengthError = true;
        } else {
          this.servicePackLengthError = false;
        }
        break;
      case 'version':
        if (this.device.Version.length == 50) {
          this.versionLengthError = true;
        } else {
          this.versionLengthError = false;
        }
        break;
      case 'build':
        if (this.device.BuildNumber.length == 50) {
          this.buildLengthError = true;
        } else {
          this.buildLengthError = false;
        }
        break;
      case 'productKey':
        if (this.device.ProductKey.length == 250) {
          this.productLengthError = true;
        } else {
          this.productLengthError = false;
        }
        break;
      case 'lastLogin':
        if (this.device.lastLoggedInUser.length == 50) {
          this.loginLengthError = true;
        } else {
          this.loginLengthError = false;
        }
        break;
      case 'IMEI':
        if (this.device.IMEI.length == 50) {
          this.IMEILengthError = true;
        } else {
          this.IMEILengthError = false;
        }
        break;
      case 'CPU':
        if (this.device.CPU.length == 100) {
          this.CPULengthError = true;
        } else {
          this.CPULengthError = false;
        }
        break;
      case 'memory':
        if (this.device.Memory.length == 10) {
          this.memoryLengthError = true;
        } else {
          this.memoryLengthError = false;
        }
        if (this.device.Memory < 2147483647) {
          this.memoryLimitError = false;
        } else {
          this.memoryLimitError = true;
        }
        break;
      case 'hardDisk':
        if (this.device.HardDiskInfo.length == 1024) {
          this.hardDiskLengthError = true;
        } else {
          this.hardDiskLengthError = false;
        }
        break;
      case 'raid':
        if (this.device.RaidController.length == 50) {
          this.raidLengthError = true;
        } else {
          this.raidLengthError = false;
        }
        break;
      case 'SCSI':
        if (this.device.SCSIController.length == 50) {
          this.SCSILengthError = true;
        } else {
          this.SCSILengthError = false;
        }
        break;
      case 'vendor':
        if (this.device.Vendor.length == 100) {
          this.vendorLengthError = true;
        } else {
          this.vendorLengthError = false;
        }
        break;
      case 'purchase':
        if (this.device.PurchaseOrderNumber.length == 50) {
          this.purchaseLengthError = true;
        } else {
          this.purchaseLengthError = false;
        }
        break;
      case 'invoice':
        if (this.device.InvoiceNumber.length == 50) {
          this.invoiceLengthError = true;
        } else {
          this.invoiceLengthError = false;
        }
        break;
      case 'notes':
        if (this.notesDescription.length == 250) {
          this.notesDescriptionLengthError = true;
        } else {
          this.notesDescriptionLengthError = false;
        }
        break;
      case 'newProtocol':
        if (this.newProtocolType.length == 50) {
          this.newProtocolLengthError = true;
        } else {
          this.newProtocolLengthError = false;
        }
        break;
      case 'TCP':
        if (this.device.Port.length == 50) {
          this.TCPLengthError = true;
        } else {
          this.TCPLengthError = false;
        }
        break;
      case 'altLink':
        if (this.device.altLink.length == 800) {
          this.altLinkLengthError = true;
        } else {
          this.altLinkLengthError = false;
        }
        break;
      case 'altLinkDescription':
        if (this.device.altLinkDescription.length == 100) {
          this.altLinkDescriptionLengthError = true;
        } else {
          this.altLinkDescriptionLengthError = false;
        }
        break;
      case 'relationNotes':
        if (this.relationshipAdd.relationshipNote.length == 255) {
          this.relationshipNoteLengthError = true;
        } else {
          this.relationshipNoteLengthError = false;
        }
        break;
      case 'defaultGWText':
        if (this.networkInterfaces.DefaultGW.length == 100) {
          this.defaultGWTextLengthError = true;
        } else {
          this.defaultGWTextLengthError = false;
        }
        break;
      case 'portRangeName':
        if (this.portRange.length == 250) {
          this.portRangeLengthError = true;
        } else {
          this.portRangeLengthError = false;
        }
        break;
      case 'portDescription':
        if (this.portDescription.length == 250) {
          this.portDescriptionLengthError = true;
        } else {
          this.portDescriptionLengthError = false;
        }
        break;
      case 'slots':
        if (this.slot.length == 10) {
          this.slotLengthError = true;
        } else {
          this.slotLengthError = false;
        }
        break;
      case 'interactionNotes':
        if (this.note.length == 200) {
          this.interactionNoteLengthError = true;
        } else {
          this.interactionNoteLengthError = false;
        }
        break;
      case 'ipAddress':
        if (this.ipAddress.length == 100) {
          this.ipAddressLengthError = true;
        } else {
          this.ipAddressLengthError = false;
        }
        break;
    }
  }

  options() {
    var options = this.utilities.options(this.config, this.device.DeviceID, 'Device');
    return options;
}

  notebit(event) {
    this.device.NoteBit = !this.device.NoteBit;
  }

  pinToTheTopEvent(event) {
    this.pinToTheTop = !this.pinToTheTop;
  }

  addFile(event, form) {
    this.loader.show();
    const fileList = event.files;
    this.form = form;
    for (let i = 0; i < fileList.length; i++) {
      let status = true;
      this.uploadedFiles.filter(x => {
        if (x.toUpperCase() == fileList[i].name.toUpperCase())
          status = false;
      });
      if (status) {
        let url = `${'&ClientID='}${this.deviceValue.clientID}`;
        url += '&Type=Device';
        url += `&ID=${this.deviceValue.deviceID}`;
        const formData: FormData = new FormData();
        formData.append('file', fileList[i], fileList[i].name);
        this.sharedService.addFile(url, formData).subscribe(response => {
          if (response) {
            this.uploadedFiles.push(response.FileName);
            this.toastr.success(this.translate.instant('langFilUploadSuccess'));
          } else
            this.toastr.error(this.translate.instant('langFileUploadFailed'));
          this.loader.hide();
        }, error => {
          this.toastr.error(this.translate.instant('langFileUploadFailed'));
          this.loader.hide();
        });
      }
    }
  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }


  close(val?) {
    this.isSheetTab = false;
    this.isDrawTab = false;
    switch (val) {
      case undefined:
        switch (this.clientIDChanged) {
          case true:
            switch (this.page) {
              case "list":
                this.navigateToType();
                break;
              case "add":
                this.closeModal();
                break;
              case "detail":
                this.navigateToDetail();
                break;
            }
            break;
          case false:
            switch (this.page) {
              case "list":
              case "detail":
              case "add":
                this.closeModal();
                break;
            }
            break;
        }
        break;
      case true:
        switch (this.clientIDChanged) {
          case true:
            switch (this.page) {
              case "list":
                this.navigateToDetail();
                break;
              case "add":
                this.navigateToDetail();
                break;
              case "detail":
                this.navigateToDetail();
                break;
            }
            break;
          case false:
            switch (this.page) {
              case "list":
                this.closeModal();
                break;
              case "add":
                this.navigateToDetail();
                break;
              case "detail":
                this.closeModal();
                break;
            }
            break;
        }
        break;
    }
  }
  navigateToType() {
    this.closeModal();
    if (GlobalConstants.clientId) {
      this.router.navigate(['app/devices/' + this.device.DeviceTypeID], { queryParams: { ClientID: this.device.ClientID } });
    } else {
      this.router.navigate(['app/devices/' + this.device.DeviceTypeID], { queryParams: { ClientID: 0 } });
    }
  }
  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/devices/' + this.device.ClientID + '/' + this.deviceValue.deviceID]);
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.deviceValue.deviceID);
    this.editModal = false;
    this._emitterForPagination.emit(this.paginationObject);
    this.addEditDeviceModal.hide();
  }
  reloadCurrentRoute() {
    let currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentUrl]);
    });
  }
  saveTab() {
    this.isTab = !this.isTab;
    localStorage.setItem('DisplayAllTabs', this.isTab.toString());
  }

  closeConfirmation() {
    if (this.confirmationType === 'SecurityApplyAll') {
      this.isApplyAll = false;
    }

    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';

    if (this.indexOfConfig && this.ConfigurationValue && this.ConfigurationValue.Configurations) {
      this.ConfigurationValue.Configurations[this.indexOfConfig].Checked = false;
      $('#' + this.configObject.ConfigObjectID).prop('checked', false);
      this.indexOfConfig = '';
    }
    this.configObject = '';
    this.loader.hide()
  }

  copyFileUrl(UploadPermalink) {
    const permalink = UploadPermalink;
    let url = this._config.config.rootURL;
    url += '/v4/uploadlink?permalink=' + permalink;
    this.copyToClipboard(url);
  }

  copyToClipboard(value: string) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langLinkedCopied'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileLinkCopied'));
  }

  expandCreds(i) {
    const creds = document.getElementById(`creds_${i}`);
    creds.style.display = (creds.style.display == 'block' || creds.style.display == '') ? 'none' : 'block';
  }

  getCredentials(tab: any) {
    this.loader.show();
    this.sharedService.getCredentials(this.deviceValue.deviceID, 'Device', this.deviceValue.clientID)
      .subscribe(response => {
        if (response) {
          this.credentialValue = response;
          this.credentialType = [];
          if (this.credentialValue['LocalCredentials'].length > 10) {
            this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
              return [item.Type];
            });
          }
          if (response.Dropdowns.length > 0) {
            this.credentialType = [];
            response.Dropdowns[0].Types.filter(x => {
              this.credentialType.push({ label: x.Type, value: x.TypeID });
            });
          }

          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getInteractionsForDevices(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.deviceValue.deviceID, 'Device', this.deviceValue.clientID)
      .subscribe(response => {
        if (response) {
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

  deleteInteraction(interaction) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete interaction ?';
    this.confirmationMessageHeader = 'Delete Interaction';
    this.confirmationId = interaction.whID;
    this.confirmationType = 'Interaction';
  }

  followUpDateChange(date) {
    this.device.FollowUpDate = date;
  }

  confirmDeleteInteraction(val: number) {
    if (val) {
      this.sharedService.deleteInteraction(val).subscribe(response => {
        if (response) {
          if (response.Delete == 'Success') {
            this.toastr.success(this.translate.instant('langDeleteInteractionSucccess'));
            this.interactions = this.interactions.filter(x => x.whID != val);
          } else if (response.Delete == 'Failed') {
            this.toastr.error(this.translate.instant('langDeleteInteractionFailed'));
          }
        }
        this.closeConfirmation();
      }, error => {
        console.log('error', error);
        this.toastr.error(error);
      });
    } else {
      this.closeConfirmation();
    }
  }

  addConfigurations() {
    this.isAddConfiguration = true;
  }

  closeConfigurations() {
    this.isAddConfiguration = !this.isAddConfiguration;
  }

  addNewConfig() {
    if (!this.addConfigurationGroup.valid) {
      this.addConfigurationGroup.markAllAsTouched();
      this.addConfigurationGroup.updateValueAndValidity();
      return;
    }

    const obj = {
      ConfigObjectTypeID: this.addConfigurationGroup.value.type,
      Name: this.addConfigurationGroup.value.name,
      Description: this.addConfigurationGroup.value.description
    };

    this.loader.show();
    this.devicesService.addConfiguration(this.deviceValue.deviceID, this.clientId, obj).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response) {
        this.device.Configurations = response;
        this.configurationName.reset();
        this.configurationDescription.reset();
        this.toastr.success(this.translate.instant('langAddingConfigSuccess'));
        this.getAssignedConfiguration({TabName:'Configurations'});
        this.onChangeConfiguration.emit("");
      }
    }, error => {
      this.toastr.error(this.translate.instant('langAddingConfigError'));
      throw error;
    });
  }

  //updateConfig(field, config) {
  //  this.loader.show();
  //  let value = '';
  //  if (field == 'Name')
  //    value = `&Field=ciName&Value=${config.Name}`;
  //  else if (field == 'Description')
  //    value = `&Field=ciDescription&Value=${config.Description}`;
  //  else
  //    value = `&Field=ConfigObjectTypeID&Value=${config.ConfigObjectTypeID}`;
  //  this.devicesService.updateConfig(this.deviceValue.deviceID, this.clientId, config.ConfigObjectID, value)
  //    .subscribe(response => {
  //      if (response) {
  //        if (response.Save == 'Success') {
  //          this.onChangeConfiguration.emit("");
  //          this.toastr.success(this.translate.instant('langConfigUpdated'));
  //        } else if (response.Save == 'Failed') {
  //          this.toastr.error(this.translate.instant('langConfigUpdationFailed'));
  //        }
  //      }
  //      this.loader.hide();
  //    }, error => {
  //      console.log('error', error);
  //      this.loader.hide();
  //    });

  //}

  deleteConfiguration(config) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete configuration ?';
    this.confirmationMessageHeader = 'Delete Configuration';
    this.confirmationId = config.ConfigObjectID;
    this.confirmationType = 'Configuration';
  }

  confirmDeleteConfiguration(val) {
    this.loader.show();
    if (val) {
      this.devicesService.deleteConfiguration(val)
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Success') {
              this.onChangeConfiguration.emit("");
              this.toastr.success(this.translate.instant('langConfigDeleteSuccess'));
              this.device.Configurations = this.device.Configurations.filter(x => x.ConfigObjectID != val);
            } else if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langConfgDeleteFailed'));
            }
          }
          this.loader.hide();
          this.closeConfirmation();
        }, error => {
          console.log('error', error);
          this.toastr.error(error);
        });
    } else {
      this.loader.hide();
      this.closeConfirmation();
    }
  }

  editConfiguration(config) {
    const record = {
      configID: config.ConfigObjectID,
      clientID: config.ClientID
    };
    this.addEditConfigModal.show(record);
  }

  addDeviceConfig(event, form) {
    this.loader.show();
    const fileList = event.files;
    this.form = form;
    for (let i = 0; i < fileList.length; i++) {
      let status = true;
      this.uploadedFiles.filter(x => {
        if (x) {
          if (x.toUpperCase() == fileList[i].name.toUpperCase())
            status = false;
        }
      });
      if (status) {
        let url = `${'&ClientID='}${this.deviceValue.clientID}`;
        url += '&Type=Device';
        url += `&DeviceID=${this.deviceValue.deviceID}`;
        const formData: FormData = new FormData();
        formData.append('file', fileList[i], fileList[i].name);
        this.devicesService.addDeviceConfig(url, formData).subscribe(response => {
          if (response) {
            if (response.Error)
              this.toastr.error(response.Error);
            else {
              this.uploadedFiles.push(response.FileName);
              this.isAddNotes = true;
              this.revisionId = response[0].RevisionID;
              this.device.DeviceConfiguration.Files.push(response[0]);
              this.toastr.success(this.translate.instant('langFilUploadSuccess'));
            }
          } else
            this.toastr.error(this.translate.instant('langFileUploadFailed'));
          this.loader.hide();
        }, error => {
          this.toastr.error(this.translate.instant('langFileUploadFailed'));
          this.loader.hide();
        });
      }
    }
  }

  updateDeviceNotes(notes) {
    this.loader.show();
    // tslint:disable-next-line: no-shadowed-variable
    const data = {
      Notes: this.deviceConfigNotes
    };
    this.devicesService.addNotes(this.revisionId, this.deviceValue.deviceID, this.deviceValue.clientID, data)
      .subscribe(response => {
        if (response) {
          if (response['Login'] == 'Failed') {
            this.router.navigate(['/login']);
          } else {
            if (response['Save'] == 'Success') {
              this.toastr.success(this.translate.instant('langNoteSaved'));
              this.isAddNotes = false;
              this.device.DeviceConfiguration.Files.filter(x => x.RevisionID == this.revisionId)[0].Notes = this.deviceConfigNotes;
              this.form.clear();
            } else {
              this.toastr.error(this.translate.instant('langSavingNoteError'));
            }
          }
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  deleteDeviceConfigFile(config) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete file ?';
    this.confirmationMessageHeader = 'Delete File';
    this.confirmationId = config.RevisionID;
    this.confirmationType = 'DeleteDeviceConfig';
  }

  recoverDeviceConfigFile(config) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to recover file ?';
    this.confirmationMessageHeader = 'Recover File';
    this.confirmationId = config.RevisionID;
    this.confirmationType = 'RecoverDeviceConfig';
  }

  confirmDeleteDeviceConfiguration(val) {
    this.devicesService.deleteDeviceConfiguration(val, this.deviceValue.clientID, 1)
      .subscribe(response => {
        if (response) {
          if (response.Save == 'Success') {
            this.toastr.success(this.translate.instant('langDeleteFileSuccess'));
            this.device.DeviceConfiguration.Files.map(x => {
              if (x.RevisionID == val) {
                x.Deleted = true;
              }
            });
          } else if (response.Save == 'Failed') {
            this.toastr.error(this.translate.instant('langDeleteFileFailed'));
          }
        }
        this.closeConfirmation();
      }, error => {
        console.log('error', error);
        this.toastr.error(error);
      });
  }

  confirmRecoverDeviceConfiguration(val) {
    this.devicesService.deleteDeviceConfiguration(val, this.deviceValue.clientID, 0)
      .subscribe(response => {
        if (response) {
          if (response.Save == 'Success') {
            this.toastr.success(this.translate.instant('langDeleteRecoverdSuccess'));
            this.device.DeviceConfiguration.Files.map(x => {
              if (x.RevisionID == val) {
                x.Deleted = false;
              }
            });
          } else if (response.Save == 'Failed') {
            this.toastr.error(this.translate.instant('langDeleteRecoverdFailed'));
          }
        }
        this.closeConfirmation();
      }, error => {
        console.log('error', error);
        this.toastr.error(error);
      });
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.deviceValue.deviceID, this.deviceValue.clientID, 'Device').subscribe(response => {
      if (response) {
        this.relationshipInfo = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
      this.loading = false;
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(1000).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  searchAllObjects(val) {
    this.relationshipSearchValue = val;
    this.isRelationshipSearch = true;
    this.selectedRelation = undefined;

    if (this.objectClientId == '0') {
      this.sharedService.searchAllObjects(this.relationshipSearchValue).subscribe(response => {
        if (response) {
          this.isRelationshipSearch = false;
          this.searchResult = response;
        }
      }, error => {
        console.log('error', error);
      });
    }
    else {
      this.sharedService.searchAllObjects(this.relationshipSearchValue, this.objectClientId).subscribe(response => {
        if (response) {
          this.isRelationshipSearch = false;
          this.searchResult = response;
        }
      }, error => {
        console.log('error', error);
      });
    }
  }

  public selectCompanyFromSearchList(selectedCompany) {
    if (!selectedCompany) {
      return;
    }

    this.selectedRelationshipCompany = selectedCompany.name;
    this.selectedRelationshipCompanyName = selectedCompany.name;
    this.objectClientId = selectedCompany.id;
    this.companySearchResult = [];
    this.isSearch = false;
    this.searchValue = '';
    this.selectObjectsChanged({ value: this.accountLink });
  }

  search(val) {
    // setting value to undefined
    this.isSearchCompany = true;
    this.selectedRelation = undefined;
    this.sharedService.search(val).subscribe(response => {
      if (response) {
        this.isSearchCompany = false;
        if (response.length == 0) {
          this.objectClientId = '0';
          this.selectedRelationshipCompanyName = 'ALL';
        }
        this.companySearchResult = response;
      }
    }, error => {
      console.log('error', error);
    });
  }
  searchAllCompanyClicked(value) {
    this.selectedRelationshipCompany = '';
    this.objectClientId = '0';
    this.selectedRelationshipCompanyName = 'ALL';
    this.selectObjectsChanged({ value: this.accountLink });
  }
  searchCompany(val) {
    // setting value to undefined
    this.isSearchCompany = true;
    this.selectedRelation = undefined;
    this.sharedService.companySearch(val).subscribe(response => {
      if (response) {
        this.isSearchCompany = false;
        this.searchResult = response;
      }
    }, error => {
      console.log('error', error);
    });
  }

  searchVendor(searchKey: string) {
    this.isSearchCompany = true;
    this.sharedService.companySearch(searchKey, true).subscribe(response => {
      if (response) {
        this.isSearchCompany = false;
        this.searchResult = response;
      }
    });
  }

  async selectcompany(result, val, secondary = false) {
    this.selectedRelation = result;
    switch (val) {
      case 1:
        if (secondary) {
          this.device.ClientTwoName = result.name;
          this.device.ClientTwoID = result.clientId;
        } else {
          this.device.ClientName = result.name;
          this.device.ClientID = result.clientId;
        }
        // Reload sites dropdown
        this.loader.show();
        try {
          const sites = await this.devicesService.getSitesList(result.clientId).toPromise();
          if (sites && sites.length > 0) {
            if (secondary) {
              this.secondarySites = [
                {
                  label: this.translate.instant('langSelectAnOption'),
                  value: 0,
                },
                ...sites.map(s => ({ label: s.Name, value: +s.SiteID })),
              ];
            }
            else {
              this.companySites = [
                {
                  label: this.translate.instant('langSelectAnOption'),
                  value: 0,
                },
                ...sites.map(s => ({ label: s.Name, value: +s.SiteID })),
              ];
            }
          }
          else {
            if (secondary) {
              this.secondarySites = [
                {
                  label: this.translate.instant('langToSelectSecondaryCmpyFirstToGetSecondarySite'),
                  value: 0,
                },
              ];
            }
            else {
              this.companySites = [
                {
                  label: this.translate.instant('langSelectAnOption'),
                  value: 0,
                },
              ];
            }
          }
        }
        catch (err) {
          console.error(err);
        }
        finally {
          this.loader.hide();
        }
        break;
      case 2: this.relationshipAdd.relationshiptype = result.name;
        this.relationshipAdd.icon = result.icon;
        this.deviceValue.ClientName = result.name;
        this.device.ClientName = result.name;
        this.objectClientId = result.id;
        this.selectObjectsChanged({ value: this.accountLink })

        break;
      case 3: this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        this.relationshipAdd.icon = result.icon;
        break;
      case 4: this.switchPortCompany = result.name;
        this.switchPortCompanyId = result.clientId;
        this.getGW(result.clientId);
        break;
    }
    this.searchResult = [];
    this.companySearchResult = [];
    this.isSearch = false;
    this.searchValue = '';
  }
  clearCompany(secondary = false) {
    this.switchPortCompany = '';
    this.switchPortCompanyId = 0;
    this.GW = [];
    if (secondary) {
      this.secondarySites = [];
      this.device.SiteTwoID = 0;
      this.device.ClientTwoID = 0;
      this.secondarySites.push({
        label: this.translate.instant('langToSelectSecondaryCmpyFirstToGetSecondarySite'),
        value: 0,
      });
    }
    else {
      this.companySites = [];
      this.device.SiteID = 0;
      this.device.ClientID = 0;
    }
  }

  public selectVendor(result) {
    this.vendor = result.clientName;
    this.searchResult = [];
    this.isVendorSearch = false;
    this.searchValue = '';
  }

  getGW(clientID) {
    this.GW = [];
    this.loader.show();
    this.devicesService.getGW(clientID, this.device.DeviceID)
      .subscribe(response => {
        if (response) {
          for (const ip of response) {
            this.GW.push({ label: ip.IP, value: +ip.IPID });
          }
        }

        this.GW = this.GW.sort(function (a, b) {
          return a.label.localeCompare(b.label)
        });

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  addRelation(relationshipAdd) {
    this.loader.show();
    if (this.selectedRelation == undefined) {
      this.toastr.error(this.translate.instant('langSelectItem'));
      this.loader.hide();
      return;
    }
    const relationshipApiInfo = {
      ItemID: this.selectedRelation.id,
      ItemType: this.selectedRelation.itemType,
      AccountsType: 'Device',
      Accounts_id: this.deviceValue.deviceID,
      Notes: relationshipAdd.relationshipNote

    };
    this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {

      if (response) {
        if (response.Save == "Success") {
          this.toastr.success(this.translate.instant('langRelationshipAdded'));
          this.isAddRelationShip = false;
          const link = {
            Notes: relationshipAdd.relationshipNote,
            link: 'Device',
            LinkID: response.LinkID,
            icon: relationshipAdd.icon,
            name: relationshipAdd.relationshiptype
          };
          this.relationshipInfo.push(link);
          this.relationshipAdd = {
            relationshiptype: '',
            relationshipNote: ''
          };
          this.relationshipSearchValue = null;
          this.selectedRelation = null;

        } else {
          this.toastr.error(response.Error);
        }
        this.loader.hide();
      }
      else {
        this.toastr.error(response.Error);
      }
      this.loader.hide();

    }, error => {
      console.log('error', error);
      this.loader.show();
    });

  }

  deleteRelation(relation) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete relationship ?';
    this.confirmationMessageHeader = 'Delete Relationship';
    this.confirmationId = relation.LinkID;
    this.confirmationType = 'Relation';
  }

  confirmDeleteRelation(val: number) {
    this.loader.show();
    if (val) {
      this.sharedService.deleteRelationship(val).subscribe(response => {
        if (response) {
          if (response.Delete == 'Success') {
            this.toastr.success(this.translate.instant('langDeleteRelationShipSuccess'));
            this.relationshipInfo = this.relationshipInfo.filter(x => x.LinkID != val);
          } else if (response.Delete == 'Failed') {
            this.toastr.error(this.translate.instant('langDeleteRelationShipFailed'));
          }
        }
        this.closeConfirmation();
        this.loader.hide();
      }, error => {
        console.log('error', error);
        this.toastr.error(error);
        this.loader.hide();
      });
    } else {
      this.closeConfirmation();
      this.loader.hide();
    }
  }

  editRelation(relation) {
    this.editRelationshipModal.show(relation, this.deviceValue.deviceID);
  }

  editRelationConfirm(val) {
    this.relationshipInfo.filter(x => x.LinkID == val.LinkID)[0].Notes = val.Notes;
  }

  changeState(relation, deviceID) {
    if (!relation.note || relation.note == '') {
      if (!relation.checked)
        relation.checked = false;
    } else {
      relation.checked = true;
    }

    const relationModal = {
      ClientID: +this.objectClientId,
      Link1ID: this.deviceValue.deviceID,
      Link2ID: +relation.id,
      Link2: this.accountLink,
      Link1: 'Device',
      State: relation.checked,
      Notes: relation.note
    };

    this.sharedService.addRelationship(relationModal).subscribe(response => {
      if (response) {
        if (event) {
          this.toastr.success(this.translate.instant('langRelationshipLinked'));
        } else {
          this.toastr.error(this.translate.instant('langResponse'));
        }
      }
    }, error => {
      this.toastr.error(error);
    });
  }

  getSecurity(tab: any) {
    this.loader.show();
    this.devicesService.getSecurity(this.deviceValue.deviceID, this.deviceValue.clientID).subscribe(response => {
      if (response) {
        this.securityInfo = response;
        this.usersList = [{ label: 'Select User', value: undefined }];
        this.groupsList = [{ label: 'Select Group', value: undefined }];
        if (this.securityInfo.hasOwnProperty("Users")) {
          this.securityInfo.Users.filter(x => {
            this.usersList.push({ label: x.UserFullName, value: x.UserID });
          });
        }
        if (this.securityInfo.hasOwnProperty("Groups")) {
          this.securityInfo.Groups.filter(x => {
            this.groupsList.push({ label: x.GroupName, value: x.GroupID });
          });
        }
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  userGroupChange(event, section) {
    switch (section) {
      case 'general': if (event == -1) {
        this.userGroupGeneral = this.usersList;
        this.isUserGeneral = true;
      } else if (event == -2) {
        this.userGroupGeneral = this.groupsList;
        this.isUserGeneral = false;
      }
        break;
      case 'deny_edit': if (event == -1) {
        this.userGroupEdit = this.usersList;
        this.isUserEdit = true;
      } else if (event == -2) {
        this.userGroupEdit = this.groupsList;
        this.isUserEdit = false;
      }
        break;
      case 'deny_delete': if (event == -1) {
        this.userGroupDelete = this.usersList;
        this.isUserDelete = true;
      } else if (event == -2) {
        this.userGroupDelete = this.groupsList;
        this.isUserDelete = false;
      }
        break;
    }
  }

  applyToAll(event) {
    this.isApplyAll = true;
    if (event) {
      this.isConfirmation = true;
      this.confirmationMessage = 'The above will replace existing ACLs for all devices. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all devices';
      this.confirmationId = this.deviceValue.deviceID;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  confirmApplyToAll(val) {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('Device', this.deviceValue.deviceID, this.deviceValue.clientID).subscribe(response => {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langAppliedSettingToAllDeviceSuccess'));
        } else
          this.toastr.error(this.translate.instant('langApplyingSettingToAllDevice'));
        this.loader.hide();
        this.closeConfirmation();
      }, error => {
        this.toastr.error(this.translate.instant('langApplyingSettingToAllDevice'));
        this.loader.hide();
      });
    } else {
      this.isApplyAll = false;
      this.closeConfirmation();
      this.loader.hide();
    }
  }

  blockUsers(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.blockUsers('Device', this.deviceValue.deviceID, val).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langUsers') + msg + this.translate.instant('langSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langUsers') + msg + this.translate.instant('langFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langUsers') + msg + this.translate.instant('langFailed'));
      this.loader.hide();
    });
  }

  blockClient(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.blockClient('Device', this.deviceValue.deviceID, val).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langCompanies') + msg + this.translate.instant('langSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langCompanies') + msg + this.translate.instant('langFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langCompanies') + msg + this.translate.instant('langFailed'));
      this.loader.hide();
    });
  }

  deleteACL(section, ACLID, ACLEditID, ACLDeleteID) {
    this.loader.show();
    this.sharedService.deleteACL('Device', this.deviceValue.deviceID, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
      if (response) {
        if (response.Delete == 'Success') {
          if (ACLID) {
            this.securityInfo.sections.filter(x => {
              if (x.name == section) {
                // tslint:disable-next-line: no-shadowed-variable
                x.Groups = x.Groups.filter(x => x.ACLID != ACLID);
                // tslint:disable-next-line: no-shadowed-variable
                x.Users = x.Users.filter(x => x.ACLID != ACLID);
              }
            });
          }
          if (ACLEditID) {
            this.securityInfo.sections.filter(x => {
              if (x.name == section) {
                // tslint:disable-next-line: no-shadowed-variable
                x.Groups = x.Groups.filter(x => x.ACLEditID != ACLEditID);
                // tslint:disable-next-line: no-shadowed-variable
                x.Users = x.Users.filter(x => x.ACLEditID != ACLEditID);
              }
            });
          }
          if (ACLDeleteID) {
            this.securityInfo.sections.filter(x => {
              if (x.name == section) {
                // tslint:disable-next-line: no-shadowed-variable
                x.Groups = x.Groups.filter(x => x.ACLDeleteID != ACLDeleteID);
                // tslint:disable-next-line: no-shadowed-variable
                x.Users = x.Users.filter(x => x.ACLDeleteID != ACLDeleteID);
              }
            });
          }
          this.toastr.success(this.translate.instant('langACLDeleteSuccess'));
        } else
          this.toastr.error(this.translate.instant('langACLDeleteFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langACLDeleteFailed'));
      this.loader.hide();
    });
  }

  changeACL(allow, ACLID, type) {
    allow = !allow;
    allow = allow == true ? 1 : 0;
    if (type == 'user') {
      var userDataIndex = this.securityInfo.sections[0].Users.findIndex((obj) => obj.ACLID == ACLID);
      if (userDataIndex != -1) {
        const allowValue = allow == 0 ? false : true;
        this.securityInfo.sections[0].Users[userDataIndex].Allow = allowValue;
      }
    }
    else {
      var groupDataIndex = this.securityInfo.sections[0].Groups.findIndex((obj) => obj.ACLID == ACLID);
      if (groupDataIndex != -1) {
        const allowValue = allow == 0 ? false : true;
        this.securityInfo.sections[0].Groups[groupDataIndex].Allow = allowValue;
      }
    }
    this.sharedService.changeACL('Device', this.deviceValue.deviceID, ACLID, allow).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langPermissionChangedSuccess'));
        } else
          this.toastr.error(this.translate.instant('langPermissionChangeFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langPermissionChangeFailed'));
      this.loader.hide();
    });
  }

  addUserGroup(section, type) {
    switch (section) {
      case 'general':
        if (type == 1) {
          if (this.selectUserGeneral != -1 && this.selectUserGeneral != -2 && this.selectUserGeneral) {
            if (this.usersList.length > 0) {
              const userId = this.selectUserGeneral;
              const user = this.usersList.filter(x => x.value == userId)[0];
              if (this.securityInfo.sections
                .filter(x => x.name == 'general')[0].Users.filter(x => x.UserID == this.selectUserGeneral).length == 0) {
                this.addUser(section, userId, user, 1);
              } else {
                this.toastr.error(this.translate.instant('langUserAlreadyAdded'));
              }
            }
          } else {
            this.toastr.error(this.translate.instant('langSelectUser'));
          }
        }
        if (type == 2) {
          if (this.selectGroupGeneral != -1 && this.selectGroupGeneral != -2 && this.selectGroupGeneral) {
            if (this.groupsList.length > 0) {
              const groupId = this.selectGroupGeneral;
              const group = this.groupsList.filter(x => x.value == this.selectGroupGeneral)[0];
              if (this.securityInfo.sections
                .filter(x => x.name == 'general')[0].Groups.filter(x => x.GroupID == this.selectGroupGeneral).length == 0) {
                this.addGroup(section, groupId, group, 1);
              } else {
                this.toastr.error(this.translate.instant('langGroupAlreadyAdded'));
              }
            }
          } else {
            this.toastr.error(this.translate.instant('langSelectGroup'));
          }
        }
        break;
      case 'deny_edit':
        if (type == 1) {
          if (this.selectUserEdit != -1 && this.selectUserEdit != -2 && this.selectUserEdit) {
            if (this.usersList.length > 0) {
              const userId = this.selectUserEdit;
              const user = this.usersList.filter(x => x.value == userId)[0];
              if (this.securityInfo.sections
                .filter(x => x.name == 'deny_edit')[0].Users.filter(x => x.UserID == this.selectUserEdit).length == 0) {
                this.addUser(section, userId, user, 2);
              } else {
                this.toastr.error(this.translate.instant('langUserAlreadyAdded'));
              }
            }
          } else {
            this.toastr.error(this.translate.instant('langSelectUser'));
          }
        }
        if (type == 2) {
          if (this.selectGroupEdit != -1 && this.selectGroupEdit != -2 && this.selectGroupEdit) {
            if (this.groupsList.length > 0) {
              const groupId = this.selectGroupEdit;
              const group = this.groupsList.filter(x => x.value == this.selectGroupEdit)[0];
              if (this.securityInfo.sections
                .filter(x => x.name == 'deny_edit')[0].Groups.filter(x => x.GroupID == this.selectGroupEdit).length == 0) {
                this.addGroup(section, groupId, group, 2);
              } else {
                this.toastr.error(this.translate.instant('langGroupAlreadyAdded'));
              }
            }
          } else {
            this.toastr.error(this.translate.instant('langSelectGroup'));
          }
        }
        break;
      case 'deny_delete':
        if (type == 1) {
          if (this.selectUserDelete != -1 && this.selectUserDelete != -2 && this.selectUserDelete) {
            if (this.usersList.length > 0) {
              const userId = this.selectUserDelete;
              const user = this.usersList.filter(x => x.value == userId)[0];
              if (this.securityInfo.sections
                .filter(x => x.name == 'deny_delete')[0].Users.filter(x => x.UserID == this.selectUserDelete).length == 0) {
                this.addUser(section, userId, user, 3);
              } else {
                this.toastr.error(this.translate.instant('langUserAlreadyAdded'));
              }
            }
          } else {
            this.toastr.error(this.translate.instant('langSelectUser'));
          }
        }
        if (type == 2) {
          if (this.selectGroupDelete != -1 && this.selectGroupDelete != -2 && this.selectGroupDelete) {
            if (this.groupsList.length > 0) {
              const groupId = this.selectGroupDelete;
              const group = this.groupsList.filter(x => x.value == this.selectGroupDelete)[0];
              if (this.securityInfo.sections
                .filter(x => x.name == 'deny_delete')[0].Groups.filter(x => x.GroupID == this.selectGroupDelete).length == 0) {
                this.addGroup(section, groupId, group, 3);
              } else {
                this.toastr.error(this.translate.instant('langGroupAlreadyAdded'));
              }
            }
          } else {
            this.toastr.error(this.translate.instant('langSelectGroup'));
          }
        }
        break;
    }
  }

  addUser(section, userId, user, type) {
    this.isUserGroupsAdd = true;
    const newUser = user;
    this.devicesService.addUser(this.deviceValue.deviceID, section, userId).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          if (type == 1)
            this.securityInfo.sections.filter(x => x.name == section)[0].Users.push({
              ACLID: response.NewID,
              UserID: newUser.value,
              UserFullName: newUser.label,
              Allow: true
            });
          if (type == 2)
            this.securityInfo.sections.filter(x => x.name == section)[0].Users.push({
              ACLEditID: response.NewID,
              UserID: newUser.value,
              UserFullName: newUser.label,
              Allow: false
            });
          if (type == 3)
            this.securityInfo.sections.filter(x => x.name == section)[0].Users.push({
              ACLDeleteID: response.NewID,
              UserID: newUser.value,
              UserFullName: newUser.label,
              Allow: false
            });

          this.selectUserGeneral = undefined;
          this.selectUserEdit = undefined;
          this.selectUserDelete = undefined;
          this.toastr.success(this.translate.instant('langUserAddSuccessfully'));

        } else
          this.toastr.error(this.translate.instant('langAddUserFailed'));
      }
      this.loader.hide();
      this.isUserGroupsAdd = false;
    }, error => {
      this.toastr.error(this.translate.instant('langAddUserFailed'));
      this.loader.hide();
      this.isUserGroupsAdd = false;
    });
  }

  addGroup(section, groupId, group, type) {
    this.isUserGroupsAdd = true;
    const newGroup = group;
    this.devicesService.addGroup(this.deviceValue.deviceID, section, groupId).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          if (type == 1)
            this.securityInfo.sections.filter(x => x.name == section)[0].Groups.push({
              ACLID: response.NewID,
              GroupID: newGroup.value,
              GroupName: newGroup.label,
              Allow: true
            });
          if (type == 2)
            this.securityInfo.sections.filter(x => x.name == section)[0].Groups.push({
              ACLEditID: response.NewID,
              GroupID: newGroup.value,
              GroupName: newGroup.label,
              Allow: false
            });
          if (type == 3)
            this.securityInfo.sections.filter(x => x.name == section)[0].Groups.push({
              ACLDeleteID: response.NewID,
              GroupID: newGroup.value,
              GroupName: newGroup.label,
              Allow: false
            });

          this.selectGroupGeneral = undefined;
          this.selectGroupEdit = undefined;
          this.selectGroupDelete = undefined;
         
          this.toastr.success(this.translate.instant('langGroupAddedSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langAddGroupFailed'));
      }
      this.loader.hide();
      this.isUserGroupsAdd = false;
    }, error => {
      this.toastr.error(this.translate.instant('langAddGroupFailed'));
      this.loader.hide();
      this.isUserGroupsAdd = false;
    });
  }

  getNotes(tab: any,isTabShow=false) {
    this.loader.show();
    this.sharedService.getDetailedNotes(this.deviceValue.deviceID, this.clientId, 'Edit', "Device")
      .subscribe(response => {
        if (response) {
          this.detailedNotes = response;

          if (isTabShow) {
            if (tab && this.detailedNotes.length > 0)
              tab['show'] = true;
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

  editNotes(note) {
    this.editNotesModal.show(note, this.deviceValue.deviceID);
  }

  deleteNotes(notes) {
    this.loader.show();
    this.sharedService.deleteEntity('Note', notes.NoteID)
      .subscribe(response => {
        if (response) {
          if (response.Status == 'success') {
            this.toastr.success(this.translate.instant('langNoteDeleteSuccess'));
            this.detailedNotes = this.detailedNotes.filter(x => x.NoteID != notes.NoteID);
          } else {
            this.toastr.error(this.translate.instant('langDeletingNoteError'));
          }
          this.loader.hide();
        }
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
        this.toastr.error(this.translate.instant('langDeletingNoteError'));
      });
  }

  saveEditedNotes(event) {
    this.detailedNotes.filter(x => {
      if (x.NoteID == event.NoteID) {
        x.Notes = event.Notes;
        x.Description = event.Description;
      }
    });
  }

  getPorts(tab: Tab) {
    this.loader.show();
    this.devicesService.getSwitchPorts(this.deviceValue.deviceID, this.deviceValue.clientID, 'Edit')
      .subscribe(response => {
        if (response) {
          this.switchPorts = response;
          this.switchPortDevices = [];
          if (response.Dropdowns) {
            response.Dropdowns.filter(y => {
              if (y.SwitchPortDevices) {
                y.SwitchPortDevices.filter(x => {
                  this.switchPortDevices.push({ label: x.fullname, value: +x.ipid });
                });
                this.switchPortDevices.splice(1, 0, { label: this.translate.instant('langUnassigned'), value: 0 });
                this.switchPortDevices.splice(0, 1, { label: this.translate.instant('langSelectDeviceInterface'), value: 0 });
              }
            });
          }
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  addPortRange() {
    if (this.portRange && this.startingPort && this.endingPort) {
      this.loader.show();
      this.portRangeError = false;
      this.startingPortNullError = false;
      this.endingPortNullError = false;

      if (this.fpcNumber && this.fpcNumber >= 2147483647) {
        this.toastr.error(this.translate.instant('langFPCNumberMustLessThanDigit'));
        this.loader.hide();
      } else {
        let query = '';
        if (this.portRange)
          query += `&NewPortRange=${this.portRange}`;
        if (this.portDescription)
          query += `&newSPDescription=${this.portDescription}`;
        if (this.fpcNumber)
          query += `&newFPC=${this.fpcNumber}`;
        if (this.slot)
          query += `&newSlot=${this.slot}`;
        if (this.startingPort)
          query += `&newStartSP=${this.startingPort}`;
        if (this.endingPort)
          query += `&newEndSP=${this.endingPort}`;
        this.devicesService.addPort(this.deviceValue.clientID, this.deviceValue.deviceID, query)
          .subscribe(response => {
            if (response) {
              this.toastr.success(this.translate.instant('langPortAddSuccess'));
              this.switchPorts['PortRanges'] = response.PortRanges;
              this.switchPorts['PortAssignments'] = response.PortAssignments;
              this.portRange = '';
              this.portDescription = '';
              this.fpcNumber = '';
              this.slot = '';
              this.startingPort = '';
              this.endingPort = '';
              this.loader.hide();
            }
          }, error => {
            console.log(error);
            this.toastr.error(this.translate.instant('langAddPortRangeError'));
            this.loader.hide();
          });
      }
    } else {
      if (!this.portRange) {
        this.portRangeError = true;
      } else {
        this.portRangeError = false;
      }

      if (!this.startingPort) {
        this.startingPortNullError = true;
      } else {
        this.startingPortNullError = false;
      }

      if (!this.endingPort) {
        this.endingPortNullError = true;
      } else {
        this.endingPortNullError = false;
      }
    }

  }

  deletePortRange(port) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete port ?';
    this.confirmationMessageHeader = 'Delete Port';
    this.confirmationId = port.VlanID;
    this.confirmationType = 'PortRange';
  }

  confirmDeletePortRange(val) {
    if (val) {
      this.loader.show();
      this.sharedService.deleteEntity('SwitchPort', val)
        .subscribe(response => {
          if (response) {
            if (response.Status == 'success') {
              this.toastr.success(this.translate.instant('langSwitchPortDeleteSuccess'));

              this.getPorts({ TabName: 'Switch Ports' } as Tab);
              // this.switchPorts.PortRanges = this.switchPorts.PortRanges.filter(x => x.VlanID != val);
            } else {
              this.toastr.error(this.translate.instant('langDeleteSwitchPortError'));
            }
            this.closeConfirmation();
          }

          this.loader.hide();
        });
    } else {
      this.closeConfirmation();
    }
  }

  assignPort(port) {
    if (this.showAssignPort.includes(port.VMapID)) {
      this.showAssignPort = [];
      return;
    }

    this.showAssignPort = [];
    this.showAssignPort.push(port.VMapID);
  }

  assignSwitchPort(port, indexOfPortAssignment, indexOfRangeAssignment, event) {
    this.loader.show();
    this.devicesService.assignPort(this.deviceValue.clientID, port.VMapID, port.IPID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status == 'Success') {
        this.switchPorts.PortAssignments[indexOfPortAssignment].RangeAssignments[indexOfRangeAssignment].PortAssignment = this.switchPortDevices.find(i => i.value === port.IPID).label;
        this.toastr.success(this.translate.instant('langPortAssignSuccess'));
      } else {
        this.toastr.error(this.translate.instant('langAssignPortError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langAssignPortError'));
      throw error;
    });
  }

  changeSwitchPortDescription(port, index, event) {
    this.loader.show();
    this.devicesService.changeSwitchPortDescription(this.deviceValue.clientID, port.VMapID, port.PortDescription).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status == 'Success') {
        this.toastr.success(this.translate.instant('langPortAssignSuccess'));
      } else {
        this.toastr.error(this.translate.instant('langAssignPortError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langAssignPortError'));
      throw error;
    });
  }

  updateSwitchPort(port, field) {
    this.loader.show();
    let query = ``;
    query += `&SPID=${port.VlanID}`;

    if (field == 'MultipleDevices')
      query += `&Field=${field}&Type=False`;
    else
      query += `&Field=vlan${field}`;

    switch (field) {
      case 'Name':
        query += `&Value=${port.PortRangeName}`;
        break;
      case 'Description':
        query += `&Value=${port.Description}`;
        break;
      case 'FPC':
        query += `&Value=${port.FPCNumber}`;
        break;
      case 'Slot':
        query += `&Value=${port.Slot}`;
        break;

    }
    if (field == 'FPC') {
      if (!(/^-?(0|[1-9]\d*)?$/.test(port.FPCNumber)) && port.FPCNumber && port.FPCNumber != '') {
        this.loader.hide();
        this.toastr.error(this.translate.instant('langFPCMustBeNo'));
      } else {
        this.devicesService.updateSwitchPort(this.deviceValue.deviceID, this.deviceValue.clientID, this.device.DeviceTypeID, query)
          .subscribe(response => {
            if (response) {
              this.toastr.success(`${field} updated successfully.`);
            }

            this.loader.hide();
          }, error => {
            console.log('Error: ', error);
            this.loader.hide();
          });
      }
    } else {
      this.devicesService.updateSwitchPort(this.deviceValue.deviceID, this.deviceValue.clientID, this.device.DeviceTypeID, query)
        .subscribe(response => {
          if (response) {
            this.toastr.success(`${field} updated successfully.`);
          }

          this.loader.hide();
        }, error => {
          console.log('Error: ', error);
          this.loader.hide();
        });
    }
  }

  getNetworkInterfaces(tab: Tab) {
    this.loader.show();
    this.isNetworkInterfaceLoading = true;
    this.ipNetwork = [];
    this.ipNetworkAll = [];
    this.switchPort = [];
    this.defaultGWType = [];
    this.GW = [];
    this.sharedService.getNetworkInterfaces(this.deviceValue.deviceID, this.deviceValue.clientID, 'Edit')
      .subscribe(response => {
        if (response) {
          this.networkInterfaces = response;
          this.GWId = this.device.gwID;

          //if (this.device.GWClientID) {
          //  this.switchPortCompany = this.device.GWClientName;
          //  this.switchPortCompanyId = this.device.GWClientID;
          //  this.getGW(this.switchPortCompanyId);
          //}
          if (this.networkInterfaces.NetworkInterfaces) {
            this.networkInterfaceArray = []
            this.IPLists = [];
            this.networkInterfaces.NetworkInterfaces.filter((x,i) => {
              this.networkInterfaceArray.push({ label: x.IPAddress, value: x.IPAddress });
            });
            this.IPLists = [...this.IPListDeviceName, ...this.networkInterfaceArray];
          }
          this.ipNetwork.push({ label: 'Select an existing IP Network', value: '' });
          this.switchPort.push({ label: '', value: '' });
          this.networkInterfaces.NIDropdowns.filter(y => {
            if (y.IPNetworks)
              y.IPNetworks.filter(x => {
                this.ipNetwork.push({ label: x.IPNetwork, value: +x.SubnetID });
              });
            if (y.SwitchPorts)
              y.SwitchPorts.filter(x => {
                this.switchPort.push({ label: x.SwitchPort, value: +x.VMAPID });
              });
            if (y.AllIPs) {
              // Populate gateway dropdown
              let count = 0;
              for (const x of y.AllIPs) {
                this.GW.push({ label: x.IP, value: +x.IPID });
                count += 1;
                if (count == y.AllIPs.length) {
                  this.GWId = this.device.gwID;
                }
              }

              this.GW = this.GW.sort(function (a, b) {
                return a.label.localeCompare(b.label)
              });
            }
          });
          this.networkInterfaces.Dropdowns.filter(y => {
            if (y.IPNetworks)
              y.IPNetworks.filter(x => {
                this.ipNetworkAll.push({ label: x.fullname, value: +x.subnetID });
              });
            if (y.DefaultGWType) {
              let count = 0;
              y.DefaultGWType.filter(x => {
                this.defaultGWType.push({ label: x.DefaultGWType, value: x.DefaultGWID });
                count += 1;
                if (count == y.DefaultGWType.length) {
                  setTimeout(() => {
                    if (this.device.DefaultGW) {
                      this.defaultGWTypeId = 'text';
                      this.showDefaultGW = false;
                    } else {
                      if (this.GWId) {
                        this.defaultGWTypeId = 'device';
                        this.showDefaultGW = true;
                      } else {
                        this.defaultGWTypeId = y.DefaultGWType[0].DefaultGWID;
                        this.showDefaultGW = false;
                      }
                    }
                  }, 500);
                }
              });
            }
            if (y.GW) {
              if (!this.switchPortCompany) {
                let count = 0;
                y.GW.filter(x => {
                  this.GW.push({ label: x.fullname, value: +x.IpID });
                  count += 1;
                  if (count == y.GW.length) {
                    this.GWId = this.device.gwID;
                  }
                });

                this.GW = this.GW.sort(function (a, b) {
                  return a.label.localeCompare(b.label)
                });
              }
            }
          });


          this.ipNetworkNew = JSON.parse(JSON.stringify(this.ipNetwork));

          this.isNetworkInterfaceLoading = false;
          this.saveLoadedTab(tab.TabName);

          if (this.networkInterfaces.NetworkInterfaces.length > 0)
            tab['show'] = true;
          else
            tab['show'] = false;
          this.loader.hide();
        }
      }, error => {
        console.log('Error: ', error);
        this.isNetworkInterfaceLoading = false;
        this.loader.hide();
      });
  }

  showAllOptions() {
    this.showAllOpts = true;
    /* this.loader.show();
    this.ipNetworkNew = [];
    this.devicesService.displayAllIPs()
      .subscribe((response) => {
        if (response) {
          response.filter(x => {
            this.ipNetworkNew.push({ label: x.IPNetwork, value: +x.SubnetID });
          });
        }
        this.loader.hide();
        this.cdref.detectChanges();
      }, (error) => {
        this.loader.hide();
      }); */
  }

  hideAllOptions() {
    this.showAllOpts = false;
    /* this.ipNetworkNew = [];
    this.ipNetworkNew.push({ label: 'Select an existing IP Network', value: '' });
    this.networkInterfaces.NIDropdowns.filter(y => {
      if (y.IPNetworks)
        y.IPNetworks.filter(x => {
          this.ipNetworkNew.push({ label: x.IPNetwork, value: +x.SubnetID });
        });
    });
    this.cdref.detectChanges(); */
  }

  addNetworkInterface(val) {
    if (this.ipAddressLengthError) {
      return;
    }
    this.closeConfirmation();
    this.loader.show();
    let query = '';
    if (this.ipAddress === undefined || this.ipAddress === null) {
      this.ipAddress = '';
    }
    if (this.ipAddress)
      query += `&IPNew=${this.ipAddress}`;
    if (this.IPID)
      query += `&NewSubnetID=${this.IPID}`;
    if (this.ipDescription)
      query += `&newIPDescription=${this.ipDescription}`;
    if (this.MACAddress)
      query += `&newMac=${this.MACAddress}`;
    if (this.SubnetID)
      query += `&newVmapid=${this.SubnetID}`;
    this.devicesService.addNetworkInterface(this.deviceValue.deviceID, this.deviceValue.clientID, query)
      .subscribe(response => {
        if (response) {
          this.showToastrForInterface(true);
          const subnetIndex = this.ipNetwork.findIndex(x => x.value == this.IPID);
          if (subnetIndex == -1) {
            this.ipNetworkNew.filter(x => {
              if (x.value == this.IPID) {
                this.ipNetwork.push({ label: x.label, value: x.value });
              }
            });
          }

          this.switchPort = [];

          try {
            if (response.SwitchPorts)
              response.SwitchPorts = JSON.parse(response.SwitchPorts);

            response.SwitchPorts.filter(x => {
              this.switchPort.push({ label: x.SwitchPort, value: +x.VMAPID });
            });
          }
          catch (e) {
          }

          this.ipAddress = '';
          this.IPID = '';
          this.ipDescriptionNetworkInterface = '';
          this.ipDescriptionTrunkPorts = '';
          this.MACAddress = '';
          this.SubnetIDNetworkInterface = '';
          this.SubnetIDTrunkPorts = '';
          this.isNetworkInterface = false;
          this.prefferedAccessIPList = [];
           this.networkInterfaceArray = [];
          this.prefferedAccessIPList.push({ "IpID": "0", "ip": "Select ", "Selected": false });

          var existingCount = this.networkInterfaces.NetworkInterfaces.length;


          this.networkInterfaces.NetworkInterfaces = response.NetworkInterfaces;
          if (this.networkInterfaces.NetworkInterfaces) {
            this.networkInterfaceArray = []
            this.IPLists = [];
            this.networkInterfaces.NetworkInterfaces.filter(x => {
              this.networkInterfaceArray.push({ label: x.IPAddress, value: x.IPAddress });
            });
            this.IPLists = [...this.IPListDeviceName, ...this.networkInterfaceArray];
          }
          if (this.networkInterfaces.NetworkInterfaces) {
            this.networkInterfaces.NetworkInterfaces.filter(x => {
              this.prefferedAccessIPList.push({ label: x.IPAddress, value: +x.IPID });
            });
          }
          const index = this.showId.indexOf(-1);
          this.showId.splice(index, 1);

          try {
            if (this.device.IPID == 0 && existingCount == 0) {
              this.device.IPID = this.networkInterfaces.NetworkInterfaces[0].IPID;
            }
          }
          catch (e) {
            console.log(e);
          }

          if (response.hasOwnProperty("DefaultPrimaryIPID")) {
            this.device.IPID = response.DefaultPrimaryIPID;
          }

          this.loader.hide();
        }
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  deleteIpNetwork(ip) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete Interface ?';
    this.confirmationMessageHeader = 'Delete Interface';
    this.confirmationId = ip.IPID;
    this.confirmationType = 'NetworkInterface';
  }

  confirmDeleteNetworkInterface(val) {
    if (val) {
      this.loader.show();
      this.sharedService.deleteEntity('NetworkInterface', val)
        .subscribe(response => {
          if (response) {
            if (response.Status == 'success') {
              this.showToastrForInterface(false);
              this.networkInterfaces.NetworkInterfaces = this.networkInterfaces.NetworkInterfaces.filter(x => x.IPID != val);
              this.prefferedAccessIPList = [];
              this.prefferedAccessIPList.push({ "IpID": "0", "ip": "Select ", "Selected": false });
              if (this.networkInterfaces.NetworkInterfaces) {
                this.networkInterfaces.NetworkInterfaces.filter(x => {
                  this.prefferedAccessIPList.push({ label: x.IPAddress, value: +x.IPID });
                });
                this.networkInterfaceArray = [];
                this.IPLists = [];
                this.networkInterfaces.NetworkInterfaces.filter(x => {
                  this.networkInterfaceArray.push({ label: x.IPAddress, value: x.IPAddress });
                });
               this.IPLists = [...this.IPListDeviceName, ...this.networkInterfaceArray];
              }
            } else {
              this.toastr.error(this.translate.instant('langDeletNetworInterfaceError'));
            }

            this.closeConfirmation();
          }

          this.loader.hide();
        }, error => {
          this.toastr.error(this.translate.instant('langDeletNetworInterfaceError'));
          console.log(error);
          this.loader.hide();
          this.closeConfirmation();
        });
    } else {
      this.closeConfirmation();
    }
  }

  updateNetworkInterfaces(network, field, event?) {
    this.loader.show();
    let query = '';
    query += `&NICID=${network.IPID}&Field=${field}`;
    switch (field) {
      case 'IP':
        query += `&Value=${network.IPAddress}`;
        break;
      case 'Description':
        query += `&Value=${network.Description}`;
        break;
      case 'Mac':
        query += `&Value=${network.MACAddress}`;
        break;
      case 'SubnetID':
        query += `&Value=${event.value}`;
        break;
      case 'vmapid':
        query += `&Value=${event.target.value}`;
    }

    this.devicesService.updateNetworInterface(this.deviceValue.deviceID, this.deviceValue.clientID, this.device.DeviceTypeID, query)
      .subscribe(response => {
        this.loader.hide();
        if (response.Status == 'Success') {
          this.toastr.success(`${field == 'vmapid' ? 'Switch Port' : field} ` + this.translate.instant('langUpdateSuccess'));
          if (field == 'IP') {
            this.showHideIPNetwork = false;
            this.getIpNetwork()
          }
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  defaultGWTypeChange(event) {
    switch (event.target.value) {
      case 'text':
        this.showDefaultGW = false;
        this.GWId = "";
        break;
      case 'device':
        this.networkInterfaces.DefaultGW = "";
        this.showDefaultGW = true;
        if (this.switchPortCompany) {
          this.getGW(this.switchPortCompanyId);
        }
        break;
    }
  }

  showAll(id) {
    if (this.showId.length == 0) {
      this.showId.push(id);
    } else {
      this.showId.filter(x => {
        if (x != id) {
          this.showId.push(id);
        }
      });
    }
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
      case 'Configuration': this.confirmDeleteConfiguration(val); break;
      case 'DeleteDeviceConfig': this.confirmDeleteDeviceConfiguration(val); break;
      case 'RecoverDeviceConfig': this.confirmRecoverDeviceConfiguration(val); break;
      case 'PortRange': this.confirmDeletePortRange(val); break;
      case 'NetworkInterface': this.confirmDeleteNetworkInterface(val); break;
      case 'AddNetworkInterface': this.addNetworkInterface(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
      case 'Remove2FAQACode': this.confirmRemove2FAQACode(); break;
      case 'updateConfig': this.updateConfig(this.configObject,true); break;
    }
  }

  getServices(tab: any) {
    this.loader.show();
    this.sharedService.getService(this.deviceValue.deviceID, 'Edit')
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

  checkNumber(type) {
    switch (type) {
      case 'Memory':
        if (!(/^-?(0|[1-9]\d*)?$/.test(this.device.Memory)) && this.device.Memory && this.device.Memory != '') {
          this.memoryError = true;
        } else {
          this.memoryError = false;
        }
        break;
      case 'Purchase':
        if (!(/(?=[^\0])(?=^([0-9]+){0,1}(\.[0-9]{1,2}){0,1}$)/.test(this.device.PurchasePrice)) && this.device.PurchasePrice && this.device.PurchasePrice != '') {
          this.pruchaseError = true;
        } else {
          this.pruchaseError = false;
        }
        break;
      case 'startingPort':
        if (!this.startingPort) {
          this.startingPortNullError = true;
        } else {
          this.startingPortNullError = false;
        }
        if (!(/^-?(0|[1-9]\d*)?$/.test(this.startingPort)) && this.startingPort && this.startingPort != '') {
          this.startingPortError = true;
        } else {
          this.startingPortError = false;
        }
        break;
      case 'endingPort':
        // if (!this.startingPort) {
        //   this.endingPortNullError = true;
        // } else {
        //   this.endingPortNullError = false;
        // }
        if (!(/^-?(0|[1-9]\d*)?$/.test(this.endingPort)) && this.endingPort && this.endingPort != '') {
          this.endingPortError = true;
        } else {
          this.endingPortError = false;
          if (this.endingPort > 512) {
            this.endingPortMaxLimit = true;
          } else {
            this.endingPortMaxLimit = false;
          }
        }
        break;
      case 'FPC':
        if (!(/^-?(0|[1-9]\d*)?$/.test(this.fpcNumber)) && this.fpcNumber && this.fpcNumber != '') {
          this.fpcNumberError = true;
        } else {
          this.fpcNumberError = false;
        }
        break;
    }
  }

  async onSubmit(val?) {
    if (this.deviceManagement.isAdd) {
      Swal.fire({
        icon: 'info',
        html: 'Management Add/Edit mode is active. Please close or save the management data before save device.',
        confirmButtonText: 'Ok',
      }).then((result) => {

      })
      return;
    }

    const validationResponse = this.validateRequiredFields();
    if (!validationResponse.isValid) {
      this.toastr.error('Please review:' + validationResponse.summary, '', { enableHtml: true });
      return;
    }


    var checkRelationValue = this.checkRelationAdded(this.relationshipInfo, this.selectedRelation);
    if (checkRelationValue) {
      this.toastr.error(this.translate.instant('langAddRelationshipSaveOrNot'));
      return;
    }

    if (this.ipAddress === undefined || this.ipAddress === null) {
      localStorage.removeItem('errorMessage');
    } else {
      if (this.ipAddress.length > 0) {
        if (this.ipAddress.trim() == '') {
          localStorage.setItem('errorMessage', 'IP Address <b> as empty space entered, please remove spaces. </b>');
        } else {
          localStorage.setItem('errorMessage',
            `IP Address <b>"${this.ipAddress}"</b> was entered, but it was not added. Click onto the "Add" button or clear the ip address field`);
        }
        this.errorMessage.show();
        return;
      } else {
        localStorage.removeItem('errorMessage');
      }
    }

    if (this.ipDescription === undefined || this.ipDescription === null) {
      localStorage.removeItem('errorMessage');
    }
    else {
      if (this.ipDescription.length > 0) {
        if (this.ipDescription.trim() == '') {
          localStorage.setItem('errorMessage', 'IP Address Description <b> as empty space entered, please remove spaces. </b>');
        } else {
          localStorage.setItem('errorMessage',
            `IP Address Description <b>"${this.ipDescription}"</b> was entered, but it was not added. Click onto the "Add" button or clear the description field`);
        }
        this.errorMessage.show();
        return;
      } else {
        localStorage.removeItem('errorMessage');
      }
    }

    if (this.MACAddress === undefined || this.MACAddress === null) {
      localStorage.removeItem('errorMessage');
    }
    else {
      if (this.MACAddress.length > 0) {
        if (this.MACAddress.trim() == '') {
          localStorage.setItem('errorMessage', 'MAC Address <b> as empty space entered, please remove spaces. </b>');
        } else {
          localStorage.setItem('errorMessage',
            `MAC Address Description <b>"${this.MACAddress}"</b> was entered, but it was not added. Click onto the "Add" button or clear the MAC Address field`);
        }
        this.errorMessage.show();
        return;
      } else {
        localStorage.removeItem('errorMessage');
      }
    }

    

    if (!this.device.Name) {
      this.toastr.error(this.translate.instant('langPleaseProvideFriendlyName'));
      return;
    }

    if (this.nameLengthError) {
      this.toastr.error(this.translate.instant('langFriendlyNameMustLess255Char'));
      return;
    }

    if (!this.device.HostName) {
      this.toastr.error(this.translate.instant('langPleaseProvideHostname'));
      return;
    }

    if (this.hostnameLengthError) {
      this.toastr.error(this.translate.instant('langHostNameMustLess255Char'));
      return;
    }

    if (this.descriptionLengthError) {
      this.toastr.error(this.translate.instant('langDescMustLess255Char'));
      return;
    }

    if (this.device.ClientID === 0 || this.device.ClientID === '0') {
      this.toastr.error(this.translate.instant('langCompanyFieldIsRequired'));
      return;
    }

    if (this.device.SiteID === 0 || this.device.SiteID === '0') {
      this.toastr.error(this.translate.instant('langSiteIsRequired'));
      return;
    }

    if (this.locationLengthError) {
      this.toastr.error(this.translate.instant('langLocationMustLess100Char'));
      return;
    }

    if (this.tagLengthError) {
      this.toastr.error(this.translate.instant('langTagMustLess100Char'));
      return;
    }

    if (this.serialLengthError) {
      this.toastr.error(this.translate.instant('langSerialMustLess100Char'));
      return;
    }

    if (this.servicePackLengthError) {
      this.toastr.error(this.translate.instant('langServicePackMustLess50Char'));
      return;
    }

    if (this.versionLengthError) {
      this.toastr.error(this.translate.instant('langVersionMustLess50Char'));
      return;
    }

    if (this.buildLengthError) {
      this.toastr.error(this.translate.instant('langBuildNoMustLess50Char'));
      return;
    }

    if (this.productLengthError) {
      this.toastr.error(this.translate.instant('langProductKeyMustLess50Char'));
      return;
    }

    if (this.loginLengthError) {
      this.toastr.error(this.translate.instant('langLoginMustLess50Char'));
      return;
    }

    if (this.IMEILengthError) {
      this.toastr.error(this.translate.instant('langIMEIMustLes50Char'));
      return;
    }

    if (this.CPULengthError) {
      this.toastr.error(this.translate.instant('langCPULess100Char'));
      return;
    }

    if (this.memoryError) {
      this.toastr.error(this.translate.instant('langMemoryMustBeInteger'));
      return;
    }

    if (this.memoryLimitError) {
      this.toastr.error(this.translate.instant('langMemoryShouldBeBetnDigit'));
      return;
    }

    if (this.memoryLengthError) {
      this.toastr.error(this.translate.instant('langMemoryLess100Char'));
      return;
    }

    if (this.hardDiskLengthError) {
      this.toastr.error(this.translate.instant('langHardDiskMustLess1024Char'));
      return;
    }

    if (this.raidLengthError) {
      this.toastr.error(this.translate.instant('langRaidControllerMustLessThan50Char'));
      return;
    }

    if (this.SCSILengthError) {
      this.toastr.error(this.translate.instant('langSCSIControllerMustLessThan50Char'));
      return;
    }

    if (this.vendorLengthError) {
      this.toastr.error(this.translate.instant('langVenderMustBeLessThan100Char'));
      return;
    }

    if (this.purchaseLengthError) {
      this.toastr.error(this.translate.instant('langPurchaseOrderNoLessThan50Char'));
      return;
    }

    if (this.invoiceLengthError) {
      this.toastr.error(this.translate.instant('langInvoiceNoMustLessThan50Char'));
      return;
    }

    if (this.pruchaseError) {
      this.toastr.error(this.translate.instant('langPurchasePriceMustBeInteger'));
      return;
    }

    if (this.invoiceLengthError) {
      this.toastr.error(this.translate.instant('langPurchasePriceLessThan16Char'));
      return;
    }

    if (this.TCPLengthError) {
      this.toastr.error(this.translate.instant('langTCPLessThan50Char'));
      return;
    }

    if (this.altLinkLengthError) {
      this.toastr.error(this.translate.instant('langLinkURLLessThan800Char'));
      return;
    }

    if (this.altLinkDescriptionLengthError) {
      this.toastr.error(this.translate.instant('langTitleMustLessThan100Char'));
      return;
    }
    if (this.device.ClientTwoID) {
      if (this.device.SiteTwoID === 0 || this.device.SiteTwoID === '0' || this.device.SiteTwoID === null) {
        this.toastr.error(this.translate.instant('langSecondarySiteIsRequired'));
        return;
      }
    }

    if (this.spaceNotAllow) {
      this.toastr.error(this.translate.instant('langSpaceNotAllowInUsername'));
      return;
    }

    localStorage.setItem('isError', 'true');
    const templateTabData: any = this.getTemplatesData();

    if (templateTabData) {
      try {
        var resNote = null;
        await Helpers.confirmNotesDraft(this.draftExists, this.notes, this.device.Notes).then((res) => {
          resNote = res;
          if (resNote.save_draft == false) {
            this.saveNoteDraft(false);
          }
        });
        this.saving = true;
        this.loader.show();


        this.device.Name = (this.device.Name == null || this.device.Name == 'null') ? '' : this.device.Name;
        this.device.HostName = (this.device.HostName == null || this.device.HostName == 'null') ? '' : this.device.HostName;
        this.device.ContactID = (this.device.ContactID == null || this.device.ContactID == 'null') ? '' : this.device.ContactID;
        this.device.Description = (this.device.Description == null || this.device.Description == 'null') ? '' : this.device.Description;
        this.device.Domain = (this.device.Domain == null || this.device.Domain == 'null') ? '' : this.device.Domain;

        this.newDeviceType = (this.newDeviceType == null || this.newDeviceType == 'null') ? '' : this.newDeviceType;

        this.newDomainType = (this.newDomainType == null || this.newDomainType == 'null') ? '' : this.newDomainType;

        this.device.Location = (this.device.Location == null || this.device.Location == 'null') ? '' : this.device.Location;

        this.newManufacturerType = (this.newManufacturerType == null || this.newManufacturerType == 'null') ? '' : this.newManufacturerType;

        this.newModelType = (this.newModelType == null || this.newModelType == 'null') ? '' : this.newModelType;

        this.device.Tag = (this.device.Tag == null || this.device.Tag == 'null') ? '' : this.device.Tag;

        this.device.Serial = (this.device.Serial == null || this.device.Serial == 'null') ? '' : this.device.Serial;

        this.newOSType = (this.newOSType == null || this.newOSType == 'null') ? '' : this.newOSType;

        this.newVersionType = (this.newVersionType == null || this.newVersionType == 'null') ? '' : this.newVersionType;

        this.device.ServicePack = (this.device.ServicePack == null || this.device.ServicePack == 'null') ? '' : this.device.ServicePack;

        this.device.Version = (this.device.Version == null || this.device.Version == 'null') ? '' : this.device.Version;

        this.device.BuildNumber = (this.device.BuildNumber == null || this.device.BuildNumber == 'null') ? '' : this.device.BuildNumber;

        this.device.ProductKey = (this.device.ProductKey == null || this.device.ProductKey == 'null') ? '' : this.device.ProductKey;

        this.device.lastLoggedInUser = (this.device.lastLoggedInUser == null || this.device.lastLoggedInUser == 'null')
          ? ''
          : this.device.lastLoggedInUser;

        this.device.IMEI = (this.device.IMEI == null || this.device.IMEI == 'null') ? '' : this.device.IMEI;

        this.device.CPU = (this.device.CPU == null || this.device.CPU == 'null') ? '' : this.device.CPU;


        this.device.HardDiskInfo = (this.device.HardDiskInfo == null || this.device.HardDiskInfo == 'null') ? '' : this.device.HardDiskInfo;

        this.device.RaidController = (this.device.RaidController == null || this.device.RaidController == 'null')
          ? ''
          : this.device.RaidController;

        this.device.SCSIController = (this.device.SCSIController == null || this.device.SCSIController == 'null')
          ? ''
          : this.device.SCSIController;

        if (this.useExistingVendor) {
          this.device.Vendor = this.vendor;
        } else {
          this.device.Vendor = (this.device.Vendor == null || this.device.Vendor == 'null') ? '' : this.device.Vendor;
        }

        this.device.PurchaseOrderNumber = (this.device.PurchaseOrderNumber == null || this.device.PurchaseOrderNumber == 'null')
          ? ''
          : this.device.PurchaseOrderNumber;

        this.device.InvoiceNumber = (this.device.InvoiceNumber == null || this.device.InvoiceNumber == 'null')
          ? ''
          : this.device.InvoiceNumber;

        this.device.PurchasePrice = (this.device.PurchasePrice == null || this.device.PurchasePrice == 'null')
          ? ''
          : this.device.PurchasePrice;

        this.networkInterfaces.DefaultGW = (this.networkInterfaces.DefaultGW == null || this.networkInterfaces.DefaultGW == 'null')
          ? ''
          : this.networkInterfaces.DefaultGW;

        this.newProtocolType = (this.newProtocolType == null || this.newProtocolType == 'null') ? '' : this.newProtocolType;
        this.device.altLink = '1234';
        this.device.Port = (this.device.Port == null || this.device.Port == 'null') ? '' : this.device.Port;
        this.device.altLink = (this.device.altLink == null || this.device.altLink == 'null') ? '' : this.device.altLink;

        this.device.altLinkDescription = (this.device.altLinkDescription == null || this.device.altLinkDescription == 'null')
          ? ''
          : this.device.altLinkDescription;

        this.notesDescription = (this.notesDescription == null || this.notesDescription == 'null') ? '' : this.notesDescription;

        this.notes = (this.notes == null || this.notes == 'null' || !this.notes || this.notes == 'undefined') ? '' : this.notes;

        this.note = (this.note == null || this.note == 'null') ? '' : this.note;

        this.device.Configuration = (this.device.Configuration == null || this.device.Configuration == 'null')
          ? ''
        : this.removeBellControlCharacter(this.device.Configuration);

        const installDate = this.device.InstallDate;
        const retireDate = this.device.RetireDate;
        const warrantyExpires = this.device.WarrantyExpires;
        const PurchaseDate = this.device.PurchaseDate;
        const LeaseEndDate = this.device.LeaseEndDate;
        const FollowUpDate = this.device.FollowUpDate;

        this.device.InstallDate = this.device.InstallDate ? this.sharedService.convertDate(this.device.InstallDate) : '';
        this.device.RetireDate = this.device.RetireDate ? this.sharedService.convertDate(this.device.RetireDate) : '';
        this.device.WarrantyExpires = this.device.WarrantyExpires ? this.sharedService.convertDate(this.device.WarrantyExpires) : '';
        this.device.PurchaseDate = this.device.PurchaseDate ? this.sharedService.convertDate(this.device.PurchaseDate) : '';
        this.device.LeaseEndDate = this.device.LeaseEndDate ? this.sharedService.convertDate(this.device.LeaseEndDate) : '';
        this.device.FollowUpDate = this.device.FollowUpDate ? this.sharedService.convertDate(this.device.FollowUpDate) : '';
        this.device.FollowUpBy = (this.device.FollowUpBy == null || this.device.FollowUpBy == 'null') ? '' : this.device.FollowUpBy;
        this.device.InstalledBy = (this.device.InstalledBy == null || this.device.InstalledBy == 'null') ? '' : this.device.InstalledBy;
        this.device.DeviceTypeID = (this.device.DeviceTypeID == 0 || this.device.DeviceTypeID == null || this.device.DeviceTypeID == 'null')
          ? ''
          : this.device.DeviceTypeID;
        this.device.SiteID = (this.device.SiteID == 0 || this.device.SiteID == null || this.device.SiteID == 'null')
          ? ''
          : this.device.SiteID;
        this.device.FacilityID = (this.device.FacilityID == 0 || this.device.FacilityID == null || this.device.FacilityID == 'null')
          ? ''
          : this.device.FacilityID;
        this.device.CabinetID = (this.device.CabinetID == 0 || this.device.CabinetID == null || this.device.CabinetID == 'null')
          ? ''
          : this.device.CabinetID;

        const saveid = 1;

        const memoryValue = Number(this.device.Memory);
        let memoryValueInMB;
        if (this.memoryType == 'TB') {
          memoryValueInMB = memoryValue * 1024 * 1024;
        }
        else if (this.memoryType == 'GB') {
          memoryValueInMB = memoryValue * 1024;
        }
        else {
          memoryValueInMB = memoryValue;
        }
        memoryValueInMB = (memoryValueInMB == null || memoryValueInMB == 'null') ? '' : memoryValueInMB;

        const body: any = new URLSearchParams();

        body.set('DeviceID', this.deviceValue.deviceID);
        body.set('ClientID', this.device.ClientID);
        body.set('Method', 'Edit');
        body.set('name', this.device.Name);
        body.set('hostname', this.device.HostName);
        body.set('Description', this.device.Description);
        body.set('ContactID', this.device.ContactID);
        if (this.isAddDeviceType)
          body.set('NewType', this.newDeviceType);
        else
          body.set('DeviceTypeID', this.device.DeviceTypeID);

        if (this.isAddDomainType)
          body.set('Domain', this.newDomainType);
        else
          body.set('Domain', this.device.Domain);

        body.set('SiteID', `${this.device.ClientID}-${this.device.SiteID}`);

        if (this.device.ClientTwoID && this.device.SiteTwoID)
          body.set('SiteTwoID', `${this.device.ClientTwoID}-${this.device.SiteTwoID}`);
        else
          body.set('SiteTwoID', "<ac>-<ac>");

        body.set('FacilityID', this.device.FacilityID);
        body.set('CabinetID', this.device.CabinetID);
        body.set('Location', this.device.Location);
        body.set('InstalledBy', this.device.InstalledBy);
        body.set('InstallDate', this.device.InstallDate);

        if (this.isAddManufacturerType)
          body.set('Make', this.newManufacturerType);
        else {
          if (this.device.Make == 0 || this.device.Make == null)
            body.set('Make', "");
          else
            body.set('Make', this.device.Make);
        }

        if (this.isAddModelType)
          body.set('Model', this.newModelType);
        else
          if (this.deviceModel == "0" || this.deviceModel == null)
            body.set('Model', "");
          else
            body.set('Model', this.deviceModel);

        body.set('Tag', this.device.Tag);
        body.set('Serial', this.device.Serial);
        body.set('WarrantyExpires', this.device.WarrantyExpires);
        body.set('RetireDate', this.device.RetireDate);

        if (this.isAddOSType)
          body.set('OS', this.newOSType);
        else
          body.set('OS', this.device.os ? this.device.os : '');

        if (this.isAddVersionType)
          body.set('Version', this.newVersionType);
        else
          body.set('Version', this.device.Version ? this.device.Version : '');

        body.set('ServicePack', this.device.ServicePack);
        body.set('BuildNumber', this.device.BuildNumber);
        body.set('productkey', this.device.ProductKey);
        body.set('lastLoggedInUser', this.device.lastLoggedInUser);
        body.set('IMEI', this.device.IMEI);
        body.set('CPU', this.device.CPU);
        body.set('NumberCPU', this.device.NumberCPU ? this.device.NumberCPU : '');
        body.set('Memory', memoryValueInMB);
        body.set('HardDiskInfo', this.device.HardDiskInfo);
        body.set('RaidController', this.device.RaidController);
        body.set('SCSIController', this.device.SCSIController);
        body.set('Vendor', this.device.Vendor);
        body.set('PurchaseOrderNumber', this.device.PurchaseOrderNumber);
        body.set('InvoiceNumber', this.device.InvoiceNumber);
        body.set('PurchasePrice', this.device.PurchasePrice);
        body.set('PurchaseDate', this.device.PurchaseDate);
        body.set('LeaseEndDate', this.device.LeaseEndDate);
        if (this.device.Leased)
          body.set('Leased', 'on');

        body.set('GWType', this.defaultGWTypeId ? this.defaultGWTypeId : '');
        body.set('GWID', this.GWId ? this.GWId : '');
        body.set('DefaultGW', this.networkInterfaces.DefaultGW);

        if (this.isAddProtocolType)
          body.set('NewProtocol', this.newProtocolType);
        else
          body.set('PrefferedAccess', this.device.PrefferedAccess ? this.device.PrefferedAccess : '');

        body.set('IPID', this.device.IPID ? this.device.IPID : 0);
        body.set('port', this.device.Port);
        body.set('altLink', this.device.altLink);
        body.set('altlinkdescription', this.device.altLinkDescription);

        this.services.filter(x => {
          if (x.selected) {
            body.set(`Service${x.ServiceNameID}`, 'on');
            body.set(`ServiceDescription${x.ServiceNameID}`, `${x.ServiceDescription}`);
          }

        });

        body.set('LinkClientID', this.deviceValue.clientID);
        body.set('NoteBit', this.device.NoteBit == null || this.device.NoteBit == undefined ? false : this.device.NoteBit);
        
        if (resNote.notes) {
          body.set('NoteDescription', this.notesDescription);
          body.set('Notes', resNote.notes);
          body.set('PinonTop', this.pinToTheTop);
          body.set('save_draft', resNote.save_draft);
        }
        body.set('FolderTypeIDNew', '1');
        body.set('FollowUpBy', this.device.FollowUpBy);
        body.set('FollowUpDate', this.device.FollowUpDate);
        body.set('workhistorynote', this.note);
        body.set('configuration', this.device.Configuration);
        body.set('CredentialNotes', this.credentialNotes);
        if (this.AccountID) {
          body.set('AccountID', this.AccountID);
        }

        if (this.newExpiringFrequency || (this.ExpiringFrequency || this.ExpiringFrequency == 0)) {
          if (this.newExpiringFrequency == null)
            body.set('ExpiringFrequency',-1);
          else if (this.newExpiringFrequency)
            body.set('ExpiringFrequency', this.newExpiringFrequency);
          else
            body.set('ExpiringFrequency', this.ExpiringFrequency);
        }
        else {
          body.set('ExpiringFrequency', '');
        }
        // Add 2FACodeText on the body when provided
        if (this.qrCodeStep === 'secret' && this.otpCode.length > 0) {
          if (this.secretEncodeType == "text") {
            var enc = new TextEncoder();
            body.set('2FACodeText', base32Encode(enc.encode(this.otpCode), 'RFC4648', { padding: false }));
          }
          else
            body.set('2FACodeText', this.otpCode);
        }
        if (this.twoFARecoveryCodes) {
          body.set('TwoFARecoveryCodes', this.twoFARecoveryCodes);
        }

        // Use the new object for template updates
        if (this.templateFieldsUpdates) {
          if (Helpers.validateTemplateFields(this.templateTabs, this.templateFieldsUpdates, this.sharedService, this.templatesList)) {
            var templateData = Helpers.filterTemplateFieldBaseOnVisible(this.templatesList, this.templateFieldsUpdates);
            var visibleTemplateField = templateData ? templateData.filter((field) => field.Field['visible'] == true) : this.templateFieldsUpdates;
            const dataFields = this.sharedService.getBodyFields(visibleTemplateField.map(f => f.Field), 1);
            for (const p of dataFields.data.body.keys()) {
              body.set(p, dataFields.data.body.get(p));
            }
          }
          else {
            this.loader.hide();
            this.saving = false;
            return;
          }
        }

        // if (this.templateFieldsUpdates) {
        //   const data = this.sharedService.getBodyFields(this.templateFieldsUpdates.map(f => f.Field), 1);
        //   if (data.summary == "") {
        //   for (const p of data.data.body.keys()) {
        //     body.set(p, data.data.body.get(p));
        //   }
        // }
        // else {
        //   this.loader.hide();
        //   this.saving = false;
        //   Helpers.showRequiredError(data.summary);
        //   return;
        // }
        // }

        var refreshNotes = false;

        body.set('LinkClientID', this.deviceValue.clientID);
        body.set('NoteBit', this.device.NoteBit == null || this.device.NoteBit == undefined ? false : this.device.NoteBit);
        
        if (resNote.notes) {
          if (!val)
            refreshNotes = true;
          body.set('NoteDescription', this.notesDescription);
          body.set('Notes', resNote.notes);
        }

        body.set('save_draft', resNote.save_draft);

        body.set('FolderTypeIDNew', '1');
        body.set('FollowUpBy', this.device.FollowUpBy);
        body.set('FollowUpDate', this.device.FollowUpDate);
        body.set('workhistorynote', this.note);
        body.set('configuration', this.device.Configuration);

        if (this.newUserName)
          body.set('username', this.newUserName);
        else
          body.set('username', "");

        if (this.newPassword)
          body.set('password', this.newPassword);
        else
          body.set('password', "");

        body.set('CredentialNotes', this.credentialNotes);

        if (this.networkInterfaces && this.networkInterfaces.NetworkInterfaces && this.networkInterfaces.NetworkInterfaces.length > 0) {
          this.networkInterfaces.NetworkInterfaces.forEach((ni: NetworkInterface) => {
            body.append(`IP${ni.IPID}`, ni.IPAddress ? ni.IPAddress : '');
            body.append(`SubnetID${ni.IPID}`, ni.SubnetID ? ni.SubnetID.toString() : '0');
            body.append(`Description${ni.IPID}`, ni.Description ? ni.Description : '');
            body.append(`Mac${ni.IPID}`, ni.MACAddress ? ni.MACAddress : '');
            body.append(`${ni.IPID}NIC`, '1');
          });
        }

        this.device.InstallDate = installDate;
        this.device.RetireDate = retireDate;
        this.device.WarrantyExpires = warrantyExpires;
        this.device.PurchaseDate = PurchaseDate;
        this.device.LeaseEndDate = LeaseEndDate;
        this.device.FollowUpDate = FollowUpDate;

        this.notes = '';
        this.notesDescription = '';

        try {

          if (this.newPassword) {
            // Check Password policy for Main Credentials
            const checkPasswordResponse = await this.sharedService.checkPassword(this.newPassword).toPromise();
            if (checkPasswordResponse && !checkPasswordResponse.Success && checkPasswordResponse.Message) {
              this.toastr.error(checkPasswordResponse.Message + ' ' + this.translate.instant('langCustomizePasswordSetting'));
              return;
            }
          }

          const deviceSaveResponse = await this.devicesService.save(saveid, this.device.ClientID, body).toPromise();
          if (deviceSaveResponse.Save == 'Success') {
            if (this.form) {
              this.form.clear(); 
            }
            this.toastr.success(this.translate.instant('langDeviceSavedSuccess'), null, { positionClass: 'toast-top-left' });
            this.modalClose.emit();
            this.note = '';

            if ((this.oldType != this.device.DeviceTypeID) || (this.oldClientId != this.device.ClientID)) {
              const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
              this.sidebarService.getLeftMenu(Number(clientId), true);
            }

            const clientId = GlobalConstants.clientId;
            if (clientId && Number(GlobalConstants.clientId) !== Number(this.device.ClientID)) {
              this.clientIDChanged = true;
              this.sidebarService.getLeftMenu(this.device.ClientID);
            }

            if (!this.clientIDChanged) {
              this._emitter.emit();
            }

            if (val) {
              this.close(val);
            }

            if (refreshNotes) {
              this.getNotes(null);
            }
          }
          else if (deviceSaveResponse.hasOwnProperty('Save') && deviceSaveResponse.Save == false) {
            if (deviceSaveResponse.hasOwnProperty("Error"))
              this.toastr.error(deviceSaveResponse.Error);
            else
              this.toastr.error(deviceSaveResponse.Message);
          }
          else {
            this.toastr.error(this.translate.instant('langErrorWhileSavingDevice'), null, { positionClass: 'toast-top-left' });
          }


        } catch (error) {
          this.toastr.error(this.translate.instant('langErrorWhileSavingDevice'), null, { positionClass: 'toast-top-left' });
          console.error(error);
        } finally {
          this.loader.hide();
          this.saving = false;
        }
      }
      catch (err) {
        this.toastr.error(this.translate.instant('langErrorWhileSavingDevice'), null, { positionClass: 'toast-top-left' });
        this.loader.hide();
        this.saving = false;
      }
    }
    else {
      this.loader.hide();
      this.saving = false;
    }
  }

  getTemplatesData() {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.deviceValue.deviceID);

    if (data.status) {
      if (templatesData) {
        localStorage.setItem('templateData', JSON.stringify(templatesData));
      }
      return data.body;
    } else {
      this.sharedService.handleTemplateTabs(data);
      localStorage.setItem('templateData', JSON.stringify(templatesData));
      this.templateTab(data.tabID);

      return data.status;
    }
  }

  saveAndClose() {
    this.onSubmit(true);
  }

  reset() {
    this.isOpenGeneratePassword = false;
    this.addConfigurationGroup.reset();
    this.isEditUsernamePassword = false;
    this.showpassword = false;
    this.clearUsername = false;
    this.clearMessage = false;
    this.newDeviceType = '';
    this.isAddNotes = false;
    this.isDeviceConfigUpdate = false;
    this.showDefaultGW = false;
    this.showAssignPort = [];
    this.showId = [];
    this.credentialType = [];
    this.isAddDeviceType = false;
    this.isAddDomainType = false;
    this.isAddCompanyType = false;
    this.isAddManufacturerType = false;
    this.isAddOSType = false;
    this.isAddVersionType = false;
    this.isAddModelType = false;
    this.notes = '';
    this.notesDescription = '';
    this.isAddProtocolType = false;
    this.note = '';
    //Helpers.handleTemplateData(this.deviceValue.deviceID);
    localStorage.removeItem('isError');

    this.memoryError = false;
    this.pruchaseError = false;
    this.startingPortError = false;
    this.endingPortError = false;
    this.endingPortMaxLimit = false;
    this.portRangeError = false;
    this.startingPortNullError = false;
    this.endingPortNullError = false;
    this.fpcNumberError = false;
    this.fpcNumberLimmitError = false;
    this.nameLengthError = false;
    this.hostnameLengthError = false;
    this.descriptionLengthError = false;
    this.newDeviceTypeLengthError = false;
    this.newDomainTypeLengthError = false;
    this.locationLengthError = false;
    this.newManufacturerLengthError = false;
    this.newModelLengthError = false;
    this.tagLengthError = false;
    this.serialLengthError = false;
    this.osLengthError = false;
    this.servicePackLengthError = false;
    this.versionLengthError = false;
    this.buildLengthError = false;
    this.productLengthError = false;
    this.loginLengthError = false;
    this.IMEILengthError = false;
    this.CPULengthError = false;
    this.memoryLengthError = false;
    this.hardDiskLengthError = false;
    this.raidLengthError = false;
    this.SCSILengthError = false;
    this.vendorLengthError = false;
    this.purchaseLengthError = false;
    this.invoiceLengthError = false;
    this.notesDescriptionLengthError = false;
    this.newProtocolLengthError = false;
    this.TCPLengthError = false;
    this.altLinkLengthError = false;
    this.altLinkDescriptionLengthError = false;
    this.relationshipNoteLengthError = false;
    this.defaultGWTextLengthError = false;
    this.portRangeLengthError = false;
    this.portDescriptionLengthError = false;
    this.slotLengthError = false;
    this.interactionNoteLengthError = false;
    this.newCredentialTypeLengthError = false;
    this.ipAddressLengthError = false;
    this.defaultGWTypeId = '';
    this.newUserName = '';
    this.newPassword = '';
    this.credentialNotes = '';
    this.activeTabId = null;
    this.templateFieldsUpdates = [];
    this.AccountID = null;
    this.mappedAccountName = "";
    this.showAllOpts = false;
    this.exipireNotifValue = '';
    this.expirationOptions = [];
    this.ExpiringFrequency = '';
    this.isTwoFARecoveryCodes = false;
    this.twoFARecoveryCodes = '';
    this.configObjectTypes = [];
    this.isAddConfiguration = false;
    this.spaceNotAllow = false;
    this.otpCode = "";
    this.deviceConfigNotes = "";
  }

  getUserNamePassword() {
    this.promptCredentialAccessReason().then(
      (val) => {
        this.loader.show();

        this.sharedService.getUsername(this.device.credentialID, this.device.credentialType).subscribe(response => {
          if (response) {

            this.newUserName = response.Error ? '' : response.UserName;
            // tslint:disable-next-line: no-shadowed-variable
            this.sharedService.getPassword(this.device.credentialID, this.device.credentialType).subscribe(response => {

              if (response.hasOwnProperty("2FARequired")) {
                if (response.Error) {
                  this.toastr.error(response.Error);
                  this.loader.hide();
                }
                else {
                  if (response["2FAType"] == "DOTP") {
                    this.duoAuthModal.show(this.device.credentialID, this.device.credentialType, null, response["2FAType"]);
                  }
                  else {
                    // Prompt for 2FA
                    this.prompt2FA(this.device.credentialID, this.device.credentialType, null, response["2FAType"], this.sharedService).then(
                      (responsePassword) => {
                        if (responsePassword) {
                          this.newPassword = responsePassword["Error"] ? '' : responsePassword["Password"];
                          if (this.newPassword != '') {
                            this.checkPawned = true;
                          } else
                            this.checkPawned = false;

                          this.isOpenGeneratePassword = true;
                          this.isEditUsernamePassword = true;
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
                this.newPassword = response.Error ? '' : response.Password;
                if (this.newPassword != '') {
                  this.checkPawned = true;
                } else
                  this.checkPawned = false;

                this.isOpenGeneratePassword = true;
                this.isEditUsernamePassword = true;

                this.loader.hide();
              }

              
            }, error => {
              console.log('error', error);
            });

            
          }

          this.loader.hide();
        }, error => {
          this.loader.hide();
          console.log('error', error);
        });
      },
      (err) => {
        if (err)
          this.toastr.error(err);

        this.loader.hide();
      }
    );

  }

  checkHaveIBeenPawned() {

    var varPasswordSHA1 = "";
    if (this.newPassword == '') {
      this.toastr.error(this.translate.instant('langPleaseEnterSomePassword'));
      return;
    }
    this.devicesService.checkHaveIBeenPawned(this.newPassword).subscribe(response => {
      if (response.Status) {
        varPasswordSHA1 = response.SHA1Text;
        this.devicesService.pawnedPassword(response.SHA1Text.substring(0, 5)).subscribe(response => {
          this.loader.hide();
        }, error => {
          if (error.error) {
            if (error.error.text) {
              this.devicesService.pawnedPassword(varPasswordSHA1.substring(0, 5)).subscribe(response => {
                this.loader.hide();
              }, error => {
                if (error.error) {
                  if (error.error.text) {
                    const pwndList = error.error.text.split('\n');
                    const pwndLen = pwndList.length;
                    let pwnfPwd = '';
                    let pwnd = false;
                    for (let idx = 0; idx < pwndLen; idx++) {
                      pwnfPwd = varPasswordSHA1.substr(0, 5) + pwndList[idx].split(':')[0];
                      if (pwnfPwd.toLowerCase() == varPasswordSHA1) {
                        pwnd = true;
                        break;
                      }
                    }
                    if (pwnd) {
                      this.toastr.error(this.translate.instant('langChooseDifferentPassword'));
                    } else {
                      this.toastr.success(this.translate.instant('langPasswordNotCompromised'));
                    }
                  }
                }
                this.loader.hide();
              });
            }
          }
          this.loader.hide();
        });
      }
      else {
        this.loader.hide();
      }
    }, error => {
    });
  }

  generateSubmit() {
    if (!this.modal.lowerCase && !this.modal.upperCase && !this.modal.Numeric && !this.modal.spclChar) {
      this.submitStatus = true;
      return;
    }
    this.generatePassword(this.modal);
    this.pop.hide()
  }

  generatePassword(modal) {
    let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@%+-\/!#$^?:.(){}~_-.';
    if (!modal.lowerCase) {
      characters = characters.replace(/[a-z]/g, '');
    }
    if (!modal.upperCase) {
      characters = characters.replace(/[A-Z]/g, '');
    }
    if (!modal.Numeric) {
      characters = characters.replace(/[0-9]/g, '');
    }
    if (!modal.spclChar) {
      characters = characters.replace(/[^a-zA-Z0-9]/g, '');
    }
    let result = '';
    const charactersLength = characters.length;
    for (let i = 0; i < modal.length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    this.newPassword = result;
  }

  numberOnly(event): boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  clearUsernamePassword() {
    const userInfo = {
      DeviceID: this.deviceValue.deviceID,
      Username: 'DELETED',
      Password: 'DELETED',
      Name: 'Device'
    };

    this.devicesService.clearUsernamepassword(userInfo).subscribe(response => {
      if (response) {
        this.clearMessage = true;
        this.newUserName = "";
        this.newPassword = "";
        this.credentialNotes = "";
        this.device.credentialID = null;
        this.isEditUsernamePassword = true;
      }
    }, error => {
      console.log('error', error);
    });
  }

  changeCompanySite() {
    this.device.FacilityID = 0;

    this.devicesService.getFacilityList(this.device.SiteID, this.clientId).subscribe(response => {
      if (response) {
        this.facilities = [];
        response.filter(x => {
          if (x.SiteFacilities.length > 0) {
            x.SiteFacilities.filter(y => {
              this.facilities.push({ label: y.Name, value: +y.FacilityID });
            });
          }
        });
      }
    }, error => {
      console.log('error', error);
    });
  }


  onNotesClick() {
    this.clearDraftInterval();

    this.draftTime = 121;
    this.draftInterval = setInterval(() => {
      this.draftTime -= 1;
      if (this.draftTime == 0) {
        this.saveNoteDraft();
        this.draftTime = 120;
      }
      const min = Math.floor(this.draftTime / 60);
      const sec = this.draftTime % 60;
      if (sec < 10) {
        this.draftTimeString = this.draftTime+' s';
      } else {
        this.draftTimeString = this.draftTime + ' s';;
      }
      this.cdref.detectChanges();
    }, 1000);

  }
  saveNoteDraft(canShowLoader = true) {
    this.onSubmitNoteDraft(canShowLoader);
  }
  onSubmitNoteDraft(canShowLoader) {
    if (canShowLoader)
      this.loader.show();
    const body = new URLSearchParams();
    body.set('Notes', this.notes);
    body.set('Description', this.notesDescription);

    this.sharedService.saveNoteDraft(this.device.ItemType, this.device.DeviceID, body).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Save === 'Success') {
        if (canShowLoader)
          this.loader.hide();
        this.draftExists = true;
        this.discardDraftText = this.sharedService.getDiscardDraftText(response.DraftUserName, response.DraftDateTime);
        if (canShowLoader)
          this.toastr.success(this.translate.instant('langDraftSaveSuccess'));
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileSaveDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileSaveDraft'));
      throw error;
    });
  }

  public onHide() {
    this.loadDate = false;
    this._close.emit();
    this.clearDraftInterval();
  }

  public discardDraft() {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to discard draft?';
    this.confirmationMessageHeader = 'Discard Draft?';
    this.confirmationId = this.device.DeviceID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.device.ItemType, this.device.DeviceID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.device.Notes;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
    });
  }

  checkDuplicateNICIP(isNetworkInterface) {
    this.isNetworkInterface = isNetworkInterface;
    this.loader.show();
    // Check for duplicate
    this.devicesService.checkDuplicateNICIP(this.IPID, this.ipAddress, this.deviceValue.deviceID, this.deviceValue.clientID, this.deviceValue.SiteID)
      .subscribe(response => {
        if (response) {
          if (response.is_duplicate == true) {
            this.isConfirmation = true;
            this.confirmationMessage = 'The IP ' + this.ipAddress + ' is already assigned to the device(s) ' + response.deviceNames + '. Do you want to continue?';
            this.confirmationMessageHeader = '';
            this.confirmationType = 'AddNetworkInterface';
            this.confirmationId = this.ipAddress;
          } else {
            this.addNetworkInterface(this.ipAddress);
          }

          this.loader.hide();
        }
      }, error => {
        this.loader.hide();
        throw error;
      });
  }

  applyGeneratePassword(password) {
    this.newPassword = password;
  }

  getModel(event, callBack: any) {
    this.deviceModels = [];
    this.loader.show();
    this.devicesService.getModels(event.value ? event.value : '')
      .subscribe((response) => {
        if (response) {
          try {
            if (response.DeviceModels) {
              response.DeviceModels.filter(x => {
                this.deviceModels.push({ label: x.Model, value: x.ModelID });
              });

              this.loader.hide();
              if (callBack) {
                callBack();
              }
            }
          } catch (error) {

          }
        }
      }, (error) => {
        console.log("error: ", error);
        this.loader.hide();
      })
  }

  getPurchasePrice(value) {
    if (Number.isInteger(value))
      return value;
    else
      return value.toFixed(2);
  }

  isHiddenField(fieldName: string) {
    if (this.device && this.device.HiddenFields) {
      return this.device.HiddenFields.find(f => f.Field === fieldName);
    }
    else {
      return false;
    }
  }

  validateRequiredFields(): { isValid: boolean, summary: string } {
    let valid = true;
    let summary = '';
    if (this.device) {
      const requiredFields = this.device.RequiredFields;
      for (const f of requiredFields) {
        if (f.Field === 'Name' && (!this.device.Name || this.device.Name.length === 0)) {
          summary += '<br/>&bull; Name is required';
          valid = false;
        }
        if (f.Field === 'HostName' && (!this.device.HostName || this.device.HostName.length === 0)) {
          summary += '<br/>&bull; Host Name is required';
          valid = false;
        }
        if (f.Field === 'Description' && (!this.device.Description || this.device.Description.length === 0)) {
          summary += '<br/>&bull; Description is required';
          valid = false;
        }
        if (f.Field === 'ContactID' && (!this.device.ContactID || this.device.ContactID.length === 0)) {
          summary += '<br/>&bull; Contact is required';
          valid = false;
        }
        if (f.Field === 'Domain' && (!this.device.Domain || this.device.Domain.length === 0)) {
          summary += '<br/>&bull; Domain is required';
          valid = false;
        }
        if (f.Field === 'FacilityID' && (!this.device.FacilityID || this.device.FacilityID.length === 0)) {
          summary += '<br/>&bull; Facility is required';
          valid = false;
        }
        if (f.Field === 'CabinetID' && (!this.device.CabinetID || this.device.CabinetID.length === 0)) {
          summary += '<br/>&bull; Cabinet is required';
          valid = false;
        }
        if (f.Field === 'Location' && (!this.device.Location || this.device.Location.length === 0)) {
          summary += '<br/>&bull; Location is required';
          valid = false;
        }
        if (f.Field === 'InstalledBy' && (!this.device.InstalledBy || this.device.InstalledBy.length === 0)) {
          summary += '<br/>&bull; Installed By is required';
          valid = false;
        }
        if (f.Field === 'InstallDate' && (!this.device.InstallDate || this.device.InstallDate.length === 0)) {
          summary += '<br/>&bull; Install Date is required';
          valid = false;
        }
        if (f.Field === 'Make' ) {
          if (this.isAddManufacturerType) {
            if (!this.newManufacturerType || this.newManufacturerType.length == 0) {
              summary += '<br/>&bull; Make is required';
              valid = false;
            }
          }
          else {
            if (!this.device.Make || this.device.Make.length === 0) {
              summary += '<br/>&bull; Make is required';
              valid = false;
            }
          }

          
        }
        if (f.Field === 'Model' && (!this.deviceModel || this.deviceModel.length === 0)) {
          summary += '<br/>&bull; Model is required';
          valid = false;
        }
        if (f.Field === 'Tag' && (!this.device.Tag || this.device.Tag.length === 0)) {
          summary += '<br/>&bull; Tag is required';
          valid = false;
        }
        if (f.Field === 'Serial' && (!this.device.Serial || this.device.Serial.length === 0)) {
          summary += '<br/>&bull; Serial Number is required';
          valid = false;
        }
        if (f.Field === 'WarrantyExpires' && (!this.device.WarrantyExpires || this.device.WarrantyExpires.length === 0)) {
          summary += '<br/>&bull; Warranty Expires is required';
          valid = false;
        }
        if (f.Field === 'RetireDate' && (!this.device.RetireDate || this.device.RetireDate.length === 0)) {
          summary += '<br/>&bull; Retire Date is required';
          valid = false;
        }
        if (f.Field === 'OS' && (!this.device.os || this.device.os.length === 0)) {
          summary += '<br/>&bull; OS is required';
          valid = false;
        }
        if (f.Field === 'ServicePack' && (!this.device.ServicePack || this.device.ServicePack.length === 0)) {
          summary += '<br/>&bull; Service Pack is required';
          valid = false;
        }
        if (f.Field === 'Version' && (!this.device.Version || this.device.Version.length === 0)) {
          summary += '<br/>&bull; Version is required';
          valid = false;
        }
        if (f.Field === 'BuildNumber' && (!this.device.BuildNumber || this.device.BuildNumber.length === 0)) {
          summary += '<br/>&bull; Build Number is required';
          valid = false;
        }
        if (f.Field === 'productkey' && (!this.device.ProductKey || this.device.ProductKey.length === 0)) {
          summary += '<br/>&bull; Product Key is required';
          valid = false;
        }
        if (f.Field === 'IMEI' && (!this.device.IMEI || this.device.IMEI.length === 0)) {
          summary += '<br/>&bull; IMEI is required';
          valid = false;
        }
        if (f.Field === 'CPU' && (!this.device.CPU || this.device.CPU.length === 0)) {
          summary += '<br/>&bull; CPU is required';
          valid = false;
        }
        if (f.Field === 'Memory' && (!this.device.Memory || this.device.Memory.length === 0)) {
          summary += '<br/>&bull; Memory is required';
          valid = false;
        }
        if (f.Field === 'HardDiskInfo' && (!this.device.HardDiskInfo || this.device.HardDiskInfo.length === 0)) {
          summary += '<br/>&bull; Hard Disk Info is required';
          valid = false;
        }
        if (f.Field === 'RaidController' && (!this.device.RaidController || this.device.RaidController.length === 0)) {
          summary += '<br/>&bull; Raid Controller is required';
          valid = false;
        }
        if (f.Field === 'SCSIController' && (!this.device.SCSIController || this.device.SCSIController.length === 0)) {
          summary += '<br/>&bull; SCSI Controller is required';
          valid = false;
        }
        if (f.Field === 'Vendor' && (!this.device.Vendor || this.device.Vendor.length === 0)) {
          summary += '<br/>&bull; Vendor is required';
          valid = false;
        }
        if (f.Field === 'PurchaseOrderNumber' && (!this.device.PurchaseOrderNumber || this.device.PurchaseOrderNumber.length === 0)) {
          summary += '<br/>&bull; Purchase Order Number is required';
          valid = false;
        }
        if (f.Field === 'InvoiceNumber' && (!this.device.InvoiceNumber || this.device.InvoiceNumber.length === 0)) {
          summary += '<br/>&bull; Invoice Number is required';
          valid = false;
        }
        if (f.Field === 'PurchasePrice' && (!this.device.PurchasePrice || this.device.PurchasePrice.length === 0)) {
          summary += '<br/>&bull; Purchase Price is required';
          valid = false;
        }
        if (f.Field === 'PurchaseDate' && (!this.device.PurchaseDate || this.device.PurchaseDate.length === 0)) {
          summary += '<br/>&bull; Purchase Date is required';
          valid = false;
        }
        if (f.Field === 'LeaseEndDate' && (!this.device.LeaseEndDate || this.device.LeaseEndDate.length === 0)) {
          summary += '<br/>&bull; Lease End Date is required';
          valid = false;
        }
        if (f.Field === 'Notes' && (!this.notes || this.notes.length === 0)) {
          summary += '<br/>&bull; Notes are required';
          valid = false;
        }
      }
    }

    return { isValid: valid, summary };
  }

  onFolderTabUpdate() {
    this._emitter.emit();
  }

  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    this.setCurrentTab(tab.TabName);
    if (tab.TabName == 'Notes - Editor' && this.shouldLoadTab(tab.TabName))
      this.getNotes(tab);
    else if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractionsForDevices(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Security' && this.shouldLoadTab(tab.TabName))
      this.getSecurity(tab);
    else if (tab.TabName == 'Services' && this.shouldLoadTab(tab.TabName))
      this.getServices(tab);
    else if (tab.TabName == 'Network Interfaces' && this.shouldLoadTab(tab.TabName)) {
      this.getNetworkInterfaces(tab);
    }
    else if (tab.TabName == 'Switch Ports' && this.shouldLoadTab(tab.TabName)) {
      this.getPorts(tab);
    }
    else if (tab.TabName === 'Management') {
      //this.refreshPreferredAccessIpList();
    }
    else if (tab.TabName == 'Sheets')
      this.isSheetTab = true;
    else if (tab.TabName == 'Diagrams') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Configurations' && this.shouldLoadTab(tab.TabName))
      this.getAssignedConfiguration(tab);
  }

  /**
   * Refreshes the options for the Preferred Access IP List dropdown in Management tab.
   */
  refreshPreferredAccessIpList() {
    // We need to call this endpoint and refresh dropdown every time the tab is clicked
    this.sharedService.getDeviceIpOptions(this.device.IPID.toString(), this.device.DeviceID.toString()).pipe(
      take(1),
    ).subscribe(response => {
      if (response && response.DeviceIPs && Array.isArray(response.DeviceIPs)) {
        this.prefferedAccessIPList = [...response.DeviceIPs.map(i => ({ label: i.ip, value: +i.IpID }))];
      }
    }, (err) => {
      console.error(err);
    });
  }

  /**
   * Preloads all the tabs data without confirmation.
   * 
   * @param tabs is the tabs structure for the object
   */
  preloadTabs(tabs: Tab[]) {
    for (const tab of tabs) {
      if (tab.TabName == 'Notes - Editor')
        this.getNotes(tab);
      else if (tab.TabName == 'Interaction')
        this.getInteractionsForDevices(tab);
      else if (tab.TabName == 'Relationships')
        this.getRelationShips(tab);
      else if (tab.TabName == 'Security')
        this.getSecurity(tab);
      else if (tab.TabName == 'Services')
        this.getServices(tab);
      else if (tab.TabName == 'Network Interfaces') {
        this.getNetworkInterfaces(tab);
      }
      else if (tab.TabName == 'Switch Ports') {
        this.getPorts(tab);
      }
      else if (tab.TabName == 'Credentials')
        this.getCredentials(tab);
    }
  }

  changeMainCredential(type) {
    this.type = type;
  }
  onSearchSuggestionSelected(event) {
    this.AccountID = event.id;
    this.mappedAccountName = event.name;
    this.isEdit = false;
    this.isChangeAccount = false;
  }

  deleteAccount() {
    this.AccountID = null;
    this.mappedAccountName = null;
  }

  async getMappedAccount(val?) {
    const accountResponse = await this.accountsService.getAccount(this.device.AccountID, this.clientId, 'View').toPromise();
    if (accountResponse) {
      this.mappedAccountName = accountResponse.Name;
    }
  }

  getIpNetwork() {
    this.prefferedAccessIPList = [];
    this.devicesService.getDevice(this.deviceValue.deviceID, this.deviceValue.clientID, 'Edit')
      .subscribe(response => {
        if (response) {
          response.Dropdowns.filter(y => {
            if (y.PrefferedAccessIPList)
              y.PrefferedAccessIPList.filter(x => {
                this.prefferedAccessIPList.push({ label: x.ip, value: +x.IpID });
              });

          });
          this.showHideIPNetwork = true;
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  addQRCode(event, form) {
    this.uploadQRCodeResponse = "";
    const fileList = event.files;
    this.form = form;
    for (let i = 0; i < fileList.length; i++) {
      this.uploadedQRCodeFiles.push(fileList[i].name);
      this.formData = new FormData();
      this.formData.append('file', fileList[i], fileList[i].name);
    }
    setTimeout(() => {
      this.uploadQRCode();
    }, 1000);
  }

  uploadQRCode() {
    this.uploadQRCodeResponse = "";
    this.loader.show();
    this.devicesService.uploadQRCode(this.formData, this.clientId, this.deviceValue.deviceID).subscribe(response => {
      if (response) {
        if (response.Status === true) {
          this.uploadedQRCodeFiles = [];
          this._emitter.emit();
          this.is_2fa_qr_code_available = true;
        } else if (response.Status === false) {
          this.toastr.error(response.Message, '', {
            enableHtml: true
          });
        } else {
          this.toastr.error(this.translate.instant('langUploadFailed'));
          console.log('response: ', response);
        }
      } else
        this.toastr.error(this.translate.instant('langUploadFailed'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langUploadFailed'));
      this.loader.hide();
    });
  }

  public async removeQRCode() {
    this.isConfirmation = true;
    this.confirmationMessage = this.translate.instant('langConfirmRemoveQRCode');
    this.confirmationMessageHeader = this.translate.instant('langRemoveQRCode');
    this.confirmationId = this.deviceValue.deviceID;
    this.confirmationType = 'Remove2FAQACode';
  }

  private confirmRemove2FAQACode() {
    this.devicesService.DeleteDeviceQRCode(this.deviceValue.deviceID).subscribe(response => {
      if (response && (response.Status === 'true' || response.Status == true)) {
        this.otpCode = ''
        this.toastr.success(this.translate.instant('langQRCodeRemoveSuccess'));
        this.closeConfirmation();
        this.is_2fa_qr_code_available = false;
        this._emitter.emit();
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDeleteQR'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeleteQR'));
      throw error;
    });
  }

  onOtpCodeChange() {
    if (this.otpCode && this.otpCode.length > 0) {
      this.otpCodeLengthError = false;
    }
    else {
      this.otpCodeLengthError = true;
    }
  }

  /**
   * Updates the internal state of the 2FA upload process.
   * 
   * @param step is the step to update
   */
  updateQrCodeStep(step: 'prompt' | 'image' | 'secret') {
    setTimeout(() => {
      const chooseButton = document.querySelector('.object-file-upload .ui-fileupload-buttonbar .ui-fileupload-choose').firstChild as HTMLInputElement;
      chooseButton.click();
    })
    this.qrCodeStep = step;
  }

  showNote(note) {
    $("#txtDeviceCredentialNote").remove();
    var self = this;

    Swal.fire({
      icon: 'info',
      title: this.translate.instant('langCredentialNotes'),
      html: "<textarea style='height:70px !important' id='txtDeviceCredentialNote' rows=3 class='form-control'>" + self.credentialNotes + "</textarea>",
      confirmButtonText: 'Ok',
    }).then((result) => {
      self.credentialNotes = $("#txtDeviceCredentialNote").val().toString();
    })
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
                self.sharedService.submitPasswordAccessReason(reason, self.deviceValue.deviceID, 'Device')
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
    this.newPassword = response["Error"] ? '' : response["Password"];
    if (this.newPassword != '') {
      this.checkPawned = true;
    } else
      this.checkPawned = false;
    this.isEditUsernamePassword = true;
    this.loader.hide();
  }

  getCabinetByFacilityList() {
    this.devicesService.getCabinetByFacilityList(this.device.FacilityID, this.clientId).subscribe(response => {
      if (response) {
        this.cabinets = [];
        response.filter(x => {
          if (x.FacilityCabinets.length > 0) {
            x.FacilityCabinets.filter(y => {
              var siteID = y.SiteID ? y.SiteID : y['C.SiteID'];
              this.cabinets.push({
                label: y.Name, value: siteID
              });
            });
          }
        });
      }
    }, error => {
      console.log('error', error);
    });
  }

  changeFacility() {
    this.device.CabinetID = '';
    this.getCabinetByFacilityList();
  }


  getOSVersionList() {
    this.devicesService.getOSVersionList(this.device.os).subscribe(response => {
      if (response) {
        this.searchResultVersions = [];
        response.DeviceOSVersionByOSs.filter(y => {
          this.searchResultVersions.push({ label: y.VersionName, value: y.Version });
        });
      }
    }, error => {
      console.log('error', error);
    });
  }

  changeOS() {
    this.device.Version = '';
    this.getOSVersionList();
  }

  updateExpirationValue(exipireNotifObj) {
    if (exipireNotifObj) {
      this.exipireNotifValue = exipireNotifObj.label;
      this.newExpiringFrequency = exipireNotifObj.value;
    }
  }

  showHideNetworkInterfaceTab() {
    try {
      var networkInterfaceTab = this.device.Tabs.find((tab) => tab.TabName == 'Network Interfaces');
      if (networkInterfaceTab) {
        if (this.networkInterfaces.NetworkInterfaces.length > 0)
          networkInterfaceTab['show'] = true;
        else
          networkInterfaceTab['show'] = false;
      }
    }
    catch {
    }
  }

  closeAddEditModalFromDevice() {
    this.addEditConfigModal.editModal = true;
    this.loader.show();
   this.getDevice(this.deviceValue.deviceID, this.deviceValue.clientID,true);
  }

  valueChange() {
    this.devicesService.getSubnetID(this.deviceValue.clientID, this.ipAddress).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      var isIPNetwork = this.ipNetworkNew.find((ip) => ip.value == response['SubnetID']);
      if (isIPNetwork)
        this.IPID = isIPNetwork.value;
    }, error => {
      this.toastr.error(this.translate.instant('langErrorGettingSubnetIPAddress'));
      throw error;
    });
  }

  toggelPinOnTop(notes) {
    this.loader.show();
    var pinOnTop = !notes.PinOnTop;
    this.sharedService.AddPinOnTopToNote('Device', notes.NoteID, this.deviceValue.deviceID, pinOnTop)
      .subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langSuccess'));
            this.detailedNotes.map(x => {
              if (x.NoteID == notes.NoteID) {
                if (pinOnTop)
                  x.PinOnTop = true;
                else
                  x.PinOnTop = false;
              }
              else
                x.PinOnTop = false;
            });


            this.detailedNotes = this.detailedNotes.sort(function (a, b) {
              return !(a.PinOnTop ^ b.PinOnTop) ? 0 : a.PinOnTop ? -1 : 1
            });

          } else {
            this.toastr.error(this.translate.instant('langErrorSubmitPinToTheTop'));
          }
          this.loader.hide();
        }
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
        this.toastr.error(this.translate.instant('langErrorSubmitPinToTheTop'));
      });
  }

  copyGeneratedPasswordToClipboard(value: string) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langCopyToClipBoard'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileCopied'));
  }

  ignoreInheritedCompanyGlobalBlockACLs(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    this.sharedService.ignoreGlobalBlock('Device', this.deviceValue.deviceID, val).subscribe(response => {
      if (response.Save == 'Success') {
        this.toastr.success(this.translate.instant('langIgnorInheritedCompanyGlobalBlockACLS'));
      } else
        this.toastr.error(this.translate.instant('langErrorWhileApplyIgnorInheritedCompanyGlobalBlockACLS'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileApplyIgnorInheritedCompanyGlobalBlockACLS'));
      this.loader.hide();
    });
  }
  
  ignoreInheritedCompanyGlobalAllowACLs(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    this.sharedService.ignoreGlobalAllow('Device', this.deviceValue.deviceID, val).subscribe(response => {
      if (response.Save == 'Success') {
        this.toastr.success(this.translate.instant('langIgnorInheritedCompanyGlobalAllowACLS'));
      } else
        this.toastr.error(this.translate.instant('langErrorWhileApplyIgnorInheritedCompanyGlobalAllowACLS'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileApplyIgnorInheritedCompanyGlobalAllowACLS'));
      this.loader.hide();
    });
  }

  twoFARecoveryCodesView() {
    this.devicesService.getTwoFARecoveryCodes(this.device.DeviceID).subscribe(response => {
      if (response && response.Success) {
        this.twoFARecoveryCodes = response.Message;
        this.isTwoFARecoveryCodes = true;
      }
      else {
        this.twoFARecoveryCodes = null;
        this.isTwoFARecoveryCodes = false;
        this.toastr.success(response.Message);
      }
    });
  }

  twoFARecoveryCodesRemove() {
    this.devicesService.deleteTwoFARecoveryCodes(this.device.DeviceID).subscribe(response => {
      if (response && response.Status) {
        this.twoFARecoveryCodes = null;
        this.isTwoFARecoveryCodes = false;
        this.toastr.success(this.translate.instant('lang2faRecoveryCodesDeletedSucces'));
      }
    });
  }


  public addImage(event): void {
    this.loader.show();
    const fileList = event.event.files;
    this.form = event.form;
    for (let i = 0; i < fileList.length; i++) {
      const url = `&ClientID=${this.deviceValue.clientID}&Type=Device&ID=${this.deviceValue.deviceID}`;
      const formData: FormData = new FormData();
      formData.append('file', fileList[i], fileList[i].name);
      this.sharedService.addFile(url, formData).subscribe(response => {
        if (response) {
          if (response.Error) {
            this.toastr.error(response.Error);
          } else {
            this.uploadedFiles.push(fileList[i].name);
            this.toastr.success(this.translate.instant('langImageUploadSuccess'));
            this.device.FileDeleted = false;
            this.device.ImageName = fileList[i].name;
            this.isUpload = false;
          }
        } else {
          this.toastr.error(this.translate.instant('langImageUploadFailed'));
        }

        this.loader.hide();
      }, error => {
        this.toastr.error(this.translate.instant('langImageUploadFailed'));
        this.loader.hide();
      });
    }
    if (!fileList.length) {
      this.loader.hide();
    }
  }

  deleteFile(record) {
    this.loader.show();
    this.sharedService.deleteImage('Device', record.DeviceID, record.ClientID)
      .subscribe(response => {
        if (response.Status == 'File Deleted') {
          this.device.FileDeleted = true;
          this.device.ImageNameRecover = this.device.ImageName
          this.device.ImageName = '';
          this.toastr.success(this.translate.instant('langImageDeleteSuccess')); this
        } else {
          this.toastr.error(this.translate.instant('langDeletingImageError'));
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        throw error;
      });
  }

  recoverFile(record) {
    this.loader.show();
    this.sharedService.recoverImage('Device', record.DeviceID, record.ClientID)
      .subscribe(response => {
        if (response.Status == 'File Recovered') {
          this.device.FileDeleted = false;
          this.device.ImageName = this.device.ImageNameRecover;
          this.toastr.success(this.translate.instant('langRecoverImageSuccess'));
        } else {
          this.toastr.error(this.translate.instant('langRecoveringImageError'));
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        throw error;
      });
  }

  removeBellControlCharacter(inputString: string): string {
    const bellChar = String.fromCharCode(7); // Get the Bell control character
    return inputString.replace(new RegExp(bellChar, 'g'), ''); // Use a regular expression to replace all occurrences
  }

  getAssignedConfiguration(tab: any) {
    this.loader.show();
    this.sharedService.getAssignedConfiguration(this.deviceValue.deviceID, this.deviceValue.clientID, 'Edit')
      .subscribe(response => {
        if (response) {
          this.ConfigurationValue = response;
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
        this.loading = false;
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  public updateConfig(config: any, isForceUpdate=false,indexOfConfig?): void {
    this.loader.show();
    this.devicesService.updateConfig(config.ConfigObjectID, this.deviceValue.deviceID, config.ClientID, isForceUpdate).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.indexOfConfig = '';
      if (response.Update === 'Success') {
        this.closeConfirmation();
        this.toastr.success(this.translate.instant('langConfigUpdateSuccess'));
      }
      else if (response.Warning) {
        this.confirmUpdateConfig(response.Warning, config, indexOfConfig);
      }
      else {
        this.toastr.error(this.translate.instant('langUpdatingConfError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langUpdatingConfError'));
      throw error;
    });
  }

  getCheckedValue(record) {
    if (record.Checked == "false" || record.Checked == "False" || record.Checked == false)
      return false;
    else
      return true;
  }

  confirmUpdateConfig(warning, config, indexOfConfig) {
    this.isConfirmation = true;
    this.confirmationMessage = warning;
    this.confirmationMessageHeader = 'If you confirm below then listed device will be removed from this configuration';
    this.confirmationId = config.ConfigObjectID;
    this.confirmationType = 'updateConfig';
    this.configObject = config;
    this.indexOfConfig = indexOfConfig;
  }

  checkUsernameValid() {
    const isUsernameValid = /^[^\s].*[^\s]$/.test(this.newUserName);
    if (!isUsernameValid)
      this.spaceNotAllow = true;
    else
      this.spaceNotAllow = false;
  }

  getPinNote(notes) {
    return (notes && notes.PinOnTop == true) ? 'Unpin from Top' : 'Pin To Top';
  }

  get ipDescription() {
    return this.isNetworkInterface ? this.ipDescriptionNetworkInterface : this.ipDescriptionTrunkPorts;
  }

  get SubnetID() {
    return this.isNetworkInterface ? this.SubnetIDNetworkInterface : this.SubnetIDTrunkPorts;
  }

  showToastrForInterface(isAdd: boolean) {
    if (isAdd) {
      if (this.isNetworkInterface) {
        this.toastr.success(this.translate.instant('langNetworkInterfaceAddedSuccess'));
      } else {
        this.toastr.success(this.translate.instant('langTrunkPortAddedSuccess'));
      }
    } else {
      if (this.isNetworkInterface) {
        this.toastr.success(this.translate.instant('langNetworkInterfaceDeletedSuccess'));
      } else {
        this.toastr.success(this.translate.instant('langTrunkPortDeletedSuccess'));
      }
    }
  }

  getCabinatBySite() {
    this.device.CabinetID = 0;
    this.devicesService.getCabinetListBySite(this.device.SiteID, this.clientId).subscribe(response => {
      if (response) {
        this.cabinets = [];
        response.filter(x => {
          if (x.SiteCabinets.length > 0) {
            x.SiteCabinets.filter(y => {
              this.cabinets.push({ label: y.Name, value: +y.SiteID });
            });
          }
        });
      }
    }, error => {
      console.log('error', error);
    });
  }

  onContactChange(contact) {
    if (contact?.id && contact?.name) {
      this.device.ContactID = contact.id;
      this.device.ContactName = contact.name;
    } else {
      this.device.ContactID = null;
      this.device.ContactName = null;
    }
  }

  onSiteChange(site) {
     if (site?.id && site?.name) {
       this.device.SiteID = site.id;
       this.device.SiteName = site.name;
       this.changeCompanySite(); 
       this.getCabinatBySite();
     } else {
       this.device.SiteID = null;
       this.device.SiteName = null;
     }
   }

   onSecondarySiteChange(site) {
    if (site?.id && site?.name) {
      this.device.SiteTwoID = site.id;
      this.device.SiteTWoName = site.name;
    } else {
      this.device.SiteTwoID = null;
      this.device.SiteTWoName = null;
    }
  }

   onIpNetworkChange(ip) {
    if (ip?.id) {
      this.IPID = ip.id;
      this.ipFormHasChanged = true;
    } else {
      this.IPID = null;
    }
  }

  onDefaultGWChange(gw) {
    if (gw?.id) {
      this.defaultGWTypeId = gw.id;
    } else {
      this.defaultGWTypeId = null;
    }
  }

  onSelectedSecondaryCompanyChange(event: any) {
    if (event) {
      this.selectcompany(event, 1, true);
    } else {
      this.clearCompany(true);
    }
    this.onSecondarySiteChange(null);
  }
}

