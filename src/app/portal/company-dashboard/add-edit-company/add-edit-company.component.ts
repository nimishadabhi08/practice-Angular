import {
  Component,
  HostBinding,
  OnInit,
  ViewChild,
  EventEmitter,
  Output,
  ViewEncapsulation,
  ElementRef,
  HostListener
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CompanyDashboardService } from '../company-dashboard.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from '../../../forms/elements/elements.data';
import { Utilities } from '../../../services/utilities';
import { AppConfig } from '../../../app.config';
import { KEYS } from '../../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { AddCredentialComponent } from '../../../shared/add-edit-credentials/add-edit-credentials.component';
import { ShareCredentialComponent } from '../../../shared/share-credentials/share-credentials.component';
import { SharedService } from '../../../shared/shared.service';
import { EditCompanyRelationshipModalComponent } from './edit-company-reationships/edit-company-relationship.component';
import { timer, Subscription } from 'rxjs';
import { AddAddressComponent } from '../../../shared/add-address/add-address.component';
import { DateFormatService } from '../../../services/date-format.service';
import { finalize } from 'rxjs/operators';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { FieldUpdate } from '../../../shared/models/custom-template.model';
import { PortalEditBase } from '../../base-classes/portal-edit-base';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../components/loader/loader.service';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { Tab } from '../../../shared/models/tab.model';
import { ParsingUtils } from '../../utils/parsing.utils';
import { PrimeOption } from '../../../shared/models/prime-option.model';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

declare let jQuery: any;
declare let moment: any;

