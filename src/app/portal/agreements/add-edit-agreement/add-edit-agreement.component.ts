import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, HostListener, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AgreementsService } from './../agreements.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { EditAgreementRelationshipModalComponent } from './edit-agreement-reationships/edit-agreement-relationship.component';
import { KEYS } from '../../../services/keys';
import { Utilities } from './../../../services/utilities';
import { AppConfig } from './../../../app.config';
import { ToastrService } from 'ngx-toastr';
import { LayoutService } from '../../../layout/layout.service';
import { SharedService } from '../../../shared/shared.service';
import { HttpParams } from '@angular/common/http';
import { timer, Subscription } from 'rxjs';
import { PrimeOption } from '../../../shared/models/prime-option.model';
import { AgreementSubType } from '../models/agreement-sub-types.model';
import { finalize } from 'rxjs/operators';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../base-classes/portal-edit-base';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { Tab } from '../../../shared/models/tab.model';
import { ParsingUtils } from '../../utils/parsing.utils';
import { TranslateService } from '@ngx-translate/core';
import { ExpiringFrequency } from '../../admin-settings/site-settings/smtp-notifications/models/response/smtp-notifications.model';
import { ExpirationNotificationComponent } from '../../../shared/expiration-notification/expiration-notification.component';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

declare let moment: any;

