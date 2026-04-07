import {
  Component,
  HostBinding,
  OnInit,
  ViewChild,
  EventEmitter,
  Output,
  ViewEncapsulation,
  ElementRef,
  HostListener,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountsService } from './../accounts.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { Utilities } from './../../../services/utilities';
import { AppConfig } from './../../../app.config';
import { KEYS } from '../../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { EditRelationshipModalComponent } from './edit-reationships/edit-relationship.component';
import { Subscription, timer } from 'rxjs';
import { Site } from '../models/site-list.model';
import { PrimeOption } from '../../../shared/models/prime-option.model';
import { finalize } from 'rxjs/operators';
import { AddAddressComponent } from '../../../shared/add-address/add-address.component';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../base-classes/portal-edit-base';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { TranslateService } from '@ngx-translate/core';
import { UntypedFormControl } from '@angular/forms';
import { FieldUpdate } from '../../../shared/models/custom-template.model';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { Tab } from '../../../shared/models/tab.model';
import { ParsingUtils } from '../../utils/parsing.utils';
import { readyException } from 'jquery';
import base32Encode from 'base32-encode';
import Swal from 'sweetalert2';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import { ExpirationNotificationComponent } from '../../../shared/expiration-notification/expiration-notification.component';
import { DuoAuthComponent } from '../../../shared/duo-auth/duo-auth.component';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

declare let moment: any;