@Component({
  selector: 'add-edit-company',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-company.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddEditCompanyModal extends PortalEditBase implements OnInit {

  @HostBinding('class') classes = 'company-edit';
  @ViewChild('addEditCompanyModal', { static: true }) public addEditCompanyModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @Output() _updateScoreBoard: EventEmitter<any> = new EventEmitter<any>();
  @Output() removeAddress: EventEmitter<number> = new EventEmitter<number>();
  @ViewChild('addAddressModal', { static: true }) addAddressModal: AddAddressComponent;
  @ViewChild('addEditCredentialModal') addEditCredentialModal: AddCredentialComponent;
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditCompanyRelationshipModalComponent;
  @ViewChild('shareCredentialModal', { static: true }) shareCredentialModal: ShareCredentialComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  @ViewChild('pop') pop;
  @Output() _refreshSelectedCompanyGlobally: EventEmitter<any> = new EventEmitter();
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  public companyGroupList: PrimeOption[] = [];
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() _emitterForPagination: EventEmitter<any> = new EventEmitter<any>();
  emptyRelationships: boolean;
  isSheetTab: boolean = false;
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
  company: any;
  clientIDChanged: boolean = false;
  page: string;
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
  companyValue: any;
  objectList: any;
  objectMessage: string;
  isTab: boolean = false;
  accessLevel: number = 0;
  credentialValue: any;
  isAddCredential: boolean = false;
  clientType: any[] = [];
  isAddType: boolean = false;
  isAddStatus: boolean = false;
  newCompanyType: string;
  newStatusType: string;
  isEditUsernamePassword: boolean = false;
  overwriteExistingFiles: boolean = true;
  newUserName: string = '';
  newPassword: string = '';
  address: any[] = [];
  accountManager: any[] = [];
  secondaryUser: any[] = [];
  engineer: any[] = [];
  status: any[] = [];
  diagram: any[] = [];
  logo: any[] = [];
  siteList: any[] = [];
  users: any[] = [];
  contacts: any[] = [];
  displayAddress: boolean = false;
  isAddInteraction: boolean = false;
  interactions: any[] = [];
  note: string = '';
  userid: any;
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  nameLength: boolean = false;
  sloganLength: boolean = false;
  accountLength: boolean = false;
  descLength: boolean = false;
  repersentativeLength: boolean = false;
  teleLength: boolean = false;
  saletelLength: boolean = false;
  uploadFile: boolean = false;
  fileLists: boolean = false;
  uploadedFiles: any[] = [];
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
  credentialsAdd: any;
  newType: boolean = false;
  credentialsTypeError: boolean = false;
  credentialsUsernameError: boolean = false;
  errorhtml: any = '';
  Fields: any[] = [];
  clientId: any;
  accountLink: any;
  referenceIds: any[] = [];
  noteBit: boolean = true;
  notesHTML: boolean = true;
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
  keyData: any = [];
  editKeyId: any;
  deleteKeyId: any;
  searchPortalResult: any;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  editModal: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  RemoteAccessHTML: boolean = true;
  saving: boolean = false;
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  public selectedAddressId: any;
  logoName: string = '';
  isUpload: boolean = false;
  public readonly generalNoteText: string = 'Specify special instructions for this Company';
  public readonly remoteAccessNoteText: string = 'Specify access methods for this Company';

  accessDeniedResponse: any = null;
  public companySearchResult: any[] = [];
  public selectedRelationshipCompany: string;
  public selectedRelationshipCompanyName: string;
  scoreboards: any[] = [];
  selectedScoreboard: string = '';
  public templateFieldsUpdates: FieldUpdate[] = [];
  mainContacts: any[] = [];
  companyGroupID: any[] = [];
  companyGroupSelected: string = '';
  isRemoteAccessTab: boolean = false;
  iswebsiteError: boolean = false;
  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private _config: AppConfig,
    public el: ElementRef,
    private storageManager: LocalStoreManager,
    protected companyServices: CompanyDashboardService,
    protected utilities: Utilities,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private sidebarService: SidebarService,
    private _dateFormatService: DateFormatService,
    private currentCompanyService: CurrentCompanyService,
    private translate: TranslateService,
    private loader: LoaderService,
    private modals: ModalsService,
    private helpers: Helpers
  ) {
    super(modals);
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.current_user)
      this.modal = {
        length: this.current_user.PGLength,
        lowerCase: this.current_user.PGLC == 'on' ? true : false,
        upperCase: this.current_user.PGUC == 'on' ? true : false,
        Numeric: this.current_user.PGN == 'on' ? true : false,
        spclChar: this.current_user.PGSC == 'on' ? true : false
      };

    this.company = {
      Name: '',
      webSite: '',
      telephone: '',
      fax: 0,
    };

    this.companyValue = {
      company: ''
    };

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };

    this.setCredentialAddModel();
    this.config = _config.getConfig();
  }

  ngOnInit(): void {
    $("#editcompany").attr("name", Math.random().toString(36).replace(/[^a-z]+/g, '').substr(2, 10));
    this.addEditCompanyModal.onHidden.subscribe(() => {
      if (this.siteEntitySearch) {
        this.siteEntitySearch.resetSearch();
      }
    });
  }

  show(company: any, paginationObject?): void {
    this.reset();
    this.loader.show();
    this.companyValue = company;
    this.clientId = company.clientID;
    this.page = company.page;
    this.isEditUsernamePassword = false;
    this.isAddCredential = false;
    this.getDateTimeFormat();
    this.template = company.template;
    this.paginationObject = paginationObject;
    if (this.template) {
      this.templateTab(this.template.TabID);
    }

    this.getCompany(company.clientID);
    if (localStorage.getItem('companyTab') != '' || localStorage.getItem('companyTab') != null)
      this.isTab = localStorage.getItem('companyTab') == 'true' ? true : false;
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
      this.router.navigate(['app/companies/' + this.company.ClientTypeID], { queryParams: { ClientID: this.company.ClientID } });
    } else {
      this.router.navigate(['app/companies/' + this.company.ClientTypeID], { queryParams: { ClientID: 0 } });
    }
  }
  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/companies/' + this.company.ClientID]);
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.company.ClientID);
    this.editModal = false;
    this._emitterForPagination.emit(this.paginationObject);
    this.addEditCompanyModal.hide();
  }
  reloadCurrentRoute() {
    let currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentUrl]);
    });
  }
  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  getCompany(clientID) {
    this.companyServices.getCompany(clientID, 'Edit').subscribe(response => {
      if (response) {
        if (response.AccessDenied) {
          //this.toastr.error(response.Message, "", {
          //  enableHtml: true
          //});
          this.accessDeniedResponse = response;
          this.accessDeniedModal.show();
          this.loader.hide();
        }
        else if (response.Error) {
          this.toastr.error(response.Error, "", {
            enableHtml: true,
            timeOut: 3000
          });
          this.loader.hide();
        }
        else {
          this.company = response;
          this.oldType = response.ClientTypeID;
          this.oldClientId = response.ClientID;
          this.selectedRelationshipCompany = this.company.clientname ? this.company.clientname : '';
          this.selectedRelationshipCompanyName = this.company.clientname ? this.company.clientname : '';
          this.selectedAddressId = this.company.AddressID;

          //   if (this.account.Description == null)
          //     this.account.Description = '';
          this.company.startdate = this.company.startdate ? new Date(this.company.startdate) : undefined;
          if (this.company.startdate == undefined) {
            this.company.startdate = new Date();
          }

          if (this.company.Diagram)
            this.company.Diagram = +this.company.Diagram;

          if (this.company.showscoreboard == "1")
            this.company._showscoreboard = true;
          else
            this.company._showscoreboard = false;

          this.clientType = [];
          this.address = [];
          this.siteList = [];
          this.accountManager = [];
          this.secondaryUser = [];
          this.engineer = [];
          this.status = [];
          this.diagram = [];
          this.logo = [];
          this.users = [];
          this.contacts = [];

          if (response.hasOwnProperty("Warning") && response.Warning) {
            this.toastr.warning(response.Warning, '', {
              timeOut: 4000,
              enableHtml: true
            });
          }

          if (this.company.notebit || this.company.NoteBit)
            this.noteBit = true;
          else
            this.noteBit = false;

          //this.noteBit = this.company.notebit || this.company.NoteBit ? this.company.notebit || this.company.NoteBit : false;
          this.scoreboards = [];
          //this.notesHTML = this.company.NotesHTML ? this.company.NotesHTML : false;
          //this.RemoteAccessHTML = this.company.RemoteAccessHTML;

          this.users.push({ label: "Select Engineer", value: 0 });
          this.contacts.push({ label: "Select Main Contact", value: 0 });
          this.clientType.push({
            label: 'Select Type',
            value: null
          });
          if (this.company.Dropdowns) {
            this.company.Dropdowns.filter(y => {
              if (y.clientTypeID)
                y.clientTypeID.filter(x => {
                  this.clientType.push({ label: x.ClientType, value: +x.ClientTypeID });
                });
              if (y.SiteID)
                y.SiteID.filter(x => {
                  this.siteList.push({ label: x.Name, value: +x.SiteID });
                });
              if (y.Addresses)
                y.Addresses.filter(x => {
                  this.address.push({ label: x.Address, value: +x.AddressID });
                });

              //if (y.AccountManagerID) {
              //  this.accountManager.push({ label: "Select Account Manager", value: 0 });
              //  y.AccountManagerID.filter(x => {
              //    this.accountManager.push({ label: x.UserFullName, value: +x.UserID });
              //  });
              //}
              //if (y.SecondaryUserID) {
              //  this.secondaryUser.push({ label: 'Select Engineering Team', value: 0 })
              //  y.SecondaryUserID.filter(x => {
              //    this.secondaryUser.push({ label: x.GroupName, value: +x.GroupID });
              //  });
              //}
              //if (y.EngineerID)
              //  y.EngineerID.filter(x => {
              //    this.engineer.push({ label: x.User, value: +x.UserID });
              //  });

              if (y.Status)
                y.Status.filter(x => {
                  this.status.push({ label: x.Status, value: x.StatusID });
                });
              if (y.diagram) {
                y.diagram.filter(x => {
                  this.diagram.push({ label: x.DocName, value: +x.DocumentID });
                });
                if (this.company.Diagram)
                  this.company.Diagram = Number(this.company.Diagram);
                if (!this.company.Diagram && this.diagram.length > 0)
                  this.company.Diagram = this.diagram[0].value;
              }
              if (y.logoID)
                y.logoID.filter(x => {
                  if (this.company.LogoID == x.DocumentID) {
                    this.logoName = x.DocName;
                  }
                  this.logo.push({ label: x.DocName, value: +x.DocumentID });
                });
              if (y.UserID)
                y.UserID.filter(x => {
                  this.users.push({ label: x.UserFullName, value: +x.UserID });
                });
              //if (y.ContactID)
              //  y.ContactID.filter(x => {
              //    this.contacts.push({ label: x.FullName, value: +x.ContactID });
              //  });

              if (y.Scoreboards) {
                for (const s of y.Scoreboards) {
                  this.scoreboards.push({ label: s.ScoreboardName, value: +s.ScoreboardID })
                }
              }
            });
          }

          this.updateAddressText(this.address);
          this.newCompanyType = '';
          const companyKeys = Object.keys(this.company);
          for (const key of companyKeys) {
            if (this.company[key] === null || this.company[key] == 'null') {
              this.company[key] = '';
            }
          }

          if (document.getElementById('tab-CustomTemplate'))
            document.getElementById('tab-CustomTemplate').className = 'tab-pane';

          this.company.Tabs.filter(x => {
            if (document.getElementById('tab-Notes')) {
              document.getElementById('tab-Notes').className = 'tab-pane';
            }

            this.utilities.setUpActiveTab(x);
          });

          this.templateTabs = this.company.Tabs.filter(x => x.TabType == 'Templates');
          this.company.Tabs = this.company.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');

          this.preloadTabs(this.company.Tabs);

          if (this.company.notes)
            this.company.notes = this.company.notes.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>");

          this.mainContacts = this.company.MainContacts;

          this.mainContacts.forEach((mainContact) => {
            mainContact.contacts = [];

            mainContact.contacts.push({ label: "Select " + mainContact.Name, value: "" });
            mainContact.selectedContactId = "";
            mainContact.oldselectedContactId = "";
            var options = mainContact.Options ? JSON.parse(mainContact.Options) : [];
            options.forEach((contact) => {
              mainContact.contacts.push({ label: contact.Name, value: +contact.ID });

              if (contact.selected) {
                mainContact.selectedContactId = contact.ID;
                mainContact.oldselectedContactId = contact.ID;
              }
            })
          });

          this.getCompanyGroupList();
          this.addEditCompanyModal.show();
          if (this.template) {
            this.templateTabActive();
          }
        }

        this.loader.hide();
      }

      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  options() {
      var options = this.utilities.options(this.config, this.clientId, 'Company');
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
    this.sharedService.ObjectList('Company', event.value, method, this.clientId, this.objectClientId)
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
    localStorage.setItem('companyTab', this.isTab.toString());
  }
  addAddress(val, addressId?) {
    this.addAddressModal.show(val, addressId, this.clientId, this.company.clientname);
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

  public deleteAddress(addressId: number) {
    const addressName = this.address.find(i => i.value === addressId).label;
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Address: ${addressName}?`;
    this.confirmationMessageHeader = 'Delete Address';
    this.confirmationId = addressId.toString();
    this.confirmationType = 'Address';
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.clientId, this.clientId, 'Client').subscribe(response => {
      if (response) {
        this.relationshipInfo = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
      this.loading = false;
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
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
    this.editRelationshipModal.show(relation, this.clientId);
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
      AccountsType: 'Company',
      Accounts_id: this.companyValue.clientID,
      Notes: relationshipAdd.relationshipNote

    };
    this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {
      if (response && response.Save == "Success") {
        this.toastr.success(this.translate.instant('langRelationshipAdded'));
        this.isAddRelationShip = false;
        const link = {
          Notes: relationshipAdd.relationshipNote,
          link: 'Company',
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
    if (this.company.clientname.length == 100) {
      this.nameLength = true;
    } else {
      this.nameLength = false;
    }
  }
  changeSlogan() {
    if (this.company.slogan.length == 250) {
      this.sloganLength = true;
    } else {
      this.sloganLength = false;
    }
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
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
    this.selectedRelationshipCompany = selectedCompany.name;
    this.selectedRelationshipCompanyName = selectedCompany.name;
    this.objectClientId = selectedCompany.id;
    this.companySearchResult = [];
    this.isSearch = false;
    this.searchValue = '';
    this.selectObjectsChanged({ value: this.accountLink });
  }

  search(val) {
    this.loader.show();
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
      this.loader.hide();
    }, error => {
      console.log('error', error);
      this.loader.hide();
    });
  }
  searchAllCompanyClicked(value) {
    this.selectedRelationshipCompany = '';
    this.objectClientId = '0';
    this.selectedRelationshipCompanyName = 'ALL';
    this.selectObjectsChanged({ value: this.accountLink });
  }
  selectcompany(result, val) {
    this.selectedRelation = result;
    switch (val) {
      case 1:
        this.company.parentclientname = result.name;
        this.company.ParentClientID = result.clientId;
        break;
      case 2: this.relationshipAdd.relationshiptype = result.name;
        this.relationshipAdd.icon = result.icon;
        this.company.clientname = result.name;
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
    this.company.parentclientname = '';
    this.company.ParentClientID = 0;
  }

  saveAndClose() {
    this.onSubmit(true);
  }

  templateTab(tabId) {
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
      Link1ID: this.clientId,
      Link2ID: +relation.id,
      Link2: this.accountLink,
      Link1: 'Company',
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

  setCredentialAddModel() {
    this.credentialsAdd = {
      Type: '0',
      Description: '',
      Url: '',
      Username: '',
      Password: '',
      ItemID: '',
      ItemType: 'Account'
    };
  }

  addFile(event) {
    this.loader.show();
    const fileList = event.files;

    for (let i = 0; i < fileList.length; i++) {
      let url = `${'&ClientID='}${this.clientId}`;
      url += '&Type=Logo';
      url += `&ID=${this.clientId}`;
      const formData: FormData = new FormData();
      formData.append('file', fileList[i], fileList[i].name);
      this.logoName = fileList[i].name;
      this.sharedService.addFile(url, formData).subscribe(response => {
        if (response) {
          if (response.Error) {
            this.toastr.error(this.translate.instant('langFileUploadFailed'));
          } else {
            this.company.LogoID = response.LogoID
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

  reset() {
    this.logoName = "";
    this.clearMessage = false;
    this.isAddInteraction = false;
    this.isSearch = false;
    this.isEditUsernamePassword = false;
    this.isAddCredential = false;
    this.isAddRelationShip = false;
    this.isAddType = false;
    this.isAddStatus = false;
    this.isAddCredential = false;
    this.noteBit = true;
    this.notesHTML = true;
    this.RemoteAccessHTML = true;
    this.note = '';
    this.newCompanyType = '';
    this.newStatusType = '';
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.isUpload = false;
    this.showpassword = false;
    this.clearUsername = false;
    // this.objectList=undefined;
    this.setCredentialAddModel();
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
    this.templateFieldsUpdates = [];
    this.activeTabId = null;
    this.iswebsiteError = false;
  }

  updateAddress(address) {
    this.address.filter(x => {
      if (x.value == address.value) {
        x.label = address.label;
      } else {
        // tslint:disable-next-line: no-shadowed-variable
        const selectedAddress = this.address.filter(x => x.value == address.value);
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

  getSecurity(tab: any) {
    this.loader.show();
    this.companyServices.getSecurity(this.clientId, this.clientId).subscribe(response => {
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
    this.companyServices.addUser(this.clientId, section, userId).subscribe(response => {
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

          this.selectGroupGeneral = undefined;
          this.selectGroupEdit = undefined;
          this.selectGroupDelete = undefined;
          this.toastr.success(this.translate.instant('langUserAddSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langAddUserFailed'));
        this.loader.hide();
        this.isUserGroupsAdd = false;
      }
    }, error => {
      this.isUserGroupsAdd = false;
      this.toastr.error(this.translate.instant('langAddUserFailed'));
      this.loader.hide();
    });
  }

  addGroup(section, groupId, group, type) {
    this.isUserGroupsAdd = true;
    const newGroup = group;
    this.companyServices.addGroup(this.clientId, section, groupId).subscribe(response => {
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

        this.selectUserGeneral = undefined;
        this.selectUserEdit = undefined;
        this.selectUserDelete = undefined;
        this.toastr.success(this.translate.instant('langGroupAddedSuccessfully'));
      } else
        this.toastr.error(this.translate.instant('langAddGroupFailed'));
      this.loader.hide();
      this.isUserGroupsAdd = false;
    }, error => {
      this.isUserGroupsAdd = false;
      this.toastr.error(this.translate.instant('langAddGroupFailed'));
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
      this.confirmationMessage = 'The above will replace existing ACLs for all Accounts. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all accounts';
      this.confirmationId = this.clientId;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  confirmApplyToAll(val) {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('Company', this.clientId, this.clientId).subscribe(response => {
        if (response) {
          if (response.Save == 'Success') {
            this.toastr.success(this.translate.instant('langSettingAppliedToAllAcc'));
          } else
            this.toastr.error(this.translate.instant('langErrorWhileApplySettingToAcc'));
          this.loader.hide();
        }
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

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      // case "Credential": this.confirmDeleteCredential(val); break;
      case 'Relation': this.confirmDeleteRelation(val); break;
      // case "Interaction": this.confirmDeleteInteraction(val); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
      case 'Address': this.confirmDeleteAddress(val); break;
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

        if (this.company.AddressID === id) {
          this.company.AddressID = null;
          this.removeAddress.emit(this.companyValue.clientID);
        } else {
          this.selectedAddressId = this.company.AddressID;
        }

        this.toastr.success(this.translate.instant('langAddressDeletedSuccess'));
      }

      this.closeConfirmation();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeletingAddress'));
      throw error;
    });
  }

  blockUsers(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.blockUsers('Company', this.clientId, val).subscribe(response => {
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
    this.sharedService.blockClient('Company', this.clientId, val).subscribe(response => {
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

  denyClient(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    // const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.denyClient(this.clientId, val).subscribe(response => {
      if (response.Save == 'Success') {
      } else
        this.toastr.error(this.translate.instant('langSomethingWentWrongTryAgain'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langSomethingWentWrongTryAgain'));
      this.loader.hide();
    });
  }

  deleteACL(section, ACLID, ACLEditID, ACLDeleteID) {
    this.loader.show();
    this.sharedService.deleteACL('Company', this.clientId, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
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
    this.sharedService.changeACL('Company', this.clientId, ACLID, allow).subscribe(response => {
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

  async onSubmit(val?) {
    this.loader.show();

    const validationResponse = this.validateRequiredFields();
    if (!validationResponse.isValid) {
      this.toastr.error(this.translate.instant('langPleaseReview') + ':' + validationResponse.summary, '', { enableHtml: true });
      this.loader.hide();
      return;
    }

    this.saving = true;
    if (!this.company.ClientTypeID) {
      this.toastr.error(this.translate.instant('langTypeRequired'));
      this.loader.hide();
      this.saving = false;
      return;
    }

    if (!this.company.clientname) {
      this.toastr.error(this.translate.instant('langPleaseenteracompanyname'), null);
      this.loader.hide();
      this.saving = false;
      return;
    }
    else {
      if (this.checkFieldValid(this.company.clientname)) {
        this.toastr.error(this.translate.instant('langPleaseenteracompanyname'), null);
        this.loader.hide();
        this.saving = false;
        return;
      }
    }

    var checkRelationValue = this.checkRelationAdded(this.relationshipInfo, this.selectedRelation);
    if (checkRelationValue) {
      this.toastr.error(this.translate.instant('langAddRelationshipSaveOrNot'));
      this.loader.hide();
      this.saving = false;
      return;
    }

    if (this.iswebsiteError) {
      this.toastr.error(this.translate.instant('langPleaseReview') + ': ' + this.translate.instant('langWebsiteInvalid'));
      this.loader.hide();
      this.saving = false;
      return;
    }

    localStorage.setItem('isError', 'true');
    const templateTabData: any = this.getTemplatesData();
    if (templateTabData) {

      let startdate = this.company.startdate ? new Date(this.company.startdate) : '';
      startdate = this.sharedService.convertDate(startdate);

      const companyKeys = Object.keys(this.company);
      for (const key of companyKeys) {
        if (this.company[key] === null || this.company[key] == 'null') {
          this.company[key] = '';
        }
      }

      const saveid = 1;
      const body: any = new URLSearchParams();
      body.set('ClientName', this.company.clientname ? this.company.clientname.trim() : '');
      body.set('Slogan', this.company.slogan ? this.company.slogan : '');
      body.set('Abbreviation', this.company.Abbreviation ? this.company.Abbreviation : '');
      body.set('diagram', this.company.Diagram ? this.company.Diagram : 0);
      body.set('Industry', this.company.Industry ? this.company.Industry : '');

      if (this.isAddStatus) {
        body.set('status', this.newStatusType ? this.newStatusType : '');
      } else {
        body.set('status', this.company.Status ? this.company.Status : '');
      }

      body.set('StartDate', startdate ? startdate : '');
      if (this.company.website) {
        await this.helpers.parseURLMetaData(this.company.website).then(function (metaData) {
          body.set('URLMetaData', metaData ? metaData : '');
        })
      }
      else
        body.set('URLMetaData', "");
      body.set('WebSite', this.company.website ? this.company.website : '');
      body.set('SiteID', this.company.SiteID ? this.company.SiteID : '');
      body.set('addressid', this.selectedAddressId ? this.selectedAddressId : '');
      body.set('LinkClientID', this.companyValue.clientID ? this.companyValue.clientID : '');
      body.set('notebit', this.noteBit);
      body.set('noteshtml', this.notesHTML);
      body.set('CompanyNotes', this.company.notes ? this.company.notes : '');
      body.set('RemoteAccessHTML', this.RemoteAccessHTML);
      body.set('remoteaccess', this.company.RemoteAccess ? this.company.RemoteAccess : '');
      //body.set('UserID', this.company.UserID ? this.company.UserID : '');
      //body.set('SecondaryUserID', this.company.SecondaryUserID ? this.company.SecondaryUserID : '');
      //body.set('AccountManagerID', this.company.AccountManagerID ? this.company.AccountManagerID : '');
      //body.set('ContactID', this.company.ContactID ? this.company.ContactID : '');
      body.set('clientTypeID', this.company.ClientTypeID);
      body.set('logoID', this.company.LogoID ? this.company.LogoID : '');
      body.set('ParentClientID', this.company.ParentClientID ? this.company.ParentClientID : 0);
      body.set('ScoreboardID', this.company.ScoreboardID ? this.company.ScoreboardID : 0);
      this.companyGroupSelected = '';
      if (this.companyGroupID.length > 0) {
        this.companyGroupID.forEach((item, index) => {
          if (this.companyGroupID.length - 1 != index) {
            this.companyGroupSelected += item.value + ',';
          } else {
            this.companyGroupSelected += item.value;
          }
        });
        body.set('CompanyGroupID', this.companyGroupSelected);
      }
      else
        body.set('CompanyGroupID', "0");

      if (!this.utilities.isNullOrWhiteSpace(this.newCompanyType)) {
        body.set('ClientType', this.newCompanyType);
        body.delete('clientTypeID');
      }
      this.newNotes = this.company.notes;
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

      if (this.accessLevel == 100) {
        this.mainContacts.forEach((contact) => {
          body.set(contact.FormName, contact.selectedContactId);
        });
      }
      else if (this.accessLevel == 0) {
        this.mainContacts.forEach((contact) => {
          body.set(contact.FormName, contact.oldselectedContactId);
        });
      }
      else if (this.accessLevel == 1 || this.accessLevel == 10) {
        this.mainContacts.forEach((contact) => {

          var canChangeAllow = false;
          contact.contacts.forEach((_contact) => {
            if (contact.IsItGroup == false && contact.ShowUsersOnly == true) {
              if (_contact.value == Helpers.getUserID(this.current_user))
                canChangeAllow = true;
            }
            else {
              canChangeAllow = true;
            }
          });

          if (canChangeAllow)
            body.set(contact.FormName, contact.selectedContactId);
          else
            body.set(contact.FormName, contact.oldselectedContactId);
        });
      }


      this.companyServices.save(saveid, this.company.ClientID, body).subscribe(async response => {
        if (response) {

          var self = this;
          var doProcess = function () {

            if (self.oldType != self.company.ClientTypeID || (self.oldClientId != self.company.ClientID)) {
              const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
              self.sidebarService.getLeftMenu(Number(clientId), true);
            }

            self.saving = false;
            self.isAddType = false;
            self.loader.hide();
            self.modalClose.emit();
            self.toastr.success('Company saved successfully', null, { positionClass: 'toast-top-left' });
            if (!self.clientIDChanged) {
              self._emitter.emit();
            }
            if (val) {
              self.close(val);
            }
          }

          if (this.company && this.company.NoteBit || this.company.noteBitc)
            this.clearNoteBitLocalStorage("company", this.company.ClientID, this.newNotes);

          if (!this.utilities.isNullOrWhiteSpace(this.newCompanyType)) {
            await this.companyServices.getCompany(this.clientId, 'Edit').subscribe(response => {
              if (response) {

                this.company = response;
                this.clientType = [];
                this.newCompanyType = "";

                this.clientType.push({
                  label: 'Select Type',
                  value: null
                });

                if (this.company.Dropdowns) {
                  this.company.Dropdowns.filter(y => {
                    if (y.clientTypeID)
                      y.clientTypeID.filter(x => {
                        this.clientType.push({ label: x.ClientType, value: +x.ClientTypeID });
                      });
                  });
                }
              }
            }, error => {
              console.log('error: ', error);
            });

            doProcess();
          }
          else
            doProcess();

        }
      }, error => {
        this.loader.hide();
        this.saving = false;
        this.toastr.error(this.translate.instant('langEditingCompanyError'), null, { positionClass: 'toast-top-left' });
        throw error;
      });

    } else {
      this.loader.hide();
      this.saving = false;
    }
  }

  getTemplatesData() {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.clientId);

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

  public notebit(event) {
    this.noteBit = !this.noteBit;
  }

  public redirectToObjectList(objectType: string, query: string) {
    const queryArr = query.split("&");
    let queryString = queryArr[queryArr.length - 1];

    if (!queryString) {
      this.toastr.error(this.translate.instant('langRedirectingError'));
      return;
    }

    queryString = `?${queryString}&Scoreboard=1`;
    const url = this.utilities.getURL(objectType) + queryString;

    this.router.navigateByUrl(url);

  }

  async onScoreboardChange(event: any) {
    const selectedScoreboardId = this.company.ScoreboardID;
    if (selectedScoreboardId) {
      await this.onShowHideScoreboard(true);
    }
    else {
      await this.onShowHideScoreboard(false);
    }
    if (selectedScoreboardId == 0)
      this.company.ScoreBoard = [];

    else {
      // We must refresh the company Scoreboard item
      const data = await this.sharedService.getRelatedScoreboardFetch(selectedScoreboardId);
      const items = data.datagrid.map(i => ({
        QueryID: i.QueryID,
        Color: i.Color,
        Description: i.Description.Description,
        Icon: i.Description.Icon,
        ItemType: i.Description.ObjectType,
        NotApplicable: false,
        Percentage: i.Percentage,
        PointValue: i.PointValue,
        QueryName: i.Description.Title,
      }));

      this.company.ScoreBoard = {
        Items: items
      };
    }
  }

  async onShowHideScoreboard(show?: boolean) {
    this.loader.show();
    try {
      const response = await this.companyServices.showHideDashboard(this.clientId, show !== undefined && show !== null ? show : this.company._showscoreboard).toPromise();
      if (response) {
        if (response.Status == 'Failed') {
          this.toastr.error(response.Error);
        } else {
          // this.toastr.success(response.Message);
          this._emitter.emit();
          if (this.company._showscoreboard && this.company.ScoreBoard == undefined)
            this.getScoreboard();
        }
      }
      this.loader.hide();
    }
    catch (error) {
      console.log(error);
      this.loader.hide();
    }
  }

  getScoreboard() {
    this.loader.show();
    this.companyServices.getScoreboard(this.clientId)
      .subscribe(response => {
        if (response) {
          this.company.ScoreBoard = response;
        }
        this.loader.hide();
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  makQueryCompleteUnMark(item: any) {
    this.loader.show();
    if (item.NotApplicable) {
      this.companyServices.scoreboardQueryUnMark(this.clientId, item.QueryID)
        .subscribe(response => {
          if (response) {
            this.toastr.success(response.Message);
            item.NotApplicable = false;
            this._updateScoreBoard.emit(this.company.ScoreBoard);
          }
          this.loader.hide();
        }, error => {
          console.log(error);
          this.loader.hide();
        });
    }
    else {
      this.companyServices.scoreboardQueryComplete(this.clientId, item.QueryID)
        .subscribe(response => {
          if (response) {
            this.toastr.success(response.Message);
            item.NotApplicable = true;
            this._updateScoreBoard.emit(this.company.ScoreBoard);
          }
          this.loader.hide();
        }, error => {
          console.log(error);
          this.loader.hide();
        });
    }
  }

  onSheetsClick() {
    this.isSheetTab = true;
  }

  isHiddenField(fieldName: string) {
    if (this.company && this.company.HiddenFields) {
      return this.company.HiddenFields.find(f => f.Field === fieldName);
    }
    else {
      return false;
    }
  }

  validateRequiredFields(): { isValid: boolean, summary: string } {
    let valid = true;
    let summary = '';
    if (this.company) {
      const requiredFields = this.company.RequiredFields;
      for (const f of requiredFields) {
        if (f.Field === 'Slogan' && (!this.company.slogan || this.company.slogan.length === 0)) {
          summary += '<br/>&bull; Slogan is required';
          valid = false;
        }
        if (f.Field === 'Abbreviation' && (!this.company.Abbreviation || this.company.Abbreviation.length === 0)) {
          summary += '<br/>&bull; Abbreviation is required';
          valid = false;
        }
        if (f.Field === 'Diagram' && (!this.company.Diagram || this.company.Diagram.length === 0)) {
          summary += '<br/>&bull; Diagram is required';
          valid = false;
        }
        if (f.Field === 'startdate' && (!this.company.startdate || this.company.startdate.length === 0)) {
          summary += '<br/>&bull; startdate is required';
          valid = false;
        }
        if (f.Field === 'WebSite' && (!this.company.website || this.company.website.length === 0)) {
          summary += '<br/>&bull; WebSite is required';
          valid = false;
        }
        if (f.Field === 'addressID' && (!this.selectedAddressId || this.selectedAddressId.length === 0 || this.selectedAddressId === '0')) {
          summary += '<br/>&bull; addressID is required';
          valid = false;
        }
        if (f.Field === 'LogoID' && (!this.logoName || this.logoName.length === 0)) {
          summary += '<br/>&bull; LogoID is required';
          valid = false;
        }
        if (f.Field === 'Notes' && (!this.company.notes || this.company.notes.length === 0)) {
          summary += '<br/>&bull; Notes is required';
          valid = false;
        }
        if (f.Field === 'remoteaccess' && (!this.company.RemoteAccess || this.company.RemoteAccess.length === 0)) {
          summary += '<br/>&bull; remoteaccess is required';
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
   * Callback when a field has been updated.
   * 
   * @param updates is the updates array for the fields.
   */
  onTemplateFieldsUpdate(updates: FieldUpdate[]) {
    this.templateFieldsUpdates = Helpers.handleTemplateFieldUpdates(updates, this.templateFieldsUpdates);
  }

  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    this.setCurrentTab(tab.TabName);
    if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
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
      if (tab.TabName == 'Relationships')
        this.getRelationShips(tab);
      else if (tab.TabName == 'Security')
        this.getSecurity(tab);
    }
  }

  validateContact() {
    var flag = true;

    if (this.accessLevel !== 100) {
      return true;
    }

    this.mainContacts.forEach((contact) => {
      var selectedContactId = contact.selectedContactId;
      if (contact.IsDefaultContact && (selectedContactId == "" || selectedContactId == null)) {
        this.toastr.error(this.translate.instant('langPleaseSelect') + " " + contact.Name);
        flag = false;
      }
      else if (contact.IsDefaultEngineer && (selectedContactId == "" || selectedContactId == null)) {
        this.toastr.error(this.translate.instant('langPleaseSelect') + " " + contact.Name);
        flag = false;
      }
      else if (contact.IsDefaultManager && (selectedContactId == "" || selectedContactId == null)) {
        this.toastr.error(this.translate.instant('langPleaseSelect') + " " + contact.Name);
        flag = false;
      }

    });

    return flag;
  }


  getMainContactMessage() {

    if (this.accessLevel == 0) {
      return this.translate.instant('langRestrictEditMainContact');
    }
    else if (this.accessLevel == 1 || this.accessLevel == 10) {
      return this.translate.instant('langRestrictEditMainContact1');
    }

    return "";
  }

  getCompanyGroupList() {
    this.companyGroupList = [];
    this.companyGroupID = [];
    this.companyServices.getCompanyGroupList(this.clientId).subscribe((res) => {
      res.forEach((item) => {
        this.companyGroupList.push({
          label: item.CompanyGroupName,
          value: item.CompanyGroupID
        });
        if (item.Selected) {
          this.companyGroupID.push({
            label: item.CompanyGroupName,
            value: item.CompanyGroupID
          });
        }
      });
    });
  }

  UploadLogo() {
    this.isUpload = true;
    setTimeout(() => {
      const chooseButton = document.querySelector('.logo-upload .ui-fileupload-buttonbar .ui-fileupload-choose').firstChild as HTMLInputElement;
      chooseButton.click();
    })
  }

  public onHide() {
    this.loadDate = false;
    this._close.emit();
  }

  checkFieldValid(value) {
    return /^\s*$/.test(value);
  }

  websiteChange() {
    this.iswebsiteError = false;

    if (this.company.website) {
      const httpPattern = /^(https?:\/\/)?((www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\.[a-zA-Z]{2,})?)(\/[^\s]*)?$/;
      const ftpsshPattern = /^(https?|ftp|ssh):\/\/((([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}|(\d{1,3}\.){3}\d{1,3})(:\d+)?)(\/[^\s]*)?$/;
      const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
      const isValid = ipPattern.test(this.company.website) || httpPattern.test(this.company.website) || ftpsshPattern.test(this.company.website);
      this.iswebsiteError = !isValid;
    
    }
  }

  onSiteChange(site) {
    if (site?.id && site?.name) {
      this.company.SiteID = site.id;
      this.company.SiteName = site.name;
    } else {
      this.company.SiteID = null;
      this.company.SiteName = null;
    }
  }
}