@Component({
  selector: 'add-edit-agreement',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-agreement.template.html',
  encapsulation: ViewEncapsulation.None
})
export class AddEditAgreementModal extends PortalEditBase implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'agreement-edit';
  @ViewChild('addEditAgreementModal', { static: true }) public addEditAgreementModal: ModalDirective;
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditAgreementRelationshipModalComponent;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @Output() _refreshSelectedCompanyGlobally: EventEmitter<any> = new EventEmitter();
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild('expirationModal', { static: true }) expirationModal: ExpirationNotificationComponent;
  @Output() _emitterForPagination: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  @ViewChild('contactEntitySearch') contactEntitySearch: EntitySearchBarComponent;
  emptyRelationships: boolean;
  activeTabId: any;

  @HostListener('document:click', ['$event'])
  clickout(event) {
    if (event.target.name != 'searchCompnayInput') {
      this.isSearch = false;
    }
    if (event.target.name == 'searchCompany') {
      this.isSearch = !this.isSearch;
    }

    this.searchResultofCompany = [];
    this.searchResult = [];
  }

  moment = moment;
  isRelationshipSearch: boolean = false;
  searchResultofCompany: any[] = [];
  agreement: any;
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
  isAddCredential: boolean = false;
  interactions: any[] = [];
  relationshipInfo: any[] = [];
  relationshipInfoList: any[] = [];
  isAddRelationShip: boolean = false;
  relationshipAdd: any;
  current_user: any;
  templateTabs: any[] = [];
  agreementType: any[] = [];
  isAddAgreementType: boolean = false;
  newAgreementType: any;
  subType: PrimeOption[] = [];
  isAddSubAgreementType: boolean = false;
  newSubAgreementType: any;
  vendorsList: any[] = [];
  isAddVendor: boolean = false;
  newVendor: any;
  sites: any[] = [];
  usersList: any[] = [];
  isUpload: boolean = false;
  isSearch: boolean = false;
  templates: any[] = [];
  tabName: any = '';
  isTemplateTab: boolean = false;
  templateTabId: number;
  config: any;
  clientIDChanged: boolean = false;
  page: string;
  credentialsDescription: string;
  credentialsURL: string;
  credentialsUserName: string;
  credentialsPassword: string;
  isEdit: boolean = false;
  securityInfo: any;
  groupsList: any[] = [];
  selectUserGeneral: any = undefined;
  selectGroupGeneral: any = undefined;
  selectUserEdit: any = undefined;
  selectGroupEdit: any = undefined;
  selectUserDelete: any = undefined;
  selectGroupDelete: any = undefined;
  userGroupGeneral: any[] = [];
  userGroupEdit: any[] = [];
  userGroupDelete: any[] = [];
  isUserGeneral: boolean = false;
  isUserEdit: boolean = false;
  isUserDelete: boolean = false;
  type: string;
  currentUser: any;
  searchResult: any[] = [];
  searchValue: string = '';
  uploadFile: boolean = false;
  isSearchCompany: boolean = false;
  isCompanySearchAll: boolean = true;
  selectedRelation: any;
  objectClientId: any;
  accountLink: any;
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  objectList: any = undefined;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  errorhtml: string = '';
  credentialsTypeError: boolean = false;
  credentialsUsernameError: boolean = false;
  credentialsAdd: any;
  credentialType: any[] = [];
  editModal: boolean = false;
  isApplyAll: boolean = false;
  contacts: any[] = [];
  interactionNote: string = '';
  agreementCompany: any;
  newType: boolean = false;
  form: any;
  uploadedFiles: any[] = [];
  agreementNumberCount: boolean = false;
  agreementNumberLength: boolean = false;
  agreementCostCount: boolean = false;
  agreementCostLength: boolean = false;
  agreementPurchaseCount: boolean = false;
  agreementPurchaseLength: boolean = false;
  agreementSaleCount: boolean = false;
  agreementSaleLength: boolean = false;
  agreementNameLength: boolean = false;
  agreementDescriptionLength: boolean = false;
  agreementNewTypeLength: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  overwriteExistingFiles: boolean = true;
  saving: boolean = false;

  // Draft related variables
  draftTimeString: string = '';
  draftTime: number;
  notes: string;
  draftExists: boolean;
  discardDraftText: string;
  accessDeniedResponse: any = null;
  isDNSExists: boolean = false;
  public companySearchResult: any[] = [];
  public selectedRelationshipCompany: string;
  public selectedRelationshipCompanyName: string;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private _config: AppConfig,
    private sharedService: SharedService,
    private storageManager: LocalStoreManager,
    protected agreementsService: AgreementsService,
    protected utilities: Utilities,
    private toastr: ToastrService,
    private sidebarService: SidebarService,
    private layoutService: LayoutService,
    private _dateFormatService: DateFormatService,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private cdref: ChangeDetectorRef
  ) {
    super(modals);
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.agreement = {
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
    this.credentialsAdd = {
      Type: '',
      Url: '',
      Username: '',
      Password: '',
      Description: ''
    };
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.config = _config.getConfig();
  }

  getSelect2DefaultList(): SelectOptionData[] {
    return data.selectAllObjects;
  }
  ngOnInit(): void {
    this.handleDraftInterval();
    this.addEditAgreementModal.onHidden.subscribe(() => {
      if (this.siteEntitySearch) {
        this.siteEntitySearch.resetSearch();
      }
      if (this.contactEntitySearch) {
        this.contactEntitySearch.resetSearch();
      }
    });
  }

  ngOnDestroy() {
    this.disconnectObserver();
  }

  show(agreement: any, paginationObject?): void {
    this.loader.show();
    this.reset();
    this.agreement = JSON.parse(JSON.stringify(agreement));
    this.page = agreement.page;
    this.getDateTimeFormat();
    this.template = agreement.template;
    this.paginationObject = paginationObject;
    if (this.template) {
      this.templateTab(this.template.TabID);
    }

    this.getAgreement(agreement.AgreementID, agreement.clientid);
    if (localStorage.getItem('DisplayAllTabs') != '' || localStorage.getItem('DisplayAllTabs') != null)
      this.isTab = localStorage.getItem('DisplayAllTabs') == 'true' ? true : false;
    localStorage.removeItem('isError');
    this.type = 'Agreement';
    this.searchResult = [];
    this.searchValue = '';
    this.editModal = true;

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
      this.router.navigate(['app/agreements/' + this.agreement.AgreementTypeID], { queryParams: { ClientID: this.agreement.ClientID } });
    } else {
      this.router.navigate(['app/agreements/' + this.agreement.AgreementTypeID], { queryParams: { ClientID: 0 } });
    }
  }
  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/agreements/' + this.agreement.ClientID + '/' + this.agreement.AgreementID]);
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.agreement.AgreementID);
    this.editModal = false;
    this._emitterForPagination.emit(this.paginationObject);
    this.addEditAgreementModal.hide();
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

  getCredentials(tab: any) {
    this.sharedService.getCredentials(
      this.agreement.AgreementID, 'Agreement', this.agreement.ClientID).subscribe(response => {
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
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getSecurity(tab: any) {
    this.loader.show();
    this.agreementsService.getSecurity(this.agreement.AgreementID, this.agreement.ClientID).subscribe(response => {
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

  onTypeChange(event) {

  }

  getInteractionsForAgreement(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.agreement.AgreementID, 'Agreement', this.agreement.ClientID)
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

  delete(interaction, index) {

  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.agreement.AgreementID, this.agreement.ClientID, 'Agreement').subscribe(response => {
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

  editRelation(relation) {
    this.editRelationshipModal.show(relation, this.agreement.AgreementID);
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
      AccountsType: 'Agreement',
      Accounts_id: this.agreement.AgreementID,
      Notes: relationshipAdd.relationshipNote

    };
    this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {
      if (response && response.Save == "Success") {
        this.toastr.success(this.translate.instant('langRelationshipAdded'));
        this.isAddRelationShip = false;
        const link = {
          Notes: relationshipAdd.relationshipNote,
          link: 'Agreement',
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

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  getAgreement(agreementId, clientId) {
    this.agreementType = [];
    this.agreementsService.getAgreement(
      agreementId, clientId, 'Edit'
    ).subscribe(response => {
      if (response) {
        this.agreement = response;

        if (response['Login'] === 'Failed') {
          this.router.navigate(['/login']);
        }
        else if (this.agreement.AccessDenied) {
          //this.toastr.error(this.agreement.Message, "", {
          //  enableHtml: true
          //});
          this.accessDeniedResponse = this.agreement;
          this.accessDeniedModal.show();
          this.loader.hide();
        }
        else if (response.Error) {
          this.loader.hide();
          this.toastr.error(response.Error, "", {
            enableHtml: true,
            timeOut: 3000
          });
        }else {
          if (this.agreement.Error) {
            this.router.navigate(['/login']);
          }
          this.agreement.Description = this.usescapeHTML(this.agreement.Description);
          this.objectType = "Agreement";
          this.setCustomExpireNotification(response,'Agreement');

          this.oldType = response.AgreementTypeID;
          this.oldClientId = response.ClientID;

          if (this.agreement.Notes == '' || this.agreement.Notes == 'null' || this.agreement.Notes == null) 
            this.isNoteThere=false
          else
            this.isNoteThere = true

          if (this.agreement.NotesDraft) {
            this.draftExists = true;
            this.notes = this.agreement.NotesDraft.DraftNotes;
            this.discardDraftText = this.sharedService.getDiscardDraftText(this.agreement.NotesDraft.DraftUserName, this.agreement.NotesDraft.DraftDateTime);
          } else {
            this.draftExists = false;
            this.notes = this.agreement.Notes;
          }

          if (this.agreement.AgreementTypeID == null) {
            this.agreementType.push({ label: "Select Agreement Type", value: 0 });
            this.agreement.AgreementTypeID = 0
          }
          this.agreement.fileNameRecover = this.agreement.FileName ? this.agreement.FileName : '';
          if (this.agreement.FileDeleted == true) {
            this.agreement.FileName = '';
          }


          this.agreement.AgreementSubTypeID = this.agreement.AgreementSubTypeID ? this.agreement.AgreementSubTypeID.toString() : ''
          this.vendorsList = [];

          if (this.agreement.Dropdowns) {
            this.agreement.Dropdowns.filter(y => {
              if (y.AgreementTypes)

                y.AgreementTypes.filter(x => {
                  this.agreementType.push({ label: x.AgreementType, value: +x.AgreementTypeID });
                });
              if (y.AgreementSubTypes)
                y.AgreementSubTypes.filter(x => {
                  this.subType.push({ label: x.AgreementSubTypeName, value: x.AgreementSubTypeID.toString() });
                });
              if (y.Vendors)
                y.Vendors.filter(x => {
                  this.vendorsList.push({ label: x.Vendor, value: x.VendorID });
                });
              if (y.Sites)
                y.Sites.filter(x => {
                  this.sites.push({ label: x.Name, value: +x.SiteID });
                });
              if (y.Users)
                y.Users.filter(x => {
                  this.usersList.push({ label: x.User, value: +x.UserID });
                });
              if (y.Contacts)
                y.Contacts.filter(x => {
                  this.contacts.push({ label: x.FullName, value: +x.ContactID });
                });
            });
          }

        
          if (document.getElementById('tab-CustomTemplate'))
            document.getElementById('tab-CustomTemplate').className = 'tab-pane';

          if (this.agreement.Tabs) {
            this.ShowLessTabs(this.agreement.Tabs, 'Agreement', this.isNoteThere);
            this.agreement.Tabs.filter(x => {
              this.utilities.setUpActiveTab(x);
            });
            this.templateTabs = this.agreement.Tabs.filter(x => x.TabType == 'Templates');
            this.agreement.Tabs = this.agreement.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');
            this.preloadTabs(this.agreement.Tabs);
          }

          const agreementKeys = Object.keys(this.agreement);
          for (const key of agreementKeys) {
            if (this.agreement[key] === null || this.agreement[key] == 'null') {
              this.agreement[key] = '';
            }
          }

          this.agreement.companyName = this.agreement.ClientName;
          this.selectedRelationshipCompany = this.agreement.ClientName ? this.agreement.ClientName : '';
          this.selectedRelationshipCompanyName = this.agreement.ClientName;
          this.agreement.FollowUpDate = this.agreement.FollowUpDate ? new Date(this.agreement.FollowUpDate) : undefined;
          this.agreement.ExpireDate = this.agreement.ExpireDate ? new Date(this.agreement.ExpireDate) : undefined;
          this.agreement.InstallDate = this.agreement.InstallDate ? new Date(this.agreement.InstallDate) : undefined;
          this.agreement.IssueDate = this.agreement.IssueDate ? new Date(this.agreement.IssueDate) : undefined;
          this.objectClientId = this.agreement.ClientID;
          this.addEditAgreementModal.show();
          if (this.template) {
            this.templateTabActive();
          }
          //this.sharedService.toogleZoom(false);
          this.loader.hide();
          this.CheckPasswordAccess(response, this.current_user);
        }
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  templateTab(tabId, tabName?) {
    this.activeTabId = tabId;
  }

  options() {
      var options = this.utilities.options(this.config, this.agreement.AgreementID, 'Agreement');
      return options;
  }

  notebit(event) {
    this.agreement.NoteBit = !this.agreement.NoteBit;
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
    this.agreementsService.addUser(this.agreement.AgreementID, section, userId).subscribe(response => {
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
    this.agreementsService.addGroup(this.agreement.AgreementID, section, groupId).subscribe(response => {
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

  applyToAll(event) {
    this.isApplyAll = true;
    if (event) {
      this.isConfirmation = true;
      this.confirmationMessage = 'The above will replace existing ACLs for all Accounts. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all accounts';
      this.confirmationId = this.agreement.AgreementID;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  confirmApplyToAll(val) {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('Agreement', this.agreement.AgreementID, this.agreement.ClientID).subscribe(response => {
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
    this.sharedService.blockUsers('Agreement', this.agreement.AgreementID, val).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langUsers')+" " + msg +" " + this.translate.instant('langSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langUsers')+" "  + msg +" " + this.translate.instant('langFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langUsers')+" "  + msg +" " + this.translate.instant('langFailed'));
      this.loader.hide();
    });
  }

  blockClient(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.blockClient('Agreement', this.agreement.AgreementID, val).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langCompanies') +" " + msg +" " + this.translate.instant('langSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langCompanies') +" " + msg +" " + this.translate.instant('langFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langCompanies') +" " + msg +" " + this.translate.instant('langFailed'));
      this.loader.hide();
    });
  }

  deleteACL(section, ACLID, ACLEditID, ACLDeleteID) {
    this.loader.show();
    this.sharedService.deleteACL('Agreement', this.agreement.AgreementID, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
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
          this.toastr.success(this.translate.instant('langACLDeletedSuccess'));
        } else
          this.toastr.error(this.translate.instant('langACLDeletedFailed'));
      }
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
    this.sharedService.changeACL('Agreement', this.agreement.AgreementID, ACLID, allow).subscribe(response => {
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

  getselectAllObjectsList(): SelectOptionData[] {
    return data.selectAllObjects;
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

  // Company search Function for general tab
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

  // for general tab
  selectcompany(result, val) {
    this.selectedRelation = result;
    switch (val) {
      case 1:
        this.agreement.companyName = result.name;
        this.agreement.ClientID = result.clientId;
        this.agreementCompany = result.name;
        break;
      case 2: // this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        // this.relationshipAdd.icon = result.icon;
        this.agreement.ClientName = result.name;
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
    this.agreement.companyName = '';
    this.agreement.ClientID = '';
    this.agreementCompany = '';
  }

  selectObjectsChanged(event) {
    this.objectClientId = (this.objectClientId == '' || !this.objectClientId) ? this.agreement.ClientID : this.objectClientId;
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
    this.sharedService.ObjectList('Agreement', event.value, method, this.agreement.AgreementID, this.objectClientId)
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

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
    }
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
      Link1ID: this.agreement.AgreementID,
      Link2ID: +relation.id,
      Link2: this.accountLink,
      Link1: 'Agreement',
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

  credentialTypeChange(event) {
    if (event.value) {
      this.newType = false;
      this.credentialsAdd.Type = event.value;
    } else {
      this.credentialsAdd.Type = '';
      this.newType = true;
    }
  }

  editCredentialConfirm(val) {
    this.getCredentials({ TabName: 'Credentials' });
  }

  deleteInteraction(interaction) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete interaction ?';
    this.confirmationMessageHeader = 'Delete Interaction';
    this.confirmationId = interaction.whID;
    this.confirmationType = 'Interaction';
  }

  followUpDateChange(date) {
    this.agreement.FollowUpDate = date;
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

  async onSubmit(closeModal?: boolean) {
    const validationResponse = this.validateRequiredFields();
    if (!validationResponse.isValid) {
      this.toastr.error(this.translate.instant('langPleaseReview')+':' + validationResponse.summary, '', { enableHtml: true });
      return;
    }


    var checkRelationValue = this.checkRelationAdded(this.relationshipInfo, this.selectedRelation);
    if (checkRelationValue) {
      this.toastr.error(this.translate.instant('langAddRelationshipSaveOrNot'));
      return;
    }

    if (!this.agreement.Name) {
      this.toastr.error(this.translate.instant('langAgreementNameRequired'), '');
      return;
    }

    if (this.agreementNameLength) {
      this.toastr.error(this.translate.instant('langAgreementNameLessThan100Char'), '');
      return;
    }

    if (this.agreementNewTypeLength) {
      this.toastr.error(this.translate.instant('langAgreementTypeLessThan100Char'), '');
      return;
    }

    if (this.agreementNumberLength) {
      this.toastr.error(this.translate.instant('langUnitLessThan100Char'), '');
      return;
    }

    if (this.agreementCostLength) {
      this.toastr.error(this.translate.instant('langCostLessThan100Char'), '');
      return;
    }

    if (this.agreement.ClientID === 0 || this.agreement.ClientID === '0' || this.agreement.ClientID === '') {
      this.toastr.error(this.translate.instant('langCompanyFieldIsRequired'));
      return;
    }
    
    localStorage.setItem('isError', 'true');
    const templateTabData: any = this.getTemplatesData();
    const validation = this.validateSubmit();
    if (templateTabData && validation) {

      var resNote = null;
      await this.confirmNotesDraft(this.draftExists, this.notes, this.agreement.Notes).then((res) => {
        resNote = res;
        if (resNote.save_draft == false) {
          this.saveNoteDraft(false);
        }
      });
      this.saving = true;
      this.loader.show();

      this.agreement.userid = Helpers.getUserID(this.current_user);
      const issueDate = this.agreement.IssueDate ? this.sharedService.convertDate(new Date(this.agreement.IssueDate)) : '';
      const expiredate = this.agreement.ExpireDate ? this.sharedService.convertDate(new Date(this.agreement.ExpireDate)) : '';
      const installDate = this.agreement.InstallDate ? this.sharedService.convertDate(new Date(this.agreement.InstallDate)) : '';
      //const followUpDate = this.interactionDate ? this.sharedService.convertDate(new Date(this.interactionDate)) : '';

      let followUpDate = this.agreement.FollowUpDate ? new Date(this.agreement.FollowUpDate) : '';
      if (followUpDate)
        followUpDate = this.sharedService.convertDate(followUpDate);

      const agreementKeys = Object.keys(this.agreement);
      for (const key of agreementKeys) {
        if (this.agreement[key] === null || this.agreement[key] == 'null') {
          this.agreement[key] = '';
        }
      }
      const saveid = 1;
      const body: any = new URLSearchParams();
      body.set('name', this.agreement.Name);
      body.set('Description', this.agreement.Description ? this.agreement.Description : '');
      body.set('ClientID', this.agreement.ClientID ? this.agreement.ClientID : '');
      if (this.newAgreementType) {
        body.set('newType', this.newAgreementType ? this.newAgreementType : '');
      } else {
        body.set('AgreementTypeID', this.agreement.AgreementTypeID);
      }
      if (this.newSubAgreementType) {
        body.set('newsubType', this.newSubAgreementType ? this.newSubAgreementType : '');
      } else {
        body.set('AgreementSubTypeID', this.agreement.AgreementSubTypeID ? this.agreement.AgreementSubTypeID : '');
      }
      if (this.newVendor) {
        body.set('Vendor', this.newVendor ? this.newVendor : '');
      } else {
        body.set('Vendor', this.agreement.Vendor ? this.agreement.Vendor : '');
      }
      body.set('siteID', this.agreement.SiteID ? this.agreement.SiteID : '');
      body.set('ContactID', this.agreement.ContactID ? this.agreement.ContactID : '');
      body.set('Number', this.agreement.Number ? this.agreement.Number : '');
      body.set('Consumed', this.agreement.Consumed ? this.agreement.Consumed : '');
      body.set('UnUsed', this.agreement.UnUsed ? this.agreement.UnUsed : '');
      body.set('Cost', this.agreement.Cost ? this.agreement.Cost : '');
      body.set('PurchasePrice', this.agreement.PurchasePrice ? this.agreement.PurchasePrice : '');
      body.set('SalePrice', this.agreement.SalePrice ? this.agreement.SalePrice : '');
      body.set('issuedate', issueDate);
      body.set('expiredate', expiredate);
      body.set('SerialNumber', this.agreement.serialNumber ? this.agreement.serialNumber : '');
      body.set('InstallDate', installDate);
      body.set('LinkClientID', this.agreement.ClientID ? this.agreement.ClientID : '');
      body.set('FolderTypeIDNew', 1);
      body.set('FollowUpBy', this.agreement.FollowUpBy ? this.agreement.FollowUpBy : '');
      body.set('FollowUpDate', followUpDate == null ? '' : followUpDate);
      body.set('workhistorynote', this.interactionNote ? this.interactionNote : '');
      body.set('Method', 'Edit');
      body.set('Deleted', 'False');
      body.set('Type', 'Agreement');
      body.set('UserID', this.agreement.userid);
      body.set('Table', 'invAgreements');
      body.set('TypeID', 'AgreementID');
      body.set('ID', this.agreement.AgreementID);
      // Clean notes first before saving
      body.set('Notes', resNote.notes);
      body.set('save_draft', resNote.save_draft);
      body.set('NoteBit', this.agreement.NoteBit == null || this.agreement.NoteBit == undefined ? false : this.agreement.NoteBit);
      this.newNotes = resNote.notes;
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
      if (templateTabData.updates) {
        templateTabData.updates.filter(x => { body.append(x.param, (x.value && x.value != undefined && x.value != "undefined" && x.value != "null") ? x.value : ''); });
      }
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

      // // Use the new object for template updates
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

      this.agreementsService.save(saveid, this.agreement.ClientID, body).subscribe(response => {
        if (response) {
          this.loader.hide();
          this.modalClose.emit();
          this.saving = false;
          this.toastr.success(this.translate.instant('langAgreementSavedSuccess'), null, { positionClass: 'toast-top-left' });


          if ((this.oldType != this.agreement.AgreementTypeID) || (this.oldClientId != this.agreement.ClientID)) {
            const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
            this.sidebarService.getLeftMenu(Number(clientId), true);
          }

          if (this.agreement && this.agreement.NoteBit || this.agreement.noteBitc)
            this.clearNoteBitLocalStorage('agreement', this.agreement.AgreementID, this.newNotes);

          const clientId = GlobalConstants.clientId;
          if (clientId && Number(GlobalConstants.clientId) !== Number(this.agreement.ClientID)) {
            this.clientIDChanged = true;
            this.sidebarService.getLeftMenu(this.agreement.ClientID);
          }

          if (!this.clientIDChanged) {
            this._emitter.emit();
          }

          if (closeModal) {
            this.close(closeModal);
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

  getTemplatesData(): HttpParams | boolean {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.agreement.AgreementID);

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

  validateChange(type) {
    switch (type) {
      case 'count':
        if (this.agreement.Number) {
          // if(this.agreement.Number < 2147483647) {
          //   this.agreementNumberCount = false;
          // } else {
          //   this.agreementNumberCount = true;
          // }
          if (!(/^[0-9]*$/.test(this.agreement.Number))) {
            this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForUnit'));
          }
        }
        else
          this.agreement.UnUsed = 0;

        if (this.agreement.Number.length == 18) {
          this.agreementNumberLength = true;
        } else {
          this.agreementNumberLength = false;
        }

        if (this.agreement.Consumed == null || this.agreement.Consumed == '') {
          this.agreement.Consumed = 0;
          this.agreement.UnUsed = Number(this.agreement.Number);
        }
        else if ((this.agreement.Consumed != null || this.agreement.Consumed != '') && this.agreement.Number!="") {
          this.agreement.UnUsed = Number(this.agreement.Number) - Number(this.agreement.Consumed);
        }
        else if ((this.agreement.UnUsed != null || this.agreement.UnUsed != '') && this.agreement.Number != "") {
          this.agreement.Consumed = Number(this.agreement.Number) - Number(this.agreement.UnUsed);
        }

        break;
      case 'unused':
        if (this.agreement.UnUsed) {
          if (!(/^-?(0|[1-9]\d*)?$/.test(this.agreement.UnUsed))) {
            this.toastr.error(this.translate.instant('langPleaseEnterOneDigit'));
          }
          if (this.agreement.UnUsed.includes('-') || this.agreement.UnUsed == 'NaN') {
            this.agreement.UnUsed = '';
          }
          if (this.agreement.UnUsed == null || this.agreement.UnUsed == '') {
            this.agreement.UnUsed = '';
          }

        }
        if (this.agreement.UnUsed.length == 18) {
          this.agreementNumberLength = true;
        } else {
          this.agreementNumberLength = false;
        }

        if (this.agreement.Consumed && this.agreement.UnUsed) {
          this.agreement.Number = Number(this.agreement.Consumed != null || this.agreement.Consumed != '' ? this.agreement.Consumed : 0)
            +
            Number(this.agreement.UnUsed != null || this.agreement.UnUsed != '' ? this.agreement.UnUsed : 0)
        }
        break;
      case 'consumed':
        if (this.agreement.Consumed) {
          if (!(/^-?(0|[1-9]\d*)?$/.test(this.agreement.Consumed))) {
            this.toastr.error(this.translate.instant('langPleaseEnterOneDigit'));
          }
          if (this.agreement.Consumed.includes('-') || this.agreement.Consumed == 'NaN') {
            this.agreement.Consumed = '';
          }
          if (this.agreement.Consumed == null || this.agreement.Consumed == '') {
            this.agreement.Consumed = '';
          }
          if (this.agreement.Consumed != null || this.agreement.Consumed != '') {
            if (Number(this.agreement.Consumed) < Number(this.agreement.Number))
              this.agreement.UnUsed = this.agreement.Number - this.agreement.Consumed
            else if (Number(this.agreement.Consumed) > Number(this.agreement.Number)) {
              this.toastr.error(this.translate.instant('langConsumedLicensesShouldLessThenNOU'));
              return;
            }
            else
              this.agreement.UnUsed = Number(this.agreement.Number) - Number(this.agreement.Consumed);
          }
        }
        else
          this.agreement.UnUsed = Number(this.agreement.Number) - 0;

        if (this.agreement.Consumed.length == 18) {
          this.agreementNumberLength = true;
        } else {
          this.agreementNumberLength = false;
        }

        if (this.agreement.Consumed &&  this.agreement.UnUsed) {
          this.agreement.Number = Number(this.agreement.Consumed != null || this.agreement.Consumed != '' ? this.agreement.Consumed : 0)
            +
            Number(this.agreement.UnUsed != null || this.agreement.UnUsed != '' ? this.agreement.UnUsed : 0);
        }
        
        break;
      case 'cost':
        if (this.agreement.Cost) {
          if (!(/^(\d*\.?)?\d*$/.test(this.agreement.Cost))) {
            this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForCost'));
          }
          // if(this.agreement.Cost < 2147483647) {
          //   this.agreementCostCount = false;
          // } else {
          //   this.agreementCostCount = true;
          // }
        }
        if (this.agreement.Cost.length == 16) {
          this.agreementCostLength = true;
        } else {
          this.agreementCostLength = false;
        }
        break;
      case 'PurchasePrice':
        if (this.agreement.PurchasePrice) {
          if (!(/^(\d*\.?)?\d*$/.test(this.agreement.PurchasePrice))) {
            this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForPurchasePrice'));
          }
        }
        if (this.agreement.PurchasePrice.length == 18) {
          this.agreementPurchaseLength = true;
        } else {
          this.agreementPurchaseLength = false;
        }
        break;
      case 'SalePrice':
        if (this.agreement.SalePrice) {
          if (!(/^(\d*\.?)?\d*$/.test(this.agreement.SalePrice))) {
            this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForSalePrice'));
          }
        }
        if (this.agreement.SalePrice.length == 18) {
          this.agreementSaleLength = true;
        } else {
          this.agreementSaleLength = false;
        }
        break;
    }
  }

  validateSubmit() {
    if (!this.agreement.Name) {
      this.toastr.error(this.translate.instant('langProvideAgreementName'));
      return false;
    }
    if (!this.agreement.AgreementTypeID || this.agreement.AgreementTypeID == 0) {
      this.toastr.error(this.translate.instant('langChooseAgreementType'));
      return false;
    }
    if (this.agreement.Number) {
      if (!(/^[0-9]*$/.test(this.agreement.Number))) {
        this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForUnit'));
        return false;
      }
    }
    if (this.agreement.UnUsed) {
      if (!(/^-?(0|[1-9]\d*)?$/.test(this.agreement.UnUsed))) {
        this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForUnused'));
        return false;
      }
    }
    if (this.agreement.Consumed) {
      if (!(/^-?(0|[1-9]\d*)?$/.test(this.agreement.Consumed))) {
        this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForConsumed'));
        return false;
      }
    }
    if (this.agreement.Cost) {
      if (!(/^(\d*\.?)?\d*$/.test(this.agreement.Cost))) {
        this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForCost'));
        return false;
      }
    }
    if (this.agreement.PurchasePrice) {
      if (!(/^(\d*\.?)?\d*$/.test(this.agreement.PurchasePrice))) {
        this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForPurchasePrice'));
        return false;
      }
    }
    if (this.agreement.SalePrice) {
      if (!(/^(\d*\.?)?\d*$/.test(this.agreement.SalePrice))) {
        this.toastr.error(this.translate.instant('langPleaseEnterOneDigitForSalePrice'));
        return false;
      }
    }
    return true;
  }

  saveAndClose() {
    this.onSubmit(true);
  }

  deleteFile(record) {
    this.loader.show();
    this.sharedService.deleteImage('Agreement', record.AgreementID, this.agreement.ClientID)
      .subscribe(response => {
        if (response.Status == 'File Deleted') {
          this.agreement.FileDeleted = true;
          this.agreement.fileNameRecover = this.agreement.FileName;
          this.agreement.FileName = '';
          this.toastr.success(this.translate.instant('langFileDeleteSuccess'));
        } else {
          this.toastr.error(this.translate.instant('langDeletingFileError'));
        }
        this.loader.hide();

      }, error => {
        this.loader.hide();
        throw error;
      });
  }

  recoverFile(record) {
    this.loader.show();
    this.sharedService.recoverImage('Agreement', record.AgreementID, record.ClientID)
      .subscribe(response => {
        if (response.Status == 'File Recovered') {
          this.agreement.FileDeleted = false;
          this.agreement.FileName = this.agreement.fileNameRecover;
          this.toastr.success(this.translate.instant('langRecoverFileSuccess'));
        } else {
          this.toastr.error(this.translate.instant('langRecoveringFileError'));
        }

        this.loader.hide();
      }, error => {
        this.loader.hide();
        throw error;
      });
  }

  checkLength(type) {
    switch (type) {
      case 'agreementName':
        if (this.agreement.Name.length == 100) {
          this.agreementNameLength = true;
        } else {
          this.agreementNameLength = false;
        }
        break;
      case 'agreementDescription':
        if (this.agreement.Description.length == 250) {
          this.agreementDescriptionLength = true;
        } else {
          this.agreementDescriptionLength = false;
        }
        break;
      case 'newType':
        if (this.newAgreementType.length == 100) {
          this.agreementNewTypeLength = true;
        } else {
          this.agreementNewTypeLength = false;
        }
        break;
    }
  }

  reset() {
    this.isSearch = false;
    this.isAddCredential = false;
    this.isAddRelationShip = false;
    this.isAddCredential = false;
    this.interactionNote = '';
    this.isAddAgreementType = false;
    this.newAgreementType = '';
    this.isAddSubAgreementType = false;
    this.newSubAgreementType = '';
    this.isAddVendor = false;
    this.newVendor = '';
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.isUpload = false;
    // this.objectList=undefined;
    this.credentialType = [];
    this.isApplyAll = false;

    this.selectUserGeneral = undefined;
    this.selectGroupGeneral = undefined;
    this.selectUserEdit = undefined;
    this.selectGroupEdit = undefined;
    this.selectUserDelete = undefined;
    this.selectGroupDelete = undefined;

    this.agreementNumberCount = false;
    this.agreementNumberLength = false;
    this.agreementCostCount = false;
    this.agreementCostLength = false;
    this.agreementNameLength = false;
    this.agreementDescriptionLength = false;
    this.agreementNewTypeLength = false;

    this.subType = [];
    localStorage.removeItem('isError');
    this.activeTabId = null;
    this.templateFieldsUpdates = [];
    this.exipireNotifValue = '';
    this.expirationOptions = [];
    this.ExpiringFrequency = '';
  }

  public onAgreementTypeChange() {
    this.subType = [];
    if (this.agreement.AgreementTypeID != 0) {
      this.agreementsService.getAgreementSubTypes(this.agreement.AgreementTypeID).subscribe(response => {
        this.subType = [];
        response.AgreementSubTypes.forEach((subType: AgreementSubType) => {
          this.subType.push({
            label: subType.AgreementSubTypeName,
            value: subType.AgreementSubTypeID
          });
        });
      }, error => {
        this.toastr.error(this.translate.instant('langGettingAgreementSubTypeError'));
        throw error;
      });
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

    this.sharedService.saveNoteDraft(this.agreement.ItemType, this.agreement.AgreementID, body).pipe(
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
    this.confirmationId = this.agreement.AgreementID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.agreement.ItemType, this.agreement.AgreementID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.agreement.Notes;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
    });
  }

  isHiddenField(fieldName: string) {
    if (this.agreement && this.agreement.HiddenFields) {
      return this.agreement.HiddenFields.find(f => f.Field === fieldName);
    }
    else {
      return false;
    }
  }

  validateRequiredFields(): { isValid: boolean, summary: string } {
    let valid = true;
    let summary = '';
    if (this.agreement) {
      const requiredFields = this.agreement.RequiredFields;
      for (const f of requiredFields) {
        if (f.Field === 'Name' && (!this.agreement.Name || this.agreement.Name.length === 0)) {
          summary += '<br/>&bull; Name is required';
          valid = false;
        }
        if (f.Field === 'Vendor' && (!this.agreement.Vendor || this.agreement.Vendor.length === 0)) {
          summary += '<br/>&bull; Vendor is required';
          valid = false;
        }
        if (f.Field === 'SiteID' && (!this.agreement.SiteID || this.agreement.SiteID.length === 0)) {
          summary += '<br/>&bull; Site is required';
          valid = false;
        }
        if (f.Field === 'Serial Number' && (!this.agreement.serialNumber || this.agreement.serialNumber.length === 0)) {
          summary += '<br/>&bull; Serial Number is required';
          valid = false;
        }
        if (f.Field === 'InstallDateName' && (!this.agreement.InstallDate || this.agreement.InstallDate.length === 0)) {
          summary += '<br/>&bull; Install Date is required';
          valid = false;
        }
        if (f.Field === 'Description' && (!this.agreement.Description || this.agreement.Description.length === 0)) {
          summary += '<br/>&bull; Description is required';
          valid = false;
        }
        if (f.Field === 'issuedate' && (!this.agreement.IssueDate || this.agreement.IssueDate.length === 0)) {
          summary += '<br/>&bull; Issue Date is required';
          valid = false;
        }
        if (f.Field === 'expiredate' && (!this.agreement.ExpireDate || this.agreement.ExpireDate.length === 0)) {
          summary += '<br/>&bull; Expire Date is required';
          valid = false;
        }
        if (f.Field === 'Number' && (!this.agreement.Number || this.agreement.Number.length === 0)) {
          summary += '<br/>&bull; Number is required';
          valid = false;
        }
        if (f.Field === 'Cost' && (!this.agreement.Cost || this.agreement.Cost.length === 0)) {
          summary += '<br/>&bull; Cost is required';
          valid = false;
        }
        if (f.Field === 'ContactID' && (!this.agreement.ContactID || this.agreement.ContactID.length === 0)) {
          summary += '<br/>&bull; Contact is required';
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

  public addFile(event): void {
    this.loader.show();
    const fileList = event.event.files;
    this.form = event.form;
    for (let i = 0; i < fileList.length; i++) {
      const url = `&ClientID=${this.agreement.ClientID}&Type=Agreement&ID=${this.agreement.AgreementID}`;
      const formData: FormData = new FormData();
      formData.append('file', fileList[i], fileList[i].name);
      this.sharedService.addFile(url, formData).subscribe(response => {
        if (response) {
          if (response.Error) {
            this.toastr.error(response.Error);
          } else {
            this.uploadedFiles.push(fileList[i].name);
            this.toastr.success(this.translate.instant('langFilUploadSuccess'));
            this.agreement.FileDeleted = false;
            this.agreement.FileName = fileList[i].name;
            this.isUpload = false;
          }
        } else {
          this.toastr.error(this.translate.instant('langFileUploadFailed'));
        }

        this.loader.hide();
      }, error => {
        this.toastr.error(this.translate.instant('langFileUploadFailed'));
        this.loader.hide();
      });
    }
    if (!fileList.length) {
      this.loader.hide();
    }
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
      this.getInteractionsForAgreement(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Security' && this.shouldLoadTab(tab.TabName))
      this.getSecurity(tab);
    else if (tab.TabName == 'DNS Info')
      this.isDNSExists = true;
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
        this.getInteractionsForAgreement(tab);
      else if (tab.TabName == 'Relationships')
        this.getRelationShips(tab);
      else if (tab.TabName == 'Security')
        this.getSecurity(tab);
      else if (tab.TabName == 'DNS Info')
        this.isDNSExists = true;
      else if (tab.TabName == 'Credentials')
        this.getCredentials(tab);
    }
  }

  ignoreInheritedCompanyGlobalBlockACLs(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    this.sharedService.ignoreGlobalBlock('Agreement', this.agreement.AgreementID, val).subscribe(response => {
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
    this.sharedService.ignoreGlobalAllow('Agreement', this.agreement.AgreementID, val).subscribe(response => {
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

  onSiteChange(site) {
    if (site?.id && site?.name) {
      this.agreement.SiteID = site.id;
      this.agreement.SiteName = site.name;
    } else {
      this.agreement.SiteID = null;
      this.agreement.SiteName = null;
    }
  }

  onContactChange(contact) {
    if (contact?.id && contact?.name) {
      this.agreement.ContactID = contact.id;
      this.agreement.ContactName = contact.name;
    } else {
      this.agreement.ContactID = null;
      this.agreement.ContactName = null;
    }
  }
}
