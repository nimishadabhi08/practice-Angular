import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, HostListener, OnDestroy, ChangeDetectorRef, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from '../../../forms/elements/elements.data';
import { DocumentService } from '../document.service';
import { KEYS } from '../../../services/keys';
import { AppConfig } from './../../../app.config';
import { SharedService } from '../../../shared/shared.service';
import { Utilities } from './../../../services/utilities';
import { ToastrService } from 'ngx-toastr';
import { EditDocumentRelationshipModalComponent } from './edit-document-relationships/edit-document-relationship.component';
import { Subscription, timer } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../base-classes/portal-edit-base';
import { TranslateService } from '@ngx-translate/core';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { Tab } from '../../../shared/models/tab.model';
import { ParsingUtils } from '../../utils/parsing.utils';
import { ExpiringFrequency } from '../../admin-settings/site-settings/smtp-notifications/models/response/smtp-notifications.model';
import { ExpirationNotificationComponent } from '../../../shared/expiration-notification/expiration-notification.component';

declare let moment: any;

@Component({
  selector: 'add-edit-document',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-document.template.html',
  encapsulation: ViewEncapsulation.None
})
export class AddEditDocumentModal extends PortalEditBase implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'agreement-edit';
  @ViewChild('addEditDocumentModal', { static: true }) public addEditDocumentModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditDocumentRelationshipModalComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @Output() _refreshSelectedCompanyGlobally: EventEmitter<any> = new EventEmitter();
  @Output() reloadImage = new EventEmitter();
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild('expirationModal', { static: true }) expirationModal: ExpirationNotificationComponent;
  @Output() _emitterForPagination: EventEmitter<any> = new EventEmitter<any>();
  emptyRelationships: boolean;
  uploadedFiles: any[] = [];
  activeTabId: any;

  isMyDocument: boolean = false;

  @HostListener('document:click', ['$event'])
  clickout(event) {
    if (event.target.name != 'searchCompnayInput') {
      this.isSearch = false;
    }
    if (event.target.name == 'searchCompany') {
      this.isSearch = !this.isSearch;
    }

    this.searchResult = [];
  }

  moment = moment;
  loading: boolean = false;
  document: any;
  documentValue: any;
  clientId: any = 0;
  isEditUsernamePassword: boolean = false;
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
  interactions: any[] = [];
  interactionCount: number;
  accessLevel: number = 0;
  company: any;
  current_user: any;
  modal: any;
  relationshipAdd: any;
  config: any;
  address: any = [];
  userGroupGeneral: any[] = [];
  userGroupEdit: any[] = [];
  userGroupDelete: any[] = [];
  editModal: boolean = false;
  documentType: any[] = [];
  userList: any[] = [];
  templateTabs: any;
  documentNameLengthIsInvalid: boolean = false;
  searchValue: any;
  selectedRelation: any;
  selectedRelations: any[] = [];
  objectClientId: string = '';
  searchResult: any[] = [];
  isSearch: boolean = false;
  isSearchCompany: boolean = false;
  isCompanySearchAll: boolean = true;
  groupsList: any[] = [];
  usersList: any[] = [];
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  userid: any;
  note: string = '';
  credentialType: any[] = [];
  errorhtml: any = '';
  securityInfo: any;
  isApplyAll: boolean = false;
  isUserGeneral: boolean = false;
  isUserEdit: boolean = false;
  isUserDelete: boolean = false;
  selectUserGeneral: any = undefined;
  selectGroupGeneral: any = undefined;
  selectUserEdit: any = undefined;
  selectGroupEdit: any = undefined;
  selectUserDelete: any = undefined;
  selectGroupDelete: any = undefined;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  accountLink: any;
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  objectList: any;
  addNewType: boolean = false;
  NewType: string = '';
  isRelationshipSearch: boolean = false;
  uploadFile: boolean = false;
  newType: boolean = false;
  form: any;
  isUpload: boolean = false;
  descriptionLength: boolean = false;
  linkLength: boolean = false;
  typeLength: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  overwriteExistingFiles: boolean = true;
  saving: boolean = false;
  editor: boolean = false;
  shouldReloadImage = false;

  // Draft related variables
  draftTimeString: string = '';
  draftTime: number;
  notes: string;
  draftExists: boolean;
  discardDraftText: string;

  addPermission: boolean = false;
  editPermission: boolean = false;
  deletePermission: boolean = false;

  accessDeniedResponse: any = null;
  public companySearchResult: any[] = [];
  public selectedRelationshipCompany: string;
  public selectedRelationshipCompanyName: string;
  isPublicPasswordShow: boolean = false;
  isPublicPasswordTextType: boolean = true;
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    protected documentService: DocumentService,
    private storageManager: LocalStoreManager,
    private _config: AppConfig,
    private sharedService: SharedService,
    protected utilities: Utilities,
    private toastr: ToastrService,
    private sidebarService: SidebarService,
    private http: HttpClient,
    private _dateFormatService: DateFormatService,
    private modals: ModalsService,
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

    this.document = {
      DocName: '',
      ClientID: 0,
      Description: '',
    };

    this.documentValue = {
      company: ''
    };

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };

    this.config = _config.getConfig();
  }

  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  ngOnInit(): void {
    this.handleDraftInterval();
  }

  ngOnDestroy() {
    this.disconnectObserver();
  }

  select2Changed = (event) => { };

  show(Document: any, isMyDocument: boolean = false, paginationObject?): void {
    this.isMyDocument = isMyDocument;
    this.reset();
    this.loader.show();
    this.documentValue = Document;
    this.clientId = Document.clientid;
    this.page = Document.page;
    this.isEditUsernamePassword = false;
    this.getDateTimeFormat();
    this.paginationObject = paginationObject;
    this.template = Document.template;

    if (this.template) {
      this.templateTab(this.template.TabID);
    }

    this.getAccount(Document.DocumentID, Document.clientid);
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

    this.addPermission = this.current_user.addpermissions || this.clientId == 0;
    this.editPermission = this.current_user.editpermissions || this.clientId == 0;
    this.deletePermission = this.current_user.delpermissions || this.clientId == 0;
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  getAccount(documentID, clientID) {
    this.documentService.getDocument(documentID, clientID, 'Edit')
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
            this.loadDate = true;
            this.document = response;

            if (this.document.IsPublicPasswordExists) {
              this.document.PublicPassword = '******';
            }

            this.document.Description = this.usescapeHTML(this.document.Description);
            this.objectType = "Document";
            this.setCustomExpireNotification(response,'Document');

            this.oldType = response.DocumentTypeID;
            this.oldClientId = response.ClientID;


            this.selectedRelationshipCompany = this.document.ClientName ? this.document.ClientName : '';
            this.selectedRelationshipCompanyName = this.document.ClientName ? this.document.ClientName : '';
            this.objectClientId = this.document.ClientID;

            this.isPublicPasswordShow = false;

            if (this.document.Doc == '' || this.document.Doc == 'null' || this.document.Doc == null)
              this.isNoteThere = false
            else
              this.isNoteThere = true

            if (this.document.NotesDraft) {
              this.draftExists = true;
              this.notes = this.document.NotesDraft.DraftNotes;
              this.discardDraftText = this.sharedService.getDiscardDraftText(this.document.NotesDraft.DraftUserName, this.document.NotesDraft.DraftDateTime);
            } else {
              this.draftExists = false;
              this.notes = this.document.Doc;
            }

            this.document.FollowUpDate = this.document.FollowUpDate ? new Date(this.document.FollowUpDate) : undefined;
            // if (this.document.FollowUpDate == undefined) {
            //   this.document.FollowUpDate = new Date();
            // }
            this.document.fileNameRecover = this.document.FileName ? this.document.FileName : '';
            if (this.document.FileDeleted == true) {
              this.document.FileName = '';
            }

            this.document.CompanyName = this.document.ClientName;
            this.address = [];
            this.userList=[];
            this.document.Dropdowns.filter(y => {
              if (y.DocumentTypes)
                y.DocumentTypes.filter(x => {
                  this.documentType.push({ label: x.DocumentType, value: +x.DocumentTypeID });
                });
              if (y.Addresses)
                y.Addresses.filter(x => {
                  this.address.push({ label: x.Address, value: +x.AddressID });
                });
              if (y.Users)
                y.Users.filter(x => {
                  this.userList.push({ label: x.User, value: +x.UserID });
                });
            });

            const documentKeys = Object.keys(this.document);
            for (const key of documentKeys) {
              if (this.document[key] === null || this.document[key] == 'null') {
                this.document[key] = '';
              }
            }

            if (document.getElementById('tab-CustomTemplate'))
              document.getElementById('tab-CustomTemplate').className = 'tab-pane';

            this.document.ExpireDate = this.document.ExpireDate ? new Date(this.document.ExpireDate) : "";

            this.editor = this.document.Editor;

            if (this.editor)
              this.onNotesClick();

            this.ShowLessTabs(this.document.Tabs, 'Document', this.isNoteThere);

            this.document.Tabs.filter(x => {
              this.utilities.setUpActiveTab(x, this.document.Editor);
            });
            this.templateTabs = this.document.Tabs.filter(x => x.TabType == 'Templates');
            this.document.Tabs = this.document.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');
            this.preloadTabs(this.document.Tabs);

            // this.document.FollowUpDate = this.document.FollowUpDate ? new Date(this.document.FollowUpDate) : new Date();
            this.addEditDocumentModal.show();
            if (this.template) {
              this.templateTabActive();
            }


            //this.sharedService.toogleZoom(false);
            this.CheckPasswordAccess(response, this.current_user);
          }
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  change() {
    if (this.document.DocName.length >= 500) {
      this.documentNameLengthIsInvalid = true;
    } else {
      this.documentNameLengthIsInvalid = false;
    }
  }

  descriptionChange() {
    if (this.document.Description.length == 3000) {
      this.descriptionLength = true;
    } else {
      this.descriptionLength = false;
    }
  }

  linkChange() {
    if (this.document.Link.length == 500) {
      this.linkLength = true;
    } else {
      this.linkLength = false;
    }
  }

  typeChange() {
    if (this.NewType.length == 50) {
      this.typeLength = true;
    } else {
      this.typeLength = false;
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

  // for general tab
  selectcompany(result, val) {
    this.selectedRelation = result;
    switch (val) {
      case 1: this.document.ClientName = result.name;
        this.document.ClientID = result.clientId;
        break;
      case 2: // this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        // this.relationshipAdd.icon = result.icon;
        this.document.CompanyName = result.name;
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
    this.document.ClientName = '';
    this.document.ClientID = 0;
  }

  add() {
  }

  edit() {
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
      this.router.navigate(['app/documents/' + this.document.DocumentTypeID], { queryParams: { ClientID: this.document.ClientID } });
    } else {
      this.router.navigate(['app/documents/' + this.document.DocumentTypeID], { queryParams: { ClientID: 0 } });
    }
  }
  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/documents/' + this.document.ClientID + '/' + this.document.DocumentID]);
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.document.DocumentID);
    this.editModal = false;
    this.addEditDocumentModal.hide();

    if (this.shouldReloadImage === true) {
      this.reloadImage.next();
    }
    this._emitterForPagination.emit(this.paginationObject);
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

  getCredentials(tab: any) {
    this.loader.show();
    this.sharedService.getCredentials(this.document.DocumentID, 'Document', this.clientId)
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

  getInteractionsForDocument(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(
      this.document.DocumentID, 'Document', this.clientId).subscribe(response => {
        if (response) {
          this.interactionCount = response.InteractionCount;
          this.interactions = response.Interactions;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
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
    this.document.FollowUpDate = date;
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

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.documentValue.DocumentID, this.documentValue.clientid, 'Document').subscribe(response => {
      if (response) {
        this.relationshipInfo = response;
        if (this.relationshipInfo && this.relationshipInfo.length > 0) {
          this.relationshipInfo.forEach((relation) => {
            if (relation.icon && relation.icon != 'fas fa-file-certificate')
              relation.icon = 'fa ' + relation.icon;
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

  addRelation(relationshipAdd) {
    if (this.selectedRelation == undefined) {
      this.toastr.error(this.translate.instant('langSelectItem'));
    } else {
      const relationshipApiInfo = {
        ItemID: this.selectedRelation.id,
        ItemType: this.selectedRelation.itemType,
        AccountsType: 'Document',
        Accounts_id: this.documentValue.DocumentID,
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

  }

  deleteRelation(relation) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete relationship ?';
    this.confirmationMessageHeader = 'Delete Relationship';
    this.confirmationId = relation.LinkID;
    this.confirmationType = 'Relation';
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
    this.sharedService.ObjectList('Document', event.value, method, this.documentValue.DocumentID, this.objectClientId)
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

  changeState(relation) {
    if (!relation.note || relation.note == '') {
      if (!relation.checked)
        relation.checked = false;
    } else {
      relation.checked = true;
    }

    const relationModal = {
      ClientID: +this.objectClientId,
      Link1ID: this.documentValue.DocumentID,
      Link2ID: +relation.id,
      Link2: this.accountLink,
      Link1: 'Document',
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

  editRelation(relation) {
    this.editRelationshipModal.show(relation, this.documentValue.DocumentID);
  }

  editRelationConfirm(val) {
    this.relationshipInfo.filter(x => x.LinkID == val.LinkID)[0].Notes = val.Notes;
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

  getSecurity(tab: any) {
    if (this.clientId != 0) {
      this.loader.show();
      this.documentService.getSecurity(this.documentValue.DocumentID, this.documentValue.clientid)
        .subscribe(response => {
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
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }
  }

  changeACL(allow, ACLID,type) {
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
    this.sharedService.changeACL('Document', this.documentValue.DocumentID, ACLID, allow).subscribe(response => {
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

  deleteACL(section, ACLID, ACLEditID, ACLDeleteID) {
    this.loader.show();
    this.sharedService.deleteACL('Document', this.documentValue.DocumentID, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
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

  applyToAll(event) {
    this.isApplyAll = true;
    if (event) {
      this.isConfirmation = true;
      this.confirmationMessage = 'The above will replace existing ACLs for all Accounts. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all accounts';
      this.confirmationId = this.document.DocumentID;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  confirmApplyToAll(val) {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('Document', this.documentValue.DocumentID, this.documentValue.clientid).subscribe(response => {
        if (response) {
          if (response.Save == 'Success') {
            this.toastr.success(this.translate.instant('langSettingAppliedToAllAcc'));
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
    this.sharedService.blockUsers('Document', this.documentValue.DocumentID, val).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langUsers') +" "+ msg +" "+ this.translate.instant('langSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langUsers') +" "+ msg +" "+ this.translate.instant('langFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langUsers') +" "+ msg +" "+ this.translate.instant('langFailed'));
      this.loader.hide();
    });
  }

  blockClient(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.blockClient('Document', this.documentValue.DocumentID, val).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langCompanies') +" "+ msg +" "+ this.translate.instant('langSuccessfully'));
        } else
          this.toastr.error(this.translate.instant('langCompanies') +" "+ msg +" "+ this.translate.instant('langFailed'));
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langCompanies') +" "+ msg +" "+ this.translate.instant('langFailed'));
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
    this.documentService.addUser(this.documentValue.DocumentID, section, userId).subscribe(response => {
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
    this.documentService.addGroup(this.documentValue.DocumentID, section, groupId).subscribe(response => {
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

  delete(interaction, index) {

  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  notebit(event) {
    this.document.NoteBit = !this.document.NoteBit;
  }

  options() {
      var options = this.utilities.options(this.config, this.document.DocumentID, 'Document');
      return options;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
    }
  }

  saveAndClose() {
    this.onSubmit(true);
  }

  async onSubmit(val?) {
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


    var checkRelationValue = this.checkRelationAdded(this.relationshipInfo, this.selectedRelation);
    if (checkRelationValue) {
      this.toastr.error(this.translate.instant('langAddRelationshipSaveOrNot'));
      return;
    }

    if (!this.document.DocName) {
      this.toastr.error(this.translate.instant('langDocNameInvalid'));
      return;
    }

    if (this.documentNameLengthIsInvalid) {
      this.toastr.error(this.translate.instant('langDocNameLessThan500Char'));
      return;
    }

    if (this.typeLength) {
      this.toastr.error(this.translate.instant('langDocLessThan50Char'));
      return;
    }

    if (this.linkLength) {
      this.toastr.error(this.translate.instant('langURLPathLessThan500Char'));
      return;
    }

    if (this.isMyDocument == false) {
      if (this.document.ClientID === "" || this.document.ClientID === null) {
        this.toastr.error(this.translate.instant('langCompanyFieldIsRequired'));
        return;
      }
    }

    localStorage.setItem('isError', 'true');
    const templateTabData: any = this.getTemplatesData();
    if (templateTabData) {

      var resNote = null;
      await this.confirmNotesDraft(this.draftExists, this.notes, this.document.Doc).then((res) => {
        resNote = res;
        if (resNote.save_draft == false) {
          this.saveNoteDraft(false);
        }
      });
      this.saving = true;
      this.loader.show();

      this.document.UserID = Helpers.getUserID(this.current_user);
      this.document.FollowUpDate = this.document.FollowUpDate ? new Date(this.document.FollowUpDate) : '';
      this.document.FollowUpDate = this.document.FollowUpDate ? this.sharedService.convertDate(this.document.FollowUpDate) : '';
      const saveid = 1;

      const documentKeys = Object.keys(this.document);
      for (const key of documentKeys) {
        if (this.document[key] === null || this.document[key] == 'null') {
          this.document[key] = '';
        }
      }

      const body: any = new URLSearchParams();
      body.set('Docname', this.document.DocName);
      body.set('Description', this.document.Description);
      body.set('ClientID', this.document.ClientID);
      if (this.NewType) {
        body.set('NewType', this.NewType);
      } else {
        body.set('DocumentTypeID', this.document.DocumentTypeID);
      }
      if (this.document.Editor) {
        body.set('editor', "on");
      }
      
      body.set('Link', this.document.Link);
      if (this.document.Link) {
        await this.helpers.parseURLMetaData(this.document.Link).then(function (metaData) {
          body.set('URLMetaData', metaData ? metaData : '');
        })
      }
      else
        body.set('URLMetaData', "");
      body.set('Public', this.document.Public);

      body.set('PublicPassword', this.document.PublicPassword);

      body.set('FolderTypeIDNew', '1');
      body.set('METHOD', 'Edit');
      body.set('Table', 'invDocuments');
      body.set('LinkClientID', this.document.ClientID);
      body.set('FollowUpBy', this.userid ? this.userid : '');
      body.set('TypeID', 'DocumentID');
      body.set('FollowUpDate', this.document.FollowUpDate ? this.document.FollowUpDate : '');
      body.set('workhistorynote', this.note);
      body.set('sharecontactid', 0);
      body.set('Deleted', 'False');
      body.set('Type', 'Document');
      body.set('ShareReason', '');
      body.set('ModifiedBy', this.current_user.Name);
      body.set('UserID', this.document.UserID);
      body.set('ID', this.document.DocumentID);
      // Clean notes first before saving
      body.set('Doc', resNote.notes ? resNote.notes:'');
      body.set('save_draft', resNote.save_draft);
      body.set('NoteBit', this.document.NoteBit == null || this.document.NoteBit == undefined ? false : this.document.NoteBit);
      body.set('ExpireDate', this.document.ExpireDate ? this.sharedService.convertDate(this.document.ExpireDate) : '');
      body.set('Classification', this.document.Classification ? this.document.Classification : '');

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
      //if (templateTabData.updates) {
      //  templateTabData.updates.filter(x => { body.append(x.param, (x.value && x.value != undefined && x.value != "undefined" && x.value != "null") ? x.value : ''); });
      //}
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

      this.documentService.save(saveid, this.document.ClientID, body).subscribe(response => {
        this.loader.hide();
        if (response) {
          this.modalClose.emit();
          this.saving = false;
          this.toastr.success(this.translate.instant('langDocumentSavedSuccess'), null, { positionClass: 'toast-top-left' });


          if ((this.oldType != this.document.DocumentTypeID) || (this.oldClientId != this.document.ClientID )) {
            const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
            this.sidebarService.getLeftMenu(Number(clientId), true);
          }

          if (this.document && this.document.NoteBit || this.document.noteBitc)
            this.clearNoteBitLocalStorage('document', this.document.DocumentID, this.newNotes);

          const clientId = GlobalConstants.clientId;
          if (clientId && Number(GlobalConstants.clientId) !== Number(this.document.ClientID)) {
            this.clientIDChanged = true;
            this.sidebarService.getLeftMenu(this.document.ClientID);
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
    const data = this.sharedService.processTemplatesData(templatesData, this.document.DocumentID);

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

  public deleteFile(record) {
    this.loader.show();
    this.sharedService.deleteImage('Document', record.DocumentID, this.clientId)
      .subscribe(response => {
        if (response.Status == 'File Deleted') {
          this.document.FileDeleted = true;
          this.document.fileNameRecover = this.document.FileName;
          this.document.FileName = '';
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

  public recoverFile(record) {
    this.loader.show();
    this.sharedService.recoverImage('Document', record.DocumentID, this.clientId)
      .subscribe(response => {
        if (response.Status == 'File Recovered') {
          this.document.FileDeleted = false;
          this.document.FileName = this.document.fileNameRecover;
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

  reset() {
    // this.clearMessage = false;
    this.isSearch = false;
    this.isEditUsernamePassword = false;
    this.isAddRelationShip = false;
    // this.isAddAccountType = false;
    this.note = '';
    this.NewType = '';
    this.addNewType = false;
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    // this.showpassword = false;
    // this.clearUsername = false;
    this.objectList = undefined;
    // this.referenceIds = [];
    this.isApplyAll = false;
    this.credentialType = [];
    this.isUpload = false;

    this.selectUserGeneral = undefined;
    this.selectGroupGeneral = undefined;
    this.selectUserEdit = undefined;
    this.selectGroupEdit = undefined;
    this.selectUserDelete = undefined;
    this.selectGroupDelete = undefined;

    this.documentNameLengthIsInvalid = false;
    this.descriptionLength = false;
    this.linkLength = false;
    this.typeLength = false;


    localStorage.removeItem('isError');
    this.activeTabId = null;
    this.templateFieldsUpdates = [];
    this.exipireNotifValue = '';
    this.expirationOptions = [];
    this.ExpiringFrequency = '';
  }

  setPublic(flag) {
    this.document.Public = flag;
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

    this.sharedService.saveNoteDraft(this.document.ItemType, this.document.DocumentID, body).pipe(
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
    this.confirmationId = this.document.DocumentID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.document.ItemType, this.document.DocumentID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.document.Doc;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
    });
  }

  isHiddenField(fieldName: string) {
    if (this.document && this.document.HiddenFields) {
      return this.document.HiddenFields.find(f => f.Field === fieldName);
    }
    else {
      return false;
    }
  }

  validateRequiredFields(): { isValid: boolean, summary: string } {
    let valid = true;
    let summary = '';
    if (this.document) {
      const requiredFields = this.document.RequiredFields;
      for (const f of requiredFields) {
        if (f.Field === 'DocName' && (!this.document.DocName || this.document.DocName.length === 0)) {
          summary += '<br/>&bull; DocName is required';
          valid = false;
        }
        if (f.Field === 'ExpireDate' && (!this.document.ExpireDate || this.document.ExpireDate.length === 0)) {
          summary += '<br/>&bull; Expire Date is required';
          valid = false;
        }
        if (f.Field === 'Link' && (!this.document.Link || this.document.Link.length === 0)) {
          summary += '<br/>&bull; Link is required';
          valid = false;
        }
        if (f.Field === 'Description' && (!this.document.Description || this.document.Description.length === 0)) {
          summary += '<br/>&bull; Description is required';
          valid = false;
        }
      }
    }

    return { isValid: valid, summary };
  }

  addFile(event) {
    this.loader.show();
    const fileList = event.event.files;
    this.form = event.form;
    try {
      for (let i = 0; i < fileList.length; i++) {
        const url = `&ClientID=${this.document.ClientID}&Type=Document&ID=${this.document.DocumentID}`;
        const formData: FormData = new FormData();
        formData.append('file', fileList[i], fileList[i].name);
        this.sharedService.addFile(url, formData).subscribe(response => {
          if (response) {
            if (response.Error) {
              this.toastr.error(response.Error);
            } else {
              this.uploadedFiles.push(fileList[i].name);
              this.toastr.success(this.translate.instant('langFilUploadSuccess'));
              this.document.FileDeleted = false;
              this.document.FileName = fileList[i].name;
              this.isUpload = false;
              this.shouldReloadImage = true;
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
    }
    catch (err) {
      console.error(err);
      this.toastr.error(this.translate.instant('langUploadingFileError'));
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
      this.getInteractionsForDocument(tab);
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
        this.getInteractionsForDocument(tab);
      else if (tab.TabName == 'Relationships')
        this.getRelationShips(tab);
      else if (tab.TabName == 'Security')
        this.getSecurity(tab);
      else if (tab.TabName == 'Credentials')
        this.getCredentials(tab);
    }
  }
  
  ignoreInheritedCompanyGlobalBlockACLs(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    this.sharedService.ignoreGlobalBlock('Document', this.documentValue.DocumentID, val).subscribe(response => {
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
    this.sharedService.ignoreGlobalAllow('Document', this.documentValue.DocumentID, val).subscribe(response => {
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

  saveEditor(editor) {
    this.document.Editor = editor;
  }

  getPublicPassword() {
    if (!this.isPublicPasswordShow) {
      this.sharedService.getObjectPublicPassword('Document', this.document.DocumentID, this.clientId).subscribe(response => {
        if (response.Status == true) {
          this.document.PublicPassword = response.Message;
          this.isPublicPasswordShow = true;
        }
      });
    }
    else {
      this.isPublicPasswordShow = false;
      this.document.PublicPassword = '******';
    }
  }

}