@Component({
  selector: 'add-edit-account',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-account.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddEditAccountModal extends PortalEditBase implements OnInit, OnDestroy {

  @HostBinding('class') classes = 'account-edit';
  @ViewChild('addEditAccountModal', { static: true }) public addEditAccountModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @Output() removeAddress: EventEmitter<number> = new EventEmitter<number>();
  @ViewChild('addAddressModal', { static: true }) addAddressModal: AddAddressComponent;
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditRelationshipModalComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @ViewChild('otpCodeInput', { static: true }) otpCodeInput: UntypedFormControl;
  @ViewChild('pop') pop;
  @Output() _refreshSelectedCompanyGlobally: EventEmitter<any> = new EventEmitter();
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() _emitterForPagination: EventEmitter<any> = new EventEmitter<any>();

  moment = moment;
  account: any;
  loading: boolean = false;
  config: any;
  relationshipAdd: any;
  modal: any;
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  select2Options: any = {
    theme: 'bootstrap',
    width: '100%',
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
  accountValue: any;
  objectList: any;
  objectMessage: string;
  isTab: boolean = false;
  accessLevel: number = 0;
  credentialValue: any;
  accountType: any[] = [];
  isAddAccountType: boolean = false;
  newAccountType: string;
  isEditUsernamePassword: boolean = false;
  newUserName: string = '';
  newPassword: string = '';
  credentialNotes: string = '';
  address: any[] = [];
  userList: any[] = [];
  displayAddress: boolean = false;
  interactions: any[] = [];
  note: string = '';
  userid: any;
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  nameLength: boolean = false;
  accountLength: boolean = false;
  descLength: boolean = false;
  repersentativeLength: boolean = false;
  teleLength: boolean = false;
  saletelLength: boolean = false;
  wesbiteLength: boolean = false;
  emailAddressLength: boolean = false;
  otpCodeLengthError: boolean = false;
  submitStatus: boolean = false;
  clearUsername: boolean = false;
  showpassword: boolean = false;
  rowGroupMetadata: any;
  searchResult: any[] = [];
  customFieldsInfo: any[] = [];
  current_user: any;
  searchValue: any;
  isSearch: boolean = false;
  templateTabs: any;
  isRelationshipSearch: boolean = false;
  selectedRelation: any;
  selectedRelations: any[] = [];
  newType: boolean = false;
  errorhtml: any = '';
  Fields: any[] = [];
  company: any;
  clientId: any;
  accountLink: any;
  referenceIds: any[] = [];
  clearMessage: boolean = false;
  companyRelation: any;
  credentialType: any[] = [];
  searchResultofCompany: any[] = [];
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectClientId: string = '';
  securityInfo: any;
  userGroupGeneral: any[] = [];
  userGroupEdit: any[] = [];
  userGroupDelete: any[] = [];

  isSearchCompany: boolean = false;
  isCompanySearchAll: boolean = true;
  selectUserGeneral: any = undefined;
  selectGroupGeneral: any = undefined;
  selectUserEdit: any = undefined;
  selectGroupEdit: any = undefined;
  selectUserDelete: any = undefined;
  selectGroupDelete: any = undefined;
  groupsList: any[] = [];
  usersList: any[] = [];
  isUserGeneral: boolean = false;
  isUserEdit: boolean = false;
  isUserDelete: boolean = false;
  isApplyAll: boolean = false;
  isApplySome: boolean = false;
  checkPawned: boolean = false;
  clientIDChanged: boolean = false;
  keyData: any = [];
  editKeyId: any;
  deleteKeyId: any;
  searchPortalResult: any;
  templates: any[] = [];
  templateTabId: number;
  activeTabId: number;
  isTemplateTab: boolean = false;
  editModal: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  siteOptions: PrimeOption[];
  selectedSite: string;
  emptyRelationships: boolean;
  saving: boolean = false;

  // Draft related variables
  draftTimeString: string = '';
  draftTime: number;
  notes: string;
  draftExists: boolean;
  discardDraftText: string;
  public selectedAddressId: any;
  accessDeniedResponse: any = null;

  form: any;
  uploadedQRCodeFiles: any[] = [];
  formData: FormData;
  uploadQRCodeResponse: string = "";
  is_2fa_qr_code_available: boolean = false;
  qrCodeStep: 'prompt' | 'image' | 'secret';
  otpCode = '';
  public companySearchResult: any[] = [];
  public selectedRelationshipCompany: string;
  public selectedRelationshipCompanyName: string;
  page: string;
  devices: any = [];
  secretEncodeType: string = "base32";
  twoFARecoveryCodes: any;
  isTwoFARecoveryCodes: boolean = false;
  WebSite: any;
  spaceNotAllow: boolean = false;
  allDevicesShow: boolean = false;
  assignDevicesList: any = [];
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  @ViewChild('devicesEntitySearch') devicesEntitySearch: EntitySearchBarComponent;
  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private _config: AppConfig,
    public el: ElementRef,
    private storageManager: LocalStoreManager,
    protected accountsService: AccountsService,
    protected utilities: Utilities,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private sidebarService: SidebarService,
    private _dateFormatService: DateFormatService,
    private modals: ModalsService,
    private translate: TranslateService,
    private loader: LoaderService,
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
    };

    this.accountValue = {
      company: ''
    };

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };

    this.config = _config.getConfig();
  }

  ngOnInit(): void {
    this.handleDraftInterval();
    this.addEditAccountModal.onHidden.subscribe(() => {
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

  show(account: any,paginationObject?): void {
    this.reset();
    this.loader.show();
    this.accountValue = account;
    this.clientId = account.clientID;
    this.page = account.page;
    this.paginationObject = paginationObject;
    this.isEditUsernamePassword = false;
    this.objectClientId = account.ClientID;
    this.getDateTimeFormat();
    this.template = account.template;

    if (this.template) {
      this.templateTab(this.template.TabID);
    }
    this.getAccount(account.accountID, account.clientID);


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
    this.qrCodeStep = 'prompt';
  }

  private getSiteList(accountId: number, clientId: number): void {
    this.siteOptions = [];
    this.selectedSite = '';
    this.accountsService.getSiteList(accountId, clientId).subscribe(response => {
      response.Sites.forEach((site: Site) => {
        this.siteOptions.push({
          label: site.Name,
          value: site.SiteID.toString()
        });
        if (site.Selected) {
          this.selectedSite = site.SiteID;
        }
      });

      if (this.account.SiteID) {
        this.selectedSite = this.account.SiteID.toString();
      } else {
        this.selectedSite = this.siteOptions[0].value;
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileGetSite'));
      throw error;
    });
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
      this.router.navigate(['app/accounts/' + this.account.AccountTypeID], { queryParams: { ClientID: this.account.ClientID } });
    } else {
      this.router.navigate(['app/accounts/' + this.account.AccountTypeID], { queryParams: { ClientID: 0 } });
    }
  }
  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/accounts/' + this.account.ClientID + '/' + this.account.AccountID]);
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.account.AccountID);
    this.editModal = false;
    this._emitterForPagination.emit(this.paginationObject);
    this.addEditAccountModal.hide();

  }

  reloadCurrentRoute() {
    let currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentUrl]);
    });
  }

  getAccount(accountID, clientID) {
    this.accountsService.getAccount(
      accountID, clientID, 'Edit'
    ).subscribe(response => {
      if (response) {
        this.account = response;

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
        else if (this.account.Error) {
          this.loader.hide();
          this.toastr.error(response.Error, "", {
            enableHtml: true,
            timeOut: 3000
          });
        }
        else {
          this.loadDate = true;
          this.account.Description = this.usescapeHTML(this.account.Description);
          this.objectType = "Account";
          this.setCustomExpireNotification(response, 'Account');

          if (this.account.WebSite) {
            this.account.WebSite = this.account.WebSite.toString().split(',');
          }
          this.oldType = response.AccountTypeID;
          this.oldClientId = response.ClientID;

          this.getSiteList(this.account.AccountID, this.account.ClientID);

          this.selectedAddressId = this.account.AddressID;

          if (this.account.Notes == '' || this.account.Notes == 'null' || this.account.Notes == null)
            this.isNoteThere = false
          else
            this.isNoteThere = true

          if (this.account.NotesDraft) {
            this.draftExists = true;
            this.notes = this.account.NotesDraft.DraftNotes;
            this.discardDraftText = this.sharedService.getDiscardDraftText(this.account.NotesDraft.DraftUserName, this.account.NotesDraft.DraftDateTime);
          } else {
            this.draftExists = false;
            this.notes = this.account.Notes;
          }

          if (this.account.ClientName) {
            this.accountValue.company = this.account.ClientName;
            this.selectedRelationshipCompany = this.account.ClientName;
            this.selectedRelationshipCompanyName = this.account.ClientName;
          }

          if (this.account.Description == null)
            this.account.Description = '';
          this.account.FollowUpDate = this.account.FollowUpDate ? new Date(this.account.FollowUpDate) : undefined;
          // if (this.account.FollowUpDate == undefined) {
          //   this.account.FollowUpDate = new Date();
          // }
          this.address = [];
          this.devices = [];
          if (this.account.Dropdowns) {
            this.account.Dropdowns.filter(y => {
              if (y.AccountTypes)
                y.AccountTypes.filter(x => {
                  this.accountType.push({ label: x.AccountType, value: +x.AccountTypeID });
                });
              if (y.Addresses)
                y.Addresses.filter(x => {
                  this.address.push({ label: x.Address, value: +x.AddressID });
                });
              if (y.Users)
                y.Users.filter(x => {
                  this.userList.push({ label: x.User, value: +x.UserID });
                });
              if (y.Devices)
                y.Devices.filter(x => {
                  this.devices.push({ label: x.Name, value: +x.DeviceID });
                });
              this.assignDevicesList = JSON.stringify(this.devices);
            });

          }

          this.updateAddressText(this.address);
          const accountKeys = Object.keys(this.account);
          for (const key of accountKeys) {
            if (this.account[key] === null || this.account[key] == 'null') {
              this.account[key] = '';
            }
          }
          if (document.getElementById('tab-CustomTemplate'))
            document.getElementById('tab-CustomTemplate').className = 'tab-pane';

          if (this.account.Tabs) {
            //if (this.current_user.DenyEncryptCode == true || this.account.CredentialAccess == false)
            //  this.account.Tabs = this.account.Tabs.filter(x => x.TabName != "Credentials");
            this.ShowLessTabs(this.account.Tabs, 'Account', this.isNoteThere);

            this.account.Tabs.filter(x => {
              this.utilities.setUpActiveTab(x);
            });
            this.templateTabs = this.account.Tabs.filter(x => x.TabType == 'Templates');
            this.account.Tabs = this.account.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');

            // Preload all tabs
            this.preloadTabs(this.account.Tabs);
          }
          // this.account.FollowUpDate = this.account.FollowUpDate ? new Date(this.account.FollowUpDate) : new Date();
          this.account.ExpireDate = this.account.ExpireDate ? new Date(this.account.ExpireDate) : '';
          this.is_2fa_qr_code_available = this.account.is_2fa_qr_code_available;
          this.objectClientId = this.account.ClientID;
          if (!this.account.UsernameExists && !this.account.PasswordExists)
            this.isEditUsernamePassword = true;
          this.addEditAccountModal.show();
          if (this.template) {
            this.templateTabActive();
          }
          //this.sharedService.toogleZoom(false);

          this.credentialNotes = this.account.CredentialNotes;
          this.CheckPasswordAccess(response, this.current_user);
        }
        this.isTwoFARecoveryCodes = this.account.is_2fa_qr_recovery_codes_available ? true : false;
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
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

  options() {
    var options = this.utilities.options(this.config, this.account.AccountID, 'Account');
    return options;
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
    this.sharedService.ObjectList('Account', event.value, method, this.accountValue.accountID, this.objectClientId)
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

  getCredentials(tab: any) {
    this.loader.show();
    this.sharedService.getCredentials(
      this.accountValue.accountID, 'Account', this.accountValue.clientID).subscribe(response => {
        if (response) {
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
          this.loader.hide();
        }
        this.loading = false;
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  addAddress(val, addressId?) {
    this.addAddressModal.show(val, addressId, this.accountValue.clientID, this.selectedRelationshipCompanyName);
  }

  public deleteAddress(addressId: number) {
    const addressName = this.address.find(i => i.value === addressId).label;
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Address: ${addressName}?`;
    this.confirmationMessageHeader = 'Delete Address';
    this.confirmationId = addressId.toString();
    this.confirmationType = 'Address';
  }

  getRelationShips(tab: any) {
    this.loading = true;
    this.sharedService.getRelationShips(this.accountValue.accountID, this.accountValue.clientID, 'Account').subscribe(response => {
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

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(
      this.accountValue.accountID, 'Account', this.accountValue.clientID).subscribe(response => {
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
    this.account.FollowUpDate = date;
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

  notebit(event) {
    this.account.NoteBit = !this.account.NoteBit;
  }

  private handleSaveAccountResponse(val: any, response: any) {
    if (response) {
      if (response.Save === true || response.Save === 'Success' || response.Success === true) {
        this.loader.hide();
        this.modalClose.emit();
        this.saving = false;
        this.toastr.success(this.translate.instant('langAccountSaveSuccessfully'), null, { positionClass: 'toast-top-left' });
        if (this.account && this.account.NoteBit || this.account.NoteBitc)
          this.clearNoteBitLocalStorage('account', this.account.AccountID, this.newNotes);

        if ((this.oldType != this.account.AccountTypeID) || (this.oldClientId != this.account.ClientID)) {
          this.clientIDChanged = true;
          const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
          this.sidebarService.getLeftMenu(Number(clientId), true);
        }

        if (GlobalConstants.clientId) {
          if (Number(GlobalConstants.clientId) != this.account.ClientID) {
            this.clientIDChanged = true;
            this.sidebarService.getLeftMenu(this.account.ClientID);

          }
        }
        if (!this.clientIDChanged) {
          this._emitter.emit(this.notes);
        }
        if (val) {
          this.close(val);
        }
      }
      else {
        this.saving = false;
        this.loader.hide();
        this.toastr.error(response.Message ? response.Message : this.translate.instant('langErrorOccur'));
      }
    }
    else {
      this.saving = false;
      this.loader.hide();
      this.toastr.error(this.translate.instant('langErrorOccur'));
    }
  }

  async onSubmit(val?) {

    if (this.WebSite) {
      Swal.fire({
        icon: 'info',
        html: 'Please click on add(+) button to save the website before save account.',
        confirmButtonText: 'Ok',
      }).then((result) => {

      })
      return;
    }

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

    if (!this.account.Name) {
      this.toastr.error(this.translate.instant('langAccountNameRequired'), null);
      return;
    }

    if (this.nameLength) {
      this.toastr.error(this.translate.instant('langAccountName100Char'), null);
      return;
    }

    if (this.accountLength) {
      this.toastr.error(this.translate.instant('langAccountNumber50Char'), null);
      return;
    }

    if (this.descLength) {
      this.toastr.error(this.translate.instant('langDescription250Char'), null);
      return;
    }

    if (this.repersentativeLength) {
      this.toastr.error(this.translate.instant('langRepresentative50Char'), null);
      return;
    }

    if (this.wesbiteLength) {
      this.toastr.error(this.translate.instant('langWebsiteLength500Char'), null)
      return;
    }

    if (this.teleLength) {
      this.toastr.error(this.translate.instant('langTech40Char'), null)
      return;
    }

    if (this.saletelLength) {
      this.toastr.error(this.translate.instant('langSales50Char'), null)
      return;
    }

    if (this.emailAddressLength) {
      this.toastr.error(this.translate.instant('langEmail250Char'), null)
      return;
    }

    if (this.account.EmailAddress && /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,6}$/.test(this.account.EmailAddress) == false) {
      this.toastr.error(this.translate.instant('langEnterValidEmail'), null)
      return;
    }

    if (this.otpCode.length === 0 && this.qrCodeStep === 'secret') {
      this.toastr.error(this.translate.instant('langOneTimePasswordCodeError'), null);
      this.otpCodeLengthError = true;
      return;
    }

    if (this.account.ClientID === 0 || this.account.ClientID === '0') {
      this.toastr.error(this.translate.instant('langCompanyFieldIsRequired'));
      return;
    }

    if (this.spaceNotAllow) {
      this.toastr.error(this.translate.instant('langSpaceNotAllowInUsername'));
      return;
    }

    localStorage.setItem('isError', 'true');
    const templateTabData: any = this.getTemplatesData();

    if (templateTabData) {

      var resNote = null;

      await this.confirmNotesDraft(this.draftExists, this.notes, this.account.Notes).then((res) => {
        resNote = res;
        if (resNote.save_draft == false) {
          this.saveNoteDraft(false);
        }
      });
      this.saving = true;
      this.loader.show();

      this.account.userid = Helpers.getUserID(this.current_user);
      const expiredate = this.account.ExpireDate ? this.sharedService.convertDate(this.account.ExpireDate) : '';
      let FollowUpDate = this.account.FollowUpDate ? new Date(this.account.FollowUpDate) : '';
      if (FollowUpDate)
        FollowUpDate = this.sharedService.convertDate(FollowUpDate);

      const accountKeys = Object.keys(this.account);
      for (const key of accountKeys) {
        if (this.account[key] === null || this.account[key] == 'null') {
          this.account[key] = '';
        }
      }

      const saveid = 1;
      const body: any = new URLSearchParams();
      body.set('Name', this.account.Name);
      body.set('ClientID', this.account.ClientID);
      body.set('addressid', this.selectedAddressId ? this.selectedAddressId : '');
      if (this.newAccountType) {
        body.set('NewType', this.newAccountType);
      } else {
        body.set('accounttypeid', this.account.AccountTypeID);
      }
      body.set('Representative', this.account.Representative ? this.account.Representative : '');
      body.set('workhistorynote', this.note ? this.note : '');
      body.set('Account', this.account.account);
      body.set('ID', this.account.AccountID);
      body.set('Description', this.account.Description);
      body.set('Method', 'Edit');
      body.set('Table', 'invAccounts');
      body.set('LinkClientID', this.account.ClientID);
      body.set('ExpireDate', expiredate);
    //  body.set('WebSite', this.account.WebSite ? this.account.WebSite.join(',') : '');

      if (this.newExpiringFrequency || (this.ExpiringFrequency || this.ExpiringFrequency == 0)) {
        if (this.newExpiringFrequency == null)
          body.set('ExpiringFrequency', -1);
        else if (this.newExpiringFrequency)
          body.set('ExpiringFrequency', this.newExpiringFrequency);
        else
          body.set('ExpiringFrequency', this.ExpiringFrequency);
      } else {
        body.set('ExpiringFrequency', '');
      }
      //if (this.account.WebSite) {
      //  await this.helpers.parseURLMetaData(this.account.WebSite).then(function (metaData) {
      //    body.set('URLMetaData', metaData ? metaData : '');
      //  })
      //}
      //else
      //  body.set('URLMetaData', "");

      body.set('TechTel', this.account.TechTel);
      body.set('TypeID', 'AccountID');
      body.set('FollowUpBy', this.account.FollowUpBy ? this.account.FollowUpBy : '');
      body.set('FollowUpDate', FollowUpDate == null ? '' : FollowUpDate);
      body.set('EmailAddress', this.account.EmailAddress);
      body.set('Deleted', 'False');
      body.set('Type', 'Account');
      body.set('UserID', this.account.userid);
      body.set('SalesTel', this.account.SalesTel);
      // Clean notes first before saving
      body.set('Notes', resNote.notes);
      body.set('save_draft', resNote.save_draft);
      if (this.isEditUsernamePassword === true) {
        body.set('username', this.newUserName);
        body.set('password', this.newPassword);
      }
      body.set('CredentialNotes', this.credentialNotes);
      body.set('NoteBit', this.account.NoteBit == null || this.account.NoteBit == undefined ? false : this.account.NoteBit);
      body.set('siteID', this.selectedSite);
      body.set('DeviceID', (this.account.DeviceID == null || !this.account.DeviceID) ? '' : this.account.DeviceID);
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
      this.newNotes = resNote.notes;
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

      // Check Password policy for Main Credentials
      if (this.newPassword) {
        this.sharedService.checkPassword(this.newPassword).subscribe(response => {
          if (response && !response.Success && response.Message) {
            this.loader.hide();
            this.saving = false;
            this.toastr.error(response.Message + ' ' + this.translate.instant('langCustomizePasswordSetting'));
          } else {
            this.accountsService.save(saveid, this.account.ClientID, body).subscribe(response => {
              this.handleSaveAccountResponse(val, response);
            }, error => {
              this.loader.hide();
              this.saving = false;
              this.toastr.error(error, null, { positionClass: 'toast-top-left' });
              throw error;
            });
          }

        }, error => {
          this.loader.hide();
          this.saving = false;
          const elements = document.getElementsByClassName('nav-link show active');
          for (let i = 0; i < elements.length; i++) {
            elements[i].className = 'nav-link';
          }
          const tabElements = document.getElementsByClassName('tab-pane active show');
          for (let i = 0; i < tabElements.length; i++) {
            tabElements[i].className = 'tab-pane';
          }
          if (document.getElementById('tab-General'))
            document.getElementById('tabName-General').className = 'nav-link show active';
          if (document.getElementById('tab-General'))
            document.getElementById('tab-General').className = 'tab-pane show active';
          if (error.error) {
            if (error.error.text)
              this.toastr.error(error.error.text, null, { positionClass: 'toast-top-left' });
          }

          throw error;
        });
      } else {
        this.accountsService.save(saveid, this.account.ClientID, body).subscribe(response => {
          this.handleSaveAccountResponse(val, response);
        }, error => {
          this.loader.hide();
          this.saving = false;
          this.toastr.error(error, null, { positionClass: 'toast-top-left' });
          throw error;
        });
      }
    } else {
      this.loader.hide();
      this.saving = false;
    }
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
    this.editRelationshipModal.show(relation, this.accountValue.accountID);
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
      AccountsType: 'Account',
      Accounts_id: this.accountValue.accountID,
      Notes: relationshipAdd.relationshipNote

    };
    this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {
      if (response && response.Save == "Success") {
        this.toastr.success(this.translate.instant('langRelationshipAdded'));
        this.isAddRelationShip = false;
        const link = {
          Notes: relationshipAdd.relationshipNote,
          link: 'Account',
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

  change() {
    if (this.account.Name.length == 100) {
      this.nameLength = true;
    } else {
      this.nameLength = false;
    }
  }

  changeAccount() {
    if (this.account.account.length == 50) {
      this.accountLength = true;
    } else {
      this.accountLength = false;
    }
  }

  changeEmail() {
    if (this.account.EmailAddress.length == 250) {
      this.emailAddressLength = true;
    } else {
      this.emailAddressLength = false;
    }
  }

  changeDesc() {
    if (this.account.Description.length == 250) {
      this.descLength = true;
    } else {
      this.descLength = false;
    }
  }

  changeRepersentative() {
    if (this.account.Representative.length == 50) {
      this.repersentativeLength = true;
    } else {
      this.repersentativeLength = false;
    }
  }

  changeWebsite() {
    if (this.account.WebSite.length == 500) {
      this.wesbiteLength = true;
    } else {
      this.wesbiteLength = false;
    }
  }

  teleChanges() {
    if (this.account.TechTel.length == 40) {
      this.teleLength = true;
    } else {
      this.teleLength = false;
    }
  }

  saletelChanges() {
    if (this.account.SalesTel.length == 50) {
      this.saletelLength = true;
    } else {
      this.saletelLength = false;
    }
  }

  generateSubmit() {
    if (!this.modal.lowerCase && !this.modal.upperCase && !this.modal.Numeric && !this.modal.spclChar) {
      this.submitStatus = true;
      return;
    }
    this.generatePassword(this.modal);
    this.pop.hide();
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
      AccountID: this.accountValue.accountID,
      Username: 'DELETED',
      Password: 'DELETED',
      Name: 'Account'
    };

    this.accountsService.clearUsernamepassword(userInfo).subscribe(response => {
      if (response) {
        this.clearMessage = true;
        this.newUserName = "";
        this.newPassword = "";
        this.credentialNotes = "";
        this.account.credentialID = null;
        this.isEditUsernamePassword = true;
      }
    }, error => {
      console.log('error', error);
    });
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
    this.selectedRelationshipCompany = selectedCompany.name;
    this.selectedRelationshipCompanyName = selectedCompany.name;
    this.objectClientId = selectedCompany.id;
    this.companySearchResult = [];
    this.isSearch = false;
    this.searchValue = '';
    this.selectObjectsChanged({ value: this.accountLink });
  }

  // Company search Function for general tab
  search(val) {
    // setting value to undefined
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

  // for general tab
  selectcompany(result, val) {
    this.selectedRelation = result;
    //console.log(this.selectedRelation);
    switch (val) {
      case 1:
        this.account.ClientID = result.clientId;
        this.account.ClientName = result.name;
        break;
      case 2:
        // this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        // this.relationshipAdd.icon = result.icon;
        this.accountValue.company = result.name;
        this.objectClientId = result.id;
        this.selectObjectsChanged({ value: this.accountLink })
        break;
      case 3:
        this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        this.relationshipAdd.icon = result.icon;
        break;
    }
    this.searchResult = [];
    this.companySearchResult = [];
    this.isSearch = false;
    this.searchValue = '';

    this.getSiteList(this.accountValue.accountID, result.clientId);
    this.getDeviceList(this.accountValue.accountID, result.clientId);
  }

  clearCompany() {
    this.account.ClientID = 0;
    this.account.ClientName = '';
  }

  saveAndClose() {
    this.onSubmit(true);
  }

  templateTab(tabId) {
    this.templateTabId = tabId;
    this.activeTabId = tabId;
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
      Link1ID: this.accountValue.accountID,
      Link2ID: +relation.id,
      Link2: this.accountLink,
      Link1: 'Account',
      State: relation.checked,
      Notes: relation.note
    };

    this.sharedService.addRelationship(relationModal).subscribe(response => {
      if (response) {
        if (event) {
          this.toastr.success(this.translate.instant('langRelationshipLinked'));
        } else {
          this.toastr.error('response');
        }
      }
    }, error => {
      this.toastr.error(error);
    });
  }

  onlyUnique(value, index, self) {
    return self.indexOf(value) === index;
  }

  copyFileUrl(UploadPermalink) {
    const permalink = UploadPermalink;
    let url = this._config.config.rootURL;
    url += '/v4/uploadlink?permalink=' + permalink;
    this.copyToClipboard(url);
  }

  getUserNamePassword() {
    this.promptCredentialAccessReason().then(
      (val) => {
        this.sharedService.getUsername(this.account.credentialID, this.account.credentialType).subscribe(response => {
          if (response) {
            this.newUserName = response.Error ? '' : response.UserName;
            // tslint:disable-next-line: no-shadowed-variable
            this.sharedService.getPassword(this.account.credentialID, this.account.credentialType).subscribe(response => {

              if (response.hasOwnProperty("2FARequired")) {
                if (response.Error) {
                  this.toastr.error(response.Error);
                  this.loader.hide();
                }
                else {
                  if (response["2FAType"] == "DOTP") {
                    this.duoAuthModal.show(this.account.credentialID, this.account.credentialType, null, response["2FAType"]);
                  }
                  else {
                    // Prompt for 2FA
                    this.prompt2FA(this.account.credentialID, this.account.credentialType, null, response["2FAType"], this.sharedService).then(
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

  copyToClipboard(value: string) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langLinkedCopied'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileLinkCopied'));
  }

  // Reset All values when Modal opens Every time
  reset() {
    this.clearMessage = false;
    this.isSearch = false;
    this.isEditUsernamePassword = false;
    this.isAddRelationShip = false;
    this.isAddAccountType = false;
    // this.noteBit = '';
    this.note = '';
    this.newAccountType = '';
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.showpassword = false;
    this.clearUsername = false;
    // this.objectList=undefined;
    this.referenceIds = [];
    this.credentialType = [];
    this.isApplyAll = false;

    this.selectUserGeneral = undefined;
    this.selectGroupGeneral = undefined;
    this.selectUserEdit = undefined;
    this.selectGroupEdit = undefined;
    this.selectUserDelete = undefined;
    this.selectGroupDelete = undefined;
    localStorage.removeItem('isError');

    this.nameLength = false;
    this.accountLength = false;
    this.emailAddressLength = false;
    this.descLength = false;
    this.repersentativeLength = false;
    this.wesbiteLength = false;
    this.teleLength = false;
    this.saletelLength = false;
    this.newUserName = "";
    this.newPassword = "";
    this.credentialNotes = '';
    this.exipireNotifValue = '';
    this.expirationOptions = [];
    this.ExpiringFrequency = '';
    this.isTwoFARecoveryCodes = false;
    this.twoFARecoveryCodes = '';
    this.spaceNotAllow = false;
    this.otpCode = "";
    this.allDevicesShow = false;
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
  }

  // used to update address in dropdown
  updateAddress(address) {
    this.address.filter(x => {
      if (x.value == address.value) {
        x.label = address.label;
      } else {
        // tslint:disable-next-line: no-shadowed-variable
        const selectedAddress = this.address.filter(x => x.label == address.label);
        if (selectedAddress.length > 0) {
          this.selectedAddressId = selectedAddress[0].value;
        } else {
          this.selectedAddressId = address.value;
          this.address.push({
            value: address.value,
            label: address.label
          });
        }
      }
    });

    this.updateAddressText(this.address);
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
      case 'Address': this.confirmDeleteAddress(val); break;
      case 'Remove2FAQACode': this.confirmRemove2FAQACode(); break;
    }
  }

  private confirmDeleteAddress(id) {
    id = Number(id);
    this.loader.show();
    this.sharedService.deleteAddress(id).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response || response && response.Status !== 'success') this.toastr.error(response.Error, '', { enableHtml: true });
      if (response && response.Status === 'success') {
        this.address = this.address.filter(i => i.value !== id);

        if (this.account.AddressID === id) {
          this.account.AddressID = null;
          this.removeAddress.emit(this.accountValue.accountID);
        } else {
          this.selectedAddressId = this.account.AddressID;
        }

        this.toastr.success(this.translate.instant('langAddressDeletedSuccess'));
      }

      this.closeConfirmation();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeletingAddress'));
      throw error;
    });
  }

  add() {
  }

  submitValidate(type) {
  }

  getSecurity(tab: any) {
    this.loader.show();
    this.accountsService.getSecurity(this.accountValue.accountID, this.accountValue.clientID).subscribe(response => {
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
            this.toastr.error(this.translate.instant('langUserAlreadyAdded'));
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
            this.toastr.error(this.translate.instant('langUserAlreadyAdded'));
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
    this.accountsService.addUser(this.accountValue.accountID, section, userId).subscribe(response => {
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
    this.accountsService.addGroup(this.accountValue.accountID, section, groupId).subscribe(response => {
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
      this.loader.hide();
      this.isUserGroupsAdd = false;
    }, error => {
      this.toastr.error(this.translate.instant('langAddGroupFailed'));
      this.loader.hide();
      this.isUserGroupsAdd = false;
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
      this.confirmationMessage = 'The above will replace existing ACLs for all Accounts. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all accounts';
      this.confirmationId = this.account.AccountID;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  confirmApplyToAll(val) {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('Account', this.accountValue.accountID, this.accountValue.clientID).subscribe(response => {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langSettingAppliedToAllAcc'));
        } else
          this.toastr.error(this.translate.instant('langErrorWhileApplySettingToAcc'));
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
    this.sharedService.blockUsers('Account', this.accountValue.accountID, val).subscribe(response => {
      if (response.Save == 'Success') {
        this.toastr.success(this.translate.instant('langUsers') + " " + msg + " " + this.translate.instant('langSuccessfully'));
      } else
        this.toastr.error(this.translate.instant('langUsers') + " " + msg + " " + this.translate.instant('langFailed'));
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
    this.sharedService.blockClient('Account', this.accountValue.accountID, val).subscribe(response => {
      if (response.Save == 'Success') {
        this.toastr.success(this.translate.instant('langCompanies') + " " + msg + " " + this.translate.instant('langSuccessfully'));
      } else
        this.toastr.error(this.translate.instant('langCompanies') + " " + msg + " " + this.translate.instant('langFailed'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langCompanies') + " " + msg + " " + this.translate.instant('langFailed'));
      this.loader.hide();
    });
  }

  deleteACL(section, ACLID, ACLEditID, ACLDeleteID) {
    this.loader.show();
    this.sharedService.deleteACL('Account', this.accountValue.accountID, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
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
        this.toastr.success(this.translate.instant('langACLDeletedSuccess'));
      } else
        this.toastr.error(this.translate.instant('langACLDeletedFailed'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langACLDeletedFailed'));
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
    this.sharedService.changeACL('Account', this.accountValue.accountID, ACLID, allow).subscribe(response => {
      if (response.Save == 'Success') {
        this.toastr.success(this.translate.instant('langPermissionChangedSuccess'));
        if (allow == 0 || allow == false)
          var allowValue = false;
        else
          var allowValue = true;
        if (type == 'group') {
          var ACLGroupChangeIndex = this.securityInfo.sections[0].Groups.findIndex(obj => obj.ACLID == ACLID);
          this.securityInfo.sections[0].Groups[ACLGroupChangeIndex].Allow = allowValue;
        } else {
          var ACLGroupChangeIndex = this.securityInfo.sections[0].Users.findIndex(obj => obj.ACLID == ACLID);
          this.securityInfo.sections[0].Users[ACLGroupChangeIndex].Allow = allowValue;
        }
      } else
        this.toastr.error(this.translate.instant('langPermissionChangeFailed'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langPermissionChangeFailed'));
      this.loader.hide();
    });
  }

  checkHaveIBeenPawned() {
    var varPasswordSHA1 = "";
    if (this.newPassword == '') {
      this.toastr.error(this.translate.instant('langPleaseEnterSomePassword'));
      return;
    }
    this.accountsService.checkHaveIBeenPawned(this.newPassword).subscribe(response => {
      if (response.Status) {
        varPasswordSHA1 = response.SHA1Text;
        this.accountsService.pawnedPassword(response.SHA1Text.substring(0, 5)).subscribe(response => {
          this.loader.hide();
        }, error => {
          if (error.error) {
            if (error.error.text) {
              this.accountsService.pawnedPassword(varPasswordSHA1.substring(0, 5)).subscribe(response => {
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

  getTemplatesData() {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.account.AccountID);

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

    this.sharedService.saveNoteDraft(this.account.ItemType, this.account.AccountID, body).pipe(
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
    this.confirmationId = this.account.AccountID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.account.ItemType, this.account.AccountID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.account.Notes;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
    });
  }


  applyGeneratePassword(password) {
    this.newPassword = password;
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
    this.accountsService.uploadQRCode(this.formData, this.clientId, this.account.AccountID).subscribe(response => {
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
    this.confirmationId = this.account.AccountID;
    this.confirmationType = 'Remove2FAQACode';
  }

  private confirmRemove2FAQACode() {
    this.accountsService.DeleteAccountQRCode(this.account.AccountID).subscribe(response => {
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

  isHiddenField(fieldName: string) {
    if (this.account && this.account.HiddenFields) {
      return this.account.HiddenFields.find(f => f.Field === fieldName);
    }
    else {
      return false;
    }
  }

  validateRequiredFields(): { isValid: boolean, summary: string } {
    let valid = true;
    let summary = '';
    if (this.account) {
      const requiredFields = this.account.RequiredFields;
      for (const f of requiredFields) {
        if (f.Field === 'Name' && (!this.account.Name || this.account.Name.length === 0)) {
          summary += '<br/>&bull; Name is required';
          valid = false;
        }
        if (f.Field === 'Account' && (!this.account.account || this.account.account.length === 0)) {
          summary += '<br/>&bull; Account Number is required';
          valid = false;
        }
        if (f.Field === 'SiteID' && (!this.selectedSite || this.selectedSite.length === 0 || this.selectedSite === '0')) {
          summary += '<br/>&bull; Site is required';
          valid = false;
        }
        if (f.Field === 'ExpireDate' && (!this.account.ExpireDate || this.account.ExpireDate.length === 0)) {
          summary += '<br/>&bull; Expire Date is required';
          valid = false;
        }
        if (f.Field === 'Description' && (!this.account.Description || this.account.Description.length === 0)) {
          summary += '<br/>&bull; Description is required';
          valid = false;
        }
        //if (f.Field === 'Username' && this.account.UsernameExists === false && (!this.newUserName || this.newUserName.length === 0)) {
        //  summary += '<br/>&bull; Username is required';
        //  valid = false;
        //}
        //if (f.Field === 'Password' && this.account.PasswordExists === false && (!this.newPassword || this.newPassword.length === 0)) {
        //  summary += '<br/>&bull; Password is required';
        //  valid = false;
        //}
        if (f.Field === 'Representative' && (!this.account.Representative || this.account.Representative.length === 0)) {
          summary += '<br/>&bull; Representative is required';
          valid = false;
        }
        if (f.Field === 'WebSite' && (!this.account.WebSite || this.account.WebSite.length === 0)) {
          summary += '<br/>&bull; WebSite is required';
          valid = false;
        }
        if (f.Field === 'SalesTel' && (!this.account.SalesTel || this.account.SalesTel.length === 0)) {
          summary += '<br/>&bull; Sales Telephone is required';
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

  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    this.setCurrentTab(tab.TabName);
    if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractions(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Security' && this.shouldLoadTab(tab.TabName))
      this.getSecurity(tab);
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
        this.getInteractions(tab);
      else if (tab.TabName == 'Relationships')
        this.getRelationShips(tab);
      else if (tab.TabName == 'Security')
        this.getSecurity(tab);
      else if (tab.TabName == 'Credentials')
        this.getCredentials(tab);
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
    this.newPassword = response["Error"] ? '' : response["Password"];
    if (this.newPassword != '') {
      this.checkPawned = true;
    } else
      this.checkPawned = false;
    this.isEditUsernamePassword = true;
    this.loader.hide();
  }

  displayTab(tab) {
    if (tab.TabName == 'General' || tab.TabName == '2FA QR Code' || tab.TabName == 'Credentials' || tab.TabType == 'Templates')
      return true;
    else
      return false;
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
    this.sharedService.ignoreGlobalBlock('Account', this.accountValue.accountID, val).subscribe(response => {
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
    this.sharedService.ignoreGlobalAllow('Account', this.accountValue.accountID, val).subscribe(response => {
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
    this.accountsService.getTwoFARecoveryCodes(this.account.AccountID).subscribe(response => {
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
    this.accountsService.deleteTwoFARecoveryCodes(this.account.AccountID).subscribe(response => {
      if (response && response.Status) {
        this.twoFARecoveryCodes = '';
        this.isTwoFARecoveryCodes = false;
        this.toastr.success(this.translate.instant('lang2faRecoveryCodesDeletedSucces'));
      }
    });
  }

  private getDeviceList(accountId: number, clientId: number): void {
    this.siteOptions = [];
    this.selectedSite = '';
    this.accountsService.getAllDevices(accountId, clientId, '').subscribe(response => {
      response.AllDevices.map(x => {
        this.devices.push({ label: x.Name, value: +x.DeviceID });
      })
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileGetSite'));
      throw error;
    });
  }


  showAllDevices() {
    this.allDevicesShow = true;
    /* this.loader.show();
    this.devices = [];
    this.accountsService.getAllDevices(this.accountValue.accountID, this.clientId, 1)
      .subscribe(response => {
        if (response) {
          
          this.loader.hide();
          response.AllDevices.map(x => {
            this.devices.push({ label: x.Name, value: +x.DeviceID });
          })
        }
      }, (error) => {
        this.loader.hide();
      }) */
  }

  showNote(note) {
    $("#txAccountCredentialNote").remove();
    var self = this;

    Swal.fire({
      icon: 'info',
      title: this.translate.instant('langCredentialNotes'),
      html: "<textarea style='height:70px !important' id='txAccountCredentialNote' rows=3 class='form-control'>" + self.credentialNotes + "</textarea>",
      confirmButtonText: 'Ok',
    }).then((result) => {
      self.credentialNotes = $("#txAccountCredentialNote").val().toString();
    })
  }

  async addItemURL() {
    if (this.WebSite) {
      this.loader.show();
      var data = {
        Data: {
          ItemType: 'Account',
          ItemID: this.account.AccountID,
          URL: this.WebSite,
          URLMetaData: '',
          ClientID: this.clientId
        }
      }

      await this.helpers.parseURLMetaData(this.WebSite).then(function (metaData) {
        data.Data.URLMetaData = metaData ? metaData : '';
      })

      this.accountsService.addItemURL(data, this.clientId)
        .subscribe(response => {
          if (response && response.Success) {
            const obj = {
              ItemURLID: response.ID,
              URL: data.Data.URL,
              URLMetaData: data.Data.URLMetaData
            }
            this.WebSite = '';
            this.account.URLs.push(obj);
          }
          this.loader.hide();
        }, (error) => {
          this.loader.hide();
        })
    }
  }

  deleteURL(ItemURLID: number, index): void {
    this.loader.show();
    this.accountsService.deleteItemURL(ItemURLID, this.clientId)
      .subscribe(response => {
        if (response && response.Success) {
          if (index > -1 && index < this.account.URLs.length)
            this.account.URLs.splice(index, 1);
        }
        this.loader.hide();
      }, (error) => {
        this.loader.hide();
      })
  }

  checkUsernameValid() {
    const isUsernameValid = /^[^\s].*[^\s]$/.test(this.newUserName);
    if (!isUsernameValid && this.newUserName.length > 0)
      this.spaceNotAllow = true;
    else
      this.spaceNotAllow = false;
  }

  showDeviceAssignToCompany() {
    this.allDevicesShow = !this.allDevicesShow;
    /* if (this.assignDevicesList)
      this.devices = JSON.parse(this.assignDevicesList); */
  }

  onSiteChange(site) {
    if (site?.id && site?.name) {
      this.selectedSite = site.id;
      this.account.SiteID = site.id;
      this.account.SiteName = site.name;
    } else {
      this.selectedSite = '';
      this.account.SiteID = '';
      this.account.SiteName = '';
    }
  }

  onDevicesChange(device) {
    if (device?.id && device?.name) {
      this.account.DeviceID = device.id;
      this.account.DeviceName = device.name;
    } else {
      this.account.DeviceID = null;
      this.account.DeviceName = null;
    }
  }
}
