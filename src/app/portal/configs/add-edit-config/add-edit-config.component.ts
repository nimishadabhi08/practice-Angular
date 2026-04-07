import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfigsService } from './../configs.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { EditConfigRelationshipModalComponent } from './edit-configs-reationships/edit-configs-relationship.component';
import { KEYS } from '../../../services/keys';
import { AppConfig } from './../../../app.config';
import { SharedService } from '../../../shared/shared.service';
import { Utilities } from './../../../services/utilities';
import { ToastrService } from 'ngx-toastr';
import { AddFilesModalComponent } from '../../../shared/add-files/add-files.component';
import { ListFilesModalComponent } from '../../../shared/list-files/list-files.component';
import { HttpClient } from '@angular/common/http';
import { timer, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../base-classes/portal-edit-base';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';
import { PrimeOption } from '../../../shared/models/prime-option.model';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { Tab } from '../../../shared/models/tab.model';
import { ParsingUtils } from '../../utils/parsing.utils';
import { TranslateService } from '@ngx-translate/core';
import { ExpirationNotificationComponent } from '../../../shared/expiration-notification/expiration-notification.component';
import { DuoAuthComponent } from '../../../shared/duo-auth/duo-auth.component';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import Swal from 'sweetalert2';
import base32Encode from 'base32-encode';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';
declare let moment: any;

@Component({
  selector: 'add-edit-config',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-config.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddEditConfigModal extends PortalEditBase implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'config-edit';
  @ViewChild('addEditConfigModal', { static: true }) public addEditConfigModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditConfigRelationshipModalComponent;
  @ViewChild('addFilesModal', { static: true }) addFilesModal: AddFilesModalComponent;
  @ViewChild('listFilesModal', { static: true }) listFilesModal: ListFilesModalComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @Output() _refreshSelectedCompanyGlobally: EventEmitter<any> = new EventEmitter();
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild('expirationModal', { static: true }) expirationModal: ExpirationNotificationComponent;
  @Output() closeAddEditModalFromDevice: EventEmitter<any> = new EventEmitter<any>()
  @Output() _emitterForPagination: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  @ViewChild('devicesEntitySearch') devicesEntitySearch: EntitySearchBarComponent;
  moment = moment;
  config: any;
  configValue: any;
  clientId: any;
  loading: boolean = false;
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
  credentialValue: any;
  credentialType: any[] = [];
  errorhtml: any = '';
  interactions: any[] = [];
  relationshipAdd: any;
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  company: any;
  current_user: any;
  modal: any;
  accessLevel: number = 0;
  clientIDChanged: boolean = false;
  page: string;
  userGroupGeneral: any[] = [];
  userGroupEdit: any[] = [];
  userGroupDelete: any[] = [];
  editModal: boolean = false;
  credentialsAdd: any;
  devices: any[] = [];
  configValueType: any[] = [];
  userList: any[] = [];
  templateTabs: any;
  nameLength: boolean = false;
  isSearchCompany: boolean = false;
  isCompanySearchAll: boolean = true;
  selectedRelation: any;
  searchResult: any[] = [];
  searchValue: any;
  objectClientId: string = '';
  isSearch: boolean = false;
  newConfigType: string = '';
  descLength: boolean = true;
  isAddConfigType: boolean = false;
  groupsList: any[] = [];
  usersList: any[] = [];
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  fileLists: boolean = false;
  note: string = '';
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  securityInfo: any;
  services: any;
  isApplyAll: boolean = false;
  selectUserGeneral: any = undefined;
  selectGroupGeneral: any = undefined;
  selectUserEdit: any = undefined;
  selectGroupEdit: any = undefined;
  selectUserDelete: any = undefined;
  selectGroupDelete: any = undefined;
  isUserGeneral: boolean = false;
  isUserEdit: boolean = false;
  isUserDelete: boolean = false;
  isRelationshipSearch: boolean = false;
  objectList: any;
  uploadFile: boolean = false;
  accountLink: any;
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  newType: boolean = false;
  descriptionLength: boolean = false;
  pathLength: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  overwriteExistingFiles: boolean = true;
  emptyRelationships: boolean;
  saving: boolean = false;

  // Draft related variables
  draftTimeString: string = '';
  draftTime: number;
  notes: string;
  draftExists: boolean;
  discardDraftText: string;
  accessDeniedResponse: any = null;
  assignedContacts: PrimeOption[];
  public companySearchResult: any[] = [];
  public selectedRelationshipCompany: string;
  public selectedRelationshipCompanyName: string;
  activeTabId: any;
  vendorsList: any[] = [];
  companySites: any[] = [];
  isAddVendor: boolean = false;
  newVendor: any;
  newUserName: string = '';
  newPassword: string = '';
  credentialNotes: string = '';
  isEditUsernamePassword: boolean = false;
  clearMessage: boolean = false;
  showpassword: boolean = false;
  checkPawned: boolean = false;
  isTwoFARecoveryCodes: boolean = false;
  secretEncodeType: string = "base32";
  twoFARecoveryCodes: any;
  is_2fa_qr_code_available: boolean = false;
  qrCodeStep: 'prompt' | 'image' | 'secret';
  otpCode = '';
  uploadedQRCodeFiles: any[] = [];
  formData: FormData;
  uploadQRCodeResponse: string = "";
  allDevicesShow: boolean = false;
  form: any;
  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected configsService: ConfigsService,
    private sidebarService: SidebarService,
    private _config: AppConfig,
    private sharedService: SharedService,
    protected utilities: Utilities,
    private toastr: ToastrService,
    private http: HttpClient,
    private _dateFormatService: DateFormatService,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private helpers: Helpers,
    private cdref: ChangeDetectorRef
  ) {
    super(modals);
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

    this.configValue = {
      ciName: '',
      ClientID: 0,
      Expires: undefined,
      InstallDate: undefined
    };

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.setCredentialAddModel();
    this.config = _config.getConfig();
  }

  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  ngOnInit(): void {
    this.handleDraftInterval();
    this.addEditConfigModal.onHidden.subscribe(() => {
      if (this.siteEntitySearch) {
        this.siteEntitySearch.resetSearch();
      }
      if (this.devicesEntitySearch) {
        this.devicesEntitySearch.resetSearch();
      }
    });
  }

  ngOnDestroy() {
    this.disconnectObserver();
  }

  select2Changed = (event) => { };

  show(config: any, paginationObject?): void {
    this.reset();
    this.loader.show();
    if (config.clientID == undefined) {
      config["clientID"] = config.ClientID;
    }
    this.config = config;
    this.clientId = config.clientID;
    this.page = config.page;
    this.getDateTimeFormat();
    this.template = config.template;
    this.paginationObject = paginationObject;
    if (this.template) {
      this.templateTab(this.template.TabID);
    }
    this.isEditUsernamePassword = false;
    this.getConfig(config.configID, config.clientID);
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

  setCredentialAddModel(val?) {
    if (val) {
      this.credentialValue = val;
    }

    this.credentialsAdd = {
      Type: '0',
      Description: '',
      Url: '',
      Username: '',
      Password: '',
      ItemID: '',
      ItemType: 'ConfigObject'
    };
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();

      });
  }

  getConfig(configID, clientID) {
    this.configsService.getConfig(configID, clientID, 'Edit')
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
          } else {
            this.loadDate = true;
            this.configValue = response;
          
            this.configValue.ciDescription = this.usescapeHTML(this.configValue.ciDescription);
            this.companySites = [];
            this.setCustomExpireNotification(response,'Config');
            this.oldType = response.ConfigObjectTypeID;
            this.oldClientId = response.ClientID;

            if (this.configValue.ContactID) {
              this.configValue.ContactID = this.configValue.ContactID.toString();
            }


            if (this.configValue.CINotes == '' || this.configValue.CINotes == 'null' || this.configValue.CINotes == null)
              this.isNoteThere = false
            else
              this.isNoteThere = true

            if (this.configValue.NotesDraft) {
              this.draftExists = true;
              this.notes = this.configValue.NotesDraft.DraftNotes;
              this.discardDraftText = this.sharedService.getDiscardDraftText(this.configValue.NotesDraft.DraftUserName, this.configValue.NotesDraft.DraftDateTime);
            } else {
              this.draftExists = false;
              this.notes = this.configValue.CINotes;
            }


            if (response.hasOwnProperty("Warning") && response.Warning) {
              this.toastr.warning(response.Warning, '', {
                timeOut: 4000,
                enableHtml: true
              });
            }

            this.configValue.CompanyName = this.configValue.ClientName;
            this.selectedRelationshipCompany = this.configValue.ClientName ? this.configValue.ClientName : '';
            this.selectedRelationshipCompanyName = this.configValue.ClientName;
            this.objectClientId = this.configValue.ClientID;
            if (this.configValue.Description == null)
              this.configValue.Description = '';
            this.configValue.FollowUpDate = this.configValue.FollowUpDate ? new Date(this.configValue.FollowUpDate) : undefined;
            this.configValue.ExpireDate = this.configValue.ExpireDate ? new Date(this.configValue.ExpireDate) : undefined;
            this.configValue.InstallDate = this.configValue.InstallDate ? new Date(this.configValue.InstallDate) : undefined;

            // if (this.configValue.ExpireDate == undefined) {
            //   this.configValue.ExpireDate = new Date();
            // }

            // if (this.configValue.InstallDate == undefined) {
            //   this.configValue.InstallDate = new Date();
            // }

            // if (this.configValue.FollowUpDate == undefined) {
            //   this.configValue.FollowUpDate = new Date();
            // }
            this.devices = [];
            this.vendorsList = [];
            this.configValue.Dropdowns.filter(y => {
              if (y.AssignedContacts)
                y.AssignedContacts.filter(c => {
                  this.assignedContacts.push({ label: c.FullName, value: c.ContactID });
                });
              if (y.ConfigObjectTypes)
                y.ConfigObjectTypes.filter(x => {
                  this.configValueType.push({ label: x.citName, value: +x.ConfigObjectTypeID });
                });
              if (y.Devices)
                y.Devices.filter(x => {
                  this.devices.push({ label: x.Name, value: +x.DeviceID });
                });
              if (y.Users)
                y.Users.filter(x => {
                  this.userList.push({ label: x.User, value: +x.UserID });
                });
              if (y.Vendors)
                y.Vendors.filter(x => {
                  this.vendorsList.push({ label: x.Vendor, value: x.VendorID });
                });
              if (y.SiteID)
                y.SiteID.filter(x => {
                  this.companySites.push({ label: x.Name, value: +x.SiteID });
                });

            });
            this.configValue.Expires = this.configValue.Expires ? this.sharedService.convertDate(this.configValue.Expires) : '';
            // this.configValue.FollowUpDate = this.configValue.FollowUpDate ? this.sharedService.convertDate(this.configValue.FollowUpDate) : '';
            this.configValue.CINotes = this.configValue.CINotes == 'null' ? '' : this.configValue.CINotes;
            // this.configValue.InstallDate = this.configValue.InstallDate ? this.sharedService.convertDate(this.configValue.InstallDate) : '';

            if (document.getElementById('tab-CustomTemplate'))
              document.getElementById('tab-CustomTemplate').className = 'tab-pane';

            this.ShowLessTabs(this.configValue.Tabs, 'Config', this.isNoteThere);

            this.configValue.Tabs.filter(x => {
              this.utilities.setUpActiveTab(x);
            });
            this.templateTabs = this.configValue.Tabs.filter(x => x.TabType == 'Templates');
            this.configValue.Tabs = this.configValue.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');
            this.preloadTabs(this.configValue.Tabs);

            // this.configValue.FollowUpDate = this.configValue.FollowUpDate ? new Date(this.configValue.FollowUpDate) : new Date();
            this.configValue.ExpireDate = this.configValue.ExpireDate ? new Date(this.configValue.ExpireDate) : '';
            this.configValue.InstallDate = this.configValue.InstallDate ? new Date(this.configValue.InstallDate) : '';
            this.addEditConfigModal.show();

            if (this.template) {
              this.templateTabActive();
            }
            
            if (!this.configValue.UsernameExists && !this.configValue.PasswordExists)
              this.isEditUsernamePassword = true;

            //this.sharedService.toogleZoom(false);
            this.CheckPasswordAccess(response, this.current_user);

            this.is_2fa_qr_code_available = this.configValue.is_2fa_qr_code_available;
            this.isTwoFARecoveryCodes = this.configValue.is_2fa_qr_recovery_codes_available ? true : false;
            this.loader.hide();
          }
        }
      }, error => {
        console.log('error: ', error);
        this.toastr.error(error.error.Error.split('.')[0]);
        this.loader.hide();
      });
  }

  change() {
    if (this.configValue.ciName.length == 100) {
      this.nameLength = true;
    } else {
      this.nameLength = false;
    }
  }

  descriptionChange() {
    if (this.configValue.ciDescription.length == 250) {
      this.descriptionLength = true;
    } else {
      this.descriptionLength = false;
    }
  }

  pathChange() {
    if (this.configValue.path.length == 500) {
      this.pathLength = true;
    } else {
      this.pathLength = false;
    }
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
    this.isSearchCompany = true;
    this.selectedRelation = undefined;
    this.sharedService.companySearch(val).subscribe(response => {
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

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  selectcompany(result, val) {
    this.selectedRelation = result;
    switch (val) {
      case 1: this.configValue.ClientName = result.name;
        this.configValue.ClientID = result.clientId;
        this.onSiteChange(null);
        break;
      case 2: // this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        // this.relationshipAdd.icon = result.icon;
        this.configValue.CompanyName = result.name;
        this.objectClientId = result.id;
        this.selectObjectsChanged({ value: this.accountLink })
        break;
      case 3: this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        this.relationshipAdd.icon = result.icon;
        break;
    }
    this.searchResult = [];
    this.companySearchResult = [];
    this.isSearch = false;
    this.searchValue = '';
  }

  clearCompany() {
    this.configValue.ClientName = '';
    this.configValue.ClientID = '';
  }

  changeDesc() {
    if (this.configValue.Description.length == 250) {
      this.descLength = true;
    } else {
      this.descLength = false;
    }
  }

  close(val?) {
    this.isSheetTab = false;
    this.isDrawTab = false;
    if (!this.page) {
      this.closeAddEditModalFromDevice.emit();
      this.closeModal();
    }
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
      this.router.navigate(['app/configurations/' + this.config.ConfigObjectTypeID], { queryParams: { ClientID: this.configValue.ClientID } });
    } else {
      this.router.navigate(['app/configurations/' + this.config.ConfigObjectTypeID], { queryParams: { ClientID: 0 } });
    }
  }
  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/configurations/' + this.configValue.ClientID + '/' + this.config.configID]);
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.config.configID);
    this.editModal = false;
    this._emitterForPagination.emit(this.paginationObject);
    this.addEditConfigModal.hide();
  }
  reloadCurrentRoute() {
    let currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentUrl]);
    });
  }

  saveTab() {
    this.isTab = !this.isTab;
    if (!this.isTab) {
      const regex = new RegExp('\\b' + 'show' + '\\b');
      const tabs = ['Relationships', 'Folders', 'Interaction', 'Credentials', 'Security'];
      for (const tab of tabs) {
        const doc = document.getElementById('tab-' + tab).className;
        if (regex.test(doc)) {
          document.getElementById('tab-General').className = 'tab-pane show active';
          document.getElementById('tabName-General').className = 'nav-link active';
          document.getElementById('tab-' + tab).className = 'tab-pane';
          document.getElementById('tabName-' + tab).className = 'nav-link';
        }
      }
    }
    localStorage.setItem('DisplayAllTabs', this.isTab.toString());
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.config.configID, this.config.clientID, 'ConfigObject').subscribe(response => {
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

  changeState(relation) {
    if (!relation.note || relation.note == '') {
      if (!relation.checked)
        relation.checked = false;
    } else {
      relation.checked = true;
    }

    const relationModal = {
      ClientID: +this.objectClientId,
      Link1ID: this.config.configID,
      Link2ID: +relation.id,
      Link2: this.accountLink,
      Link1: 'ConfigObject',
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

  deleteRelation(relation) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete relationship ?';
    this.confirmationMessageHeader = 'Delete Relationship';
    this.confirmationId = relation.LinkID;
    this.confirmationType = 'Relation';
  }

  editRelation(relation) {
    this.editRelationshipModal.show(relation, this.configValue.ConfigObjectID);
  }

  editRelationConfirm(val) {
    this.relationshipInfo.filter(x => x.LinkID == val.LinkID)[0].Notes = val.Notes;
  }

  addRelation(relationshipAdd) {
    if (this.selectedRelation == undefined) {
      this.toastr.error(this.translate.instant('langSelectItem'));
      return;
    }
    const relationshipApiInfo = {
      ItemID: this.selectedRelation.id,
      ItemType: this.selectedRelation.itemType,
      AccountsType: 'ConfigObject',
      Accounts_id: this.configValue.ConfigObjectID,
      Notes: relationshipAdd.relationshipNote

    };
    this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {
      if (response && response.Save == "Success") {
        this.toastr.success(this.translate.instant('langRelationshipAdded'));
        this.isAddRelationShip = false;
        const link = {
          Notes: relationshipAdd.relationshipNote,
          link: 'ConfigObject',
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
      }
      else {
        this.toastr.error(response.Error);
      }

    }, error => {
      console.log('error', error);
    });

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

  getselectAllObjectsList(): SelectOptionData[] {
    return data.selectAllObjects;
  }

  options() {
      var options = this.utilities.options(this.config, this.configValue.ConfigObjectID, 'ConfigObject');
      return options;
  }

  notebit(event) {
    this.configValue.NoteBit = !this.configValue.NoteBit;
  }

  onNoteChange(note: string) {
    console.log(note);
    this.note = note;
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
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

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
      case 'Remove2FAQACode': this.confirmRemove2FAQACode(); break;
    }
  }

  getInteractionsForConfig(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.config.configID, 'ConfigObject', this.config.clientID)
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
    this.configValue.FollowUpDate = date;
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

  addIntraction(userid, selectedDate, notes) {
    const list = this.userList.filter(x => x.value == userid);
    this.interactions.push({
      Name: list[0].label,
      SubmitDate: selectedDate,
      Note: notes
    });
  }

  getCredentials(tab: any) {
    this.credentialType = [];
    this.sharedService.getCredentials(this.config.configID, 'ConfigObject', this.config.clientID)
      .subscribe(response => {
        this.credentialValue = response;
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
        this.credentialType.push({ label: 'Add New Type', value: '' });
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getSecurity(tab: any) {
    this.loader.show();
    this.configsService.getSecurity(this.config.configID, this.config.clientID).subscribe(response => {
      if (response) {
        this.securityInfo = response;
        this.usersList = [{ label: 'Select User', value: undefined }];
        this.groupsList = [{ label: 'Select Group', value: undefined }];
        this.securityInfo.Users.filter(x => {
          this.usersList.push({ label: x.UserFullName, value: x.UserID });
        });
        this.securityInfo.Groups.filter(x => {
          this.groupsList.push({ label: x.GroupName, value: x.GroupID });
        });
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
      this.loading = false;
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getServices(tab: any) {
    this.loader.show();
    this.configsService.getServices(this.config.configID, true).subscribe(response => {
      if (response) {
        this.services = response;
        this.saveLoadedTab(tab.TabName);
      }

      this.loader.hide();
    }, error => {
      console.log('error: ', error);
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
    this.sharedService.changeACL('ConfigObject', this.config.configID, ACLID, allow).subscribe(response => {
      if (response.Save == 'Success') {
        this.toastr.success(this.translate.instant('langPermissionChangedSuccess'));
      } else
        this.toastr.error(this.translate.instant('langPermissionChangeFailed'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langPermissionChangeFailed'));
      this.loader.hide();
    });
  }

  deleteACL(section, ACLID, ACLEditID, ACLDeleteID) {
    this.loader.show();
    this.sharedService.deleteACL('ConfigObject', this.config.configID, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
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
        this.loader.hide();
      }
    }, error => {
      this.toastr.error(this.translate.instant('langACLDeleteFailed'));
      this.loader.hide();
    });
  }

  applyToAll(event) {
    this.isApplyAll = true;
    if (event) {
      this.isConfirmation = true;
      this.confirmationMessage = 'The above will replace existing ACLs for all Accounts. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all accounts';
      this.confirmationId = this.config.configID;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  confirmApplyToAll(val) {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('ConfigObject', this.config.configID, this.config.clientID).subscribe(response => {
        if (response) {
          if (response.Save == 'Success') {
            this.toastr.success(this.translate.instant('langSuccess'));
          } else
            this.toastr.error(this.translate.instant('langErrorWhileApplySettingToAcc'));
        }
        this.loader.hide();
        this.closeConfirmation();
      }, error => {
        this.toastr.error(this.translate.instant('langErrorWhileApplySettingToAcc'));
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
    this.sharedService.blockUsers('ConfigObject', this.config.configID, val).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langUsers') + " " + msg + " " + this.translate.instant('langSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langUsers') + " " + msg + " " + this.translate.instant('langFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langUsers') + " " + msg + " " + this.translate.instant('langFailed'));
      this.loader.hide();
    });
  }

  blockClient(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.blockClient('ConfigObject', this.config.configID, val).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langCompanies') + " " + msg + " " + this.translate.instant('langSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langCompanies') + " " + msg + " " + this.translate.instant('langFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langCompanies') + " " + msg + " " + this.translate.instant('langFailed'));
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
    this.configsService.addUser(this.config.configID, section, userId).subscribe(response => {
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
    this.configsService.addGroup(this.config.configID, section, groupId).subscribe(response => {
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

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  async onSubmit(val?) {
    const validationResponse = this.validateRequiredFields();
    if (!validationResponse.isValid) {
      this.toastr.error(this.translate.instant('langPleaseReview') + ':' + validationResponse.summary, '', { enableHtml: true });
      return;
    }


    var checkRelationValue = this.checkRelationAdded(this.relationshipInfo, this.selectedRelation);
    if (checkRelationValue) {
      this.toastr.error(this.translate.instant('langAddRelationshipSaveOrNot'));
      return;
    }

    if (!this.configValue.ciName) {
      this.toastr.error(this.translate.instant('langProvideObjectName'), '');
      return;
    }

    if (this.nameLength) {
      this.toastr.error(this.translate.instant('langConfigName100Char'), "");
      return;
    }

    if (this.pathLength) {
      this.toastr.error(this.translate.instant('langURLMustLessThan500Char'), "");
      return;
    }

    if (this.descriptionLength) {
      this.toastr.error(this.translate.instant('langDescription250Char'), "");
      return;
    }

    if (this.configValue.ClientID === 0 || this.configValue.ClientID === '0' || this.configValue.ClientID === '') {
      this.toastr.error(this.translate.instant('langCompanyFieldIsRequired'));
      return;
    }

    localStorage.setItem('isError', 'true');
    const templateTabData: any = this.getTemplatesData();

    if (templateTabData) {

      var resNote = null;
      await this.confirmNotesDraft(this.draftExists, this.notes, this.configValue.Notes).then((res) => {
        resNote = res;
        if (resNote.save_draft == false) {
          this.saveNoteDraft(false);
        }
      });

      this.loader.show();
      this.saving = true;

      this.configValue.ContactID = this.configValue.ContactID == null ? '' : this.configValue.ContactID;
     
      var expireDate = this.configValue.ExpireDate ? this.sharedService.convertDate(this.configValue.ExpireDate) : '';
      var installDate = this.configValue.InstallDate ? this.sharedService.convertDate(this.configValue.InstallDate) : '';

      let FollowUpDate = this.configValue.FollowUpDate ? new Date(this.configValue.FollowUpDate) : '';
      this.configValue.SiteID = (this.configValue.SiteID == 0 || this.configValue.SiteID == null || this.configValue.SiteID == 'null')
        ? ''
        : this.configValue.SiteID;
      if (FollowUpDate)
        FollowUpDate = this.sharedService.convertDate(FollowUpDate);

      const configValueKeys = Object.keys(this.configValue);
      for (const key of configValueKeys) {
        if (this.configValue[key] === null || this.configValue[key] == 'null') {
          this.configValue[key] = '';
        }
      }

      const saveid = 1;
      const body: any = new URLSearchParams();
      body.set('Method', 'Edit');
      body.set('Table', 'invConfigObjects');
      body.set('TypeID', 'ConfigObjectID');
      body.set('Deleted', 'False');
      body.set('Type', 'ConfigObject');
      if (this.newConfigType) {
        body.set('NewType', this.newConfigType);
      } else {
        body.set('ConfigObjectTypeID', this.configValue.ConfigObjectTypeID);
      }
      body.set('CIname', this.configValue.ciName == null ? '' : this.configValue.ciName);
      body.set('CIDescription', this.configValue.ciDescription == null ? '' : this.configValue.ciDescription);
      body.set('ClientID', this.configValue.ClientID == null ? '' : this.configValue.ClientID);
      body.set('DeviceID', (this.configValue.DeviceID == null || !this.configValue.DeviceID) ? '' : this.configValue.DeviceID);
      body.set('installdate', installDate == null ? '' : installDate);
      body.set('expiredate', expireDate == null ? '' : expireDate);

      body.set('Path', this.configValue.path == null ? '' : this.configValue.path);
      if (this.configValue.path) {
        await this.helpers.parseURLMetaData(this.configValue.path).then(function (metaData) {
          body.set('URLMetaData', metaData ? metaData : '');
        })
      }
      else
        body.set('URLMetaData', "");
     
      body.set('LinkClientID', this.configValue.ClientID == null ? '' : this.configValue.ClientID);
      body.set('FolderTypeIDNew', 1);
      body.set('FollowUpBy', this.configValue.FollowUpBy == null ? '' : this.configValue.FollowUpBy);
      body.set('FollowUpDate', FollowUpDate == null ? '' : FollowUpDate);
      body.set('workhistorynote', this.note == null ? '' : this.note);
      body.set('save_draft', resNote.save_draft);

      body.set('sharecontactid', 0);
      body.set('ShareReason', '');
      body.set('UserID', Helpers.getUserID(this.current_user) == null ? '' : Helpers.getUserID(this.current_user));
      body.set('ID', this.configValue.ConfigObjectID == null ? '' : this.configValue.ConfigObjectID);
      body.set('CINotes', (this.notes == null || this.notes == 'null') ? '' : this.notes);
      body.set('NoteBit', this.configValue.NoteBit == null || this.configValue.NoteBit == undefined ? false : this.configValue.NoteBit);
      body.set('ContactID', this.configValue.ContactID);

      body.set('SiteID', this.configValue.SiteID);
      if (this.newVendor) {
        body.set('Vendor', this.newVendor ? this.newVendor : '');
      } else {
        body.set('Vendor', this.configValue.Vendor ? this.configValue.Vendor : '');
      }
      if (this.newExpiringFrequency || (this.ExpiringFrequency || this.ExpiringFrequency == 0)) {
        if (this.newExpiringFrequency==null)
          body.set('ExpiringFrequency', -1);
        else if (this.newExpiringFrequency)
          body.set('ExpiringFrequency', this.newExpiringFrequency);
        else
          body.set('ExpiringFrequency', this.ExpiringFrequency);
      }
      else {
        body.set('ExpiringFrequency', '');
      }

      if (this.isEditUsernamePassword === true) {
        body.set('username', this.newUserName);
        body.set('password', this.newPassword);
      }
      body.set('CredentialNotes', this.credentialNotes);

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
      this.newNotes = this.notes;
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
      //     for (const p of data.data.body.keys()) {
      //       body.set(p, data.data.body.get(p));
      //     }
      //   }
      //   else {
      //     this.loader.hide();
      //     this.saving = false;
      //     Helpers.showRequiredError(data.summary);
      //     return;
      //   }
      // }

      //this.configValue.ExpireDate = expireDate;
      //this.configValue.InstallDate = installDate;

      if (this.services) {
        this.services.Services.filter(x => {
          if (x.selected) {
            body.set(`Service${x.ServiceNameID}`, 'on');
            body.set(`ServiceDescription${x.ServiceNameID}`, `${x.ServiceDescription}`);
          }
        });
      }

      this.configsService.save(saveid, this.configValue.ClientID, body).subscribe(response => {
        if (response && !response.Save && response.Message) {
          this.loader.hide();
          this.saving = false;
          this.toastr.error(response.Message);
        }
        else if (response && !response.Success && response.Message) {
          this.loader.hide();
          this.saving = false;
          this.toastr.error(response.Message);
        }
        else {
          if ((this.oldType != this.configValue.ConfigObjectTypeID) || (this.oldClientId != this.configValue.ClientID)) {
            const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
            this.sidebarService.getLeftMenu(Number(clientId), true);
          }

          this.loader.hide();
          this.modalClose.emit();
          this.saving = false;
          this.toastr.success(this.translate.instant('langConfigSavedSuccess'), null, { positionClass: 'toast-top-left' });

          if (this.configValue && this.configValue.NoteBit || this.configValue.noteBitc)
            this.clearNoteBitLocalStorage("configValue", this.configValue.ConfigObjectID,this.newNotes);

          const clientId = GlobalConstants.clientId;
          if (clientId && Number(GlobalConstants.clientId) !== Number(this.configValue.ClientID)) {
            this.clientIDChanged = true;
            this.sidebarService.getLeftMenu(this.configValue.ClientID);
          }

          if (!this.clientIDChanged) {
            this._emitter.emit();
          }

          if (val) {
            this.close(val);
          }
        }
      }, error => {
        this.loader.hide();
        this.saving = false;
        this.toastr.error(error, null, { positionClass: 'toast-top-left' });
        throw error;
      });
    } else {
      this.loader.hide();
      this.saving = false;
    }
  }

  getTemplatesData() {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.config.configID);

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

  reset() {
    this.configValue = {
      ciName: '',
      ClientID: 0,
      Expires: undefined,
      InstallDate: undefined
    };
    this.assignedContacts = [];
    // this.clearMessage = false;
    this.isSearch = false;
    this.isEditUsernamePassword = false;
    this.isAddRelationShip = false;
    this.isAddConfigType = false;
    this.note = '';
    this.newConfigType = '';
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
     this.showpassword = false;
    // this.clearUsername = false;
    this.objectList = undefined;
    // this.referenceIds = [];
    this.credentialType = [];
    this.isApplyAll = false;

    this.selectUserGeneral = undefined;
    this.selectGroupGeneral = undefined;
    this.selectUserEdit = undefined;
    this.selectGroupEdit = undefined;
    this.selectUserDelete = undefined;
    this.selectGroupDelete = undefined;

    this.nameLength = false;
    this.descriptionLength = false;
    this.pathLength = false;

    localStorage.removeItem('isError');
    this.activeTabId = null;
    this.templateFieldsUpdates = [];
    this.exipireNotifValue = '';
    this.expirationOptions = [];
    this.ExpiringFrequency = '';
    this.isAddVendor = false;
    this.newVendor = '';
    this.newUserName = "";
    this.newPassword = "";
    this.credentialNotes = '';
    this.isAddConfigType = false;
    this.isTwoFARecoveryCodes = false;
    this.twoFARecoveryCodes = '';
    this.otpCode = '';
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
    this.sharedService.ObjectList('ConfigObject', event.value, method, this.config.configID, this.objectClientId)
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

  saveAndClose() {
    this.onSubmit(true);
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
        this.draftTimeString = this.draftTime + ' s';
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

    this.sharedService.saveNoteDraft(this.configValue.ItemType, this.configValue.ConfigObjectID, body).pipe(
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
    this.confirmationId = this.configValue.ConfigObjectID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.configValue.ItemType, this.configValue.ConfigObjectID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.configValue.Notes;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
    });
  }

  showAllDevices() {
    this.allDevicesShow = true;
    /*this.loader.show();
     this.devices = [];
    this.configsService.getAllDevices(this.config.configID, this.config.clientID, 1)
      .subscribe(response => {
        if (response) {
          this.loader.hide();
          this.allDevicesShow = true;
          response.AllDevices.map(x => {
            this.devices.push({ label: x.Name, value: +x.DeviceID });
          })
        }
      }, (error) => {
        this.loader.hide();
      }) */
  }

  onUpload(event: any) {
  }

  isHiddenField(fieldName: string) {
    if (this.configValue && this.configValue.HiddenFields) {
      return this.configValue.HiddenFields.find(f => f.Field === fieldName);
    }
    else {
      return false;
    }
  }

  validateRequiredFields(): { isValid: boolean, summary: string } {
    let valid = true;
    let summary = '';
    if (this.configValue) {
      const requiredFields = this.configValue.RequiredFields;
      for (const f of requiredFields) {
        if (f.Field === 'CIName' && (!this.configValue.ciCIName || this.configValue.ciName.length === 0)) {
          summary += '<br/>&bull; Name is required';
          valid = false;
        }
        if (f.Field === 'ContactID' && (!this.configValue.ContactID || this.configValue.ContactID.length === 0)) {
          summary += '<br/>&bull; Contact is required';
          valid = false;
        }
        if (f.Field === 'DeviceID' && (!this.configValue.DeviceID || this.configValue.DeviceID.length === 0)) {
          summary += '<br/>&bull; Device is required';
          valid = false;
        }
        if (f.Field === 'Path' && (!this.configValue.path || this.configValue.path.length === 0)) {
          summary += '<br/>&bull; Path is required';
          valid = false;
        }
        if (f.Field === 'installdate' && (!this.configValue.InstallDate || this.configValue.InstallDate.length === 0)) {
          summary += '<br/>&bull; Install Date is required';
          valid = false;
        }
        if (f.Field === 'expiredate' && (!this.configValue.ExpireDate || this.configValue.ExpireDate.length === 0)) {
          summary += '<br/>&bull; Expire Date is required';
          valid = false;
        }
        if (f.Field === 'Description' && (!this.configValue.ciDescription || this.configValue.ciDescription.length === 0)) {
          summary += '<br/>&bull; Description is required';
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
    if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractionsForConfig(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Security' && this.shouldLoadTab(tab.TabName))
      this.getSecurity(tab);
    else if (tab.TabName == 'Services' && this.shouldLoadTab(tab.TabName)) {
      this.getServices(tab);
    }
    else if (tab.TabName == 'Sheets')
      this.isSheetTab = true;
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
  }

  /**
   * Preloads all the tabs data without confirmation.
   * 
   * @param tabs is the tabs structure for the object
   */
  preloadTabs(tabs: Tab[]) {
    for (const tab of tabs) {
      if (tab.TabName == 'Interaction')
        this.getInteractionsForConfig(tab);
      else if (tab.TabName == 'Relationships')
        this.getRelationShips(tab);
      else if (tab.TabName == 'Security')
        this.getSecurity(tab);
      else if (tab.TabName == 'Services') {
        this.getServices(tab);
      }
      else if (tab.TabName == 'Credentials')
        this.getCredentials(tab);
    }
  }

  ignoreInheritedCompanyGlobalBlockACLs(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    this.sharedService.ignoreGlobalBlock('ConfigObject', this.config.configID, val).subscribe(response => {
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
    this.sharedService.ignoreGlobalAllow('ConfigObject', this.config.configID, val).subscribe(response => {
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

  onDeviceChange(event) {
    this.sharedService.getDeviceSiteID(event.value).subscribe(response => {
      if (response && response.SiteID) {
        if (response.SiteID != 0)
          this.configValue.SiteID = response.SiteID || null;
          this.configValue.SiteName = response?.SiteName || null;
      }
      else {
        console.log('some error occurs while get device site');
      }
    }, error => {
      console.log('error', error);
    });
  }

  clearUsernamePassword() {
    const userInfo = {
      ConfigObjectID: this.configValue.ConfigObjectID,
      Username: 'DELETED',
      Password: 'DELETED',
      Name: 'ConfigObject'
    };

    this.configsService.clearUsernamepassword(userInfo).subscribe(response => {
      if (response) {
        this.clearMessage = true;
        this.newUserName = "";
        this.newPassword = "";
        this.credentialNotes = "";
        this.configValue.credentialID = null;
        this.isEditUsernamePassword = true;
      }
    }, error => {
      console.log('error', error);
    });
  }
  getUserNamePassword() {
    this.promptCredentialAccessReason().then(
      (val) => {
        this.sharedService.getUsername(this.configValue.credentialID, this.configValue.credentialType).subscribe(response => {
          if (response) {
            this.newUserName = response.Error ? '' : response.UserName;
            // tslint:disable-next-line: no-shadowed-variable
            this.sharedService.getPassword(this.configValue.credentialID, this.configValue.credentialType).subscribe(response => {

              if (response.hasOwnProperty("2FARequired")) {
                if (response.Error) {
                  this.toastr.error(response.Error);
                  this.loader.hide();
                }
                else {
                  if (response["2FAType"] == "DOTP") {
                    this.duoAuthModal.show(this.configValue.credentialID, this.configValue.credentialType, null, response["2FAType"]);
                  }
                  else {
                    // Prompt for 2FA
                    this.prompt2FA(this.configValue.credentialID, this.configValue.credentialType, null, response["2FAType"], this.sharedService).then(
                      (responsePassword) => {
                        if (responsePassword) {
                          this.newPassword = responsePassword["Error"] ? '' : responsePassword["Password"];
                          if (this.newPassword != '') {
                            this.checkPawned = true;
                          } else
                            this.checkPawned = false;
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
                this.isEditUsernamePassword = true;

                this.loader.hide();
              }


            }, error => {
              console.log('error', error);
            });
          }
        }, error => {
          console.log('error', error);
        });
      },
      (err) => {
        if (err)
          this.toastr.error(err);
      }
    );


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
                self.sharedService.submitPasswordAccessReason(reason, self.configValue.ConfigObjectID, 'ConfigObject')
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


  twoFARecoveryCodesView() {
    this.configsService.getTwoFARecoveryCodes(this.configValue.ConfigObjectID).subscribe(response => {
      if (response && response.Success) {
        this.twoFARecoveryCodes = response.Message;
        this.isTwoFARecoveryCodes = true;
      }
      else {
        this.twoFARecoveryCodes = '';
        this.isTwoFARecoveryCodes = false;
        this.toastr.success(response.Message);
      }
    });
  }

  twoFARecoveryCodesRemove() {
    this.configsService.deleteTwoFARecoveryCodes(this.configValue.ConfigObjectID).subscribe(response => {
      if (response && response.Status) {
        this.twoFARecoveryCodes = '';
        this.isTwoFARecoveryCodes = false;
        this.toastr.success(this.translate.instant('lang2faRecoveryCodesDeletedSucces'));
      }
    });
  }


  uploadQRCode() {
    this.uploadQRCodeResponse = "";
    this.loader.show();
    this.configsService.uploadQRCode(this.formData, this.clientId, this.configValue.ConfigObjectID).subscribe(response => {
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
    this.confirmationMessage = 'Are you sure you want to remove 2FA QR Code?';
    this.confirmationMessageHeader = 'Remove 2FA QR Code?';
    this.confirmationId = this.configValue.ConfigObjectID;
    this.confirmationType = 'Remove2FAQACode';
  }

  private confirmRemove2FAQACode() {
    this.configsService.DeleteAccountQRCode(this.configValue.ConfigObjectID).subscribe(response => {
      if (response && (response.Status === 'true' || response.Status == true)) {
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


  applyGeneratePassword(password) {
    this.newPassword = password;
  }



  checkHaveIBeenPawned() {
    var varPasswordSHA1 = "";
    if (this.newPassword == '') {
      this.toastr.error(this.translate.instant('langPleaseEnterSomePassword'));
      return;
    }
    this.configsService.checkHaveIBeenPawned(this.newPassword).subscribe(response => {
      if (response.Status) {
        varPasswordSHA1 = response.SHA1Text;
        this.configsService.pawnedPassword(response.SHA1Text.substring(0, 5)).subscribe(response => {
          this.loader.hide();
        }, error => {
          if (error.error) {
            if (error.error.text) {
              this.configsService.pawnedPassword(varPasswordSHA1.substring(0, 5)).subscribe(response => {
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
  updateQrCodeStep(step: 'prompt' | 'image' | 'secret') {
    setTimeout(() => {
      const chooseButton = document.querySelector('.object-file-upload .ui-fileupload-buttonbar .ui-fileupload-choose').firstChild as HTMLInputElement;
      chooseButton.click();
    })
    this.qrCodeStep = step;
  }

  copyGeneratedPasswordToClipboard(value: string) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langCopyToClipBoard'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileCopied'));
  }

  showNote(note) {
    $("#txConfigObjectCredentialNote").remove();
    var self = this;

    Swal.fire({
      icon: 'info',
      title: this.translate.instant('langCredentialNotes'),
      html: "<textarea style='height:70px !important' id='txConfigObjectCredentialNote' rows=3 class='form-control'>" + self.credentialNotes + "</textarea>",
      confirmButtonText: 'Ok',
    }).then((result) => {
      self.credentialNotes = $("#txConfigObjectCredentialNote").val().toString();
    })
  }

  onSiteChange(site) {
    if (site?.id && site?.name) {
      this.configValue.SiteID = site.id;
      this.configValue.SiteName = site.name;
    } else {
      this.configValue.SiteID = null;
      this.configValue.SiteName = null;
    }
  }

  onDevicesChange(device) {
    if (device?.id && device?.name) {
      this.configValue.DeviceID = device.id;
      this.configValue.DeviceName = device.name;
      this.onDeviceChange({value: this.configValue.DeviceID})
    } else {
      this.configValue.DeviceID = null;
      this.configValue.DeviceName = null;
    }
  }

}
