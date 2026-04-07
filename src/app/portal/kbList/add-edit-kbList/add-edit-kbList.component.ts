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
import { KbListService } from './../kbList.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { EditKblistRelationshipModalComponent } from './edit-kblist-reationships/edit-kblist-relationship.component';
import { Utilities } from './../../../services/utilities';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { AppConfig } from './../../../app.config';
import { KEYS } from '../../../services/keys';
import { AddFilesModalComponent } from '../../../shared/add-files/add-files.component';
import { ListFilesModalComponent } from '../../../shared/list-files/list-files.component';
import { HttpClient } from '@angular/common/http';
import { Subscription, timer } from 'rxjs';
import { PrimeOption } from '../../../shared/models/prime-option.model';
import { KBSubCategory } from '../models/kb-subcategories.model';
import { finalize } from 'rxjs/operators';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../base-classes/portal-edit-base';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { Tab } from '../../../shared/models/tab.model';
import { TranslateService } from '@ngx-translate/core';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import Swal from 'sweetalert2';
import { ExpiringFrequency } from '../../admin-settings/site-settings/smtp-notifications/models/response/smtp-notifications.model';
import { ExpirationNotificationComponent } from '../../../shared/expiration-notification/expiration-notification.component';

declare let moment: any;

@Component({
  selector: 'add-edit-kbList',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-kbList.template.html',
  encapsulation: ViewEncapsulation.None
})
export class AddEditKbListModal extends PortalEditBase implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'kblist-edit';
  @ViewChild('addEditKbListModal', { static: true }) public addEditKbListModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('addFilesModal', { static: true }) addFilesModal: AddFilesModalComponent;
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditKblistRelationshipModalComponent;
  @ViewChild('listFilesModal', { static: true }) listFilesModal: ListFilesModalComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @Output() _refreshSelectedCompanyGlobally: EventEmitter<any> = new EventEmitter();
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild('expirationModal', { static: true }) expirationModal: ExpirationNotificationComponent;
  @Output() _emitterForPagination: EventEmitter<any> = new EventEmitter<any>();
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

    this.searchResult = [];
  }

  moment = moment;
  kb: any;
  kbValue: any;
  loading: boolean = false;
  clientId: any;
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
  isEditUsernamePassword: boolean = false;
  interactions: any[] = [];
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  relationshipAdd: any;
  company: any;
  current_user: any;
  modal: any;
  config: any;
  kbSubCategories: PrimeOption[] = [];
  kbCategories: PrimeOption[] = [];
  userList: any[] = [];
  templateTabs: any;
  accessLevel: number = 0;
  editModal: boolean = false;
  nameLength: boolean = false;
  isSearch: boolean = false;
  isSearchCompany: boolean = false;
  isCompanySearchAll: boolean = true;
  selectedRelation: any;
  searchResult: any[] = [];
  searchValue: any;
  objectClientId: string = '';
  isAddCategoryType: boolean = false;
  newCategoryType: string;
  isAddSubCategoryType: boolean = false;
  clientIDChanged: boolean = false;
  page: string;
  newSubCategoryType: string;
  descLength: boolean = false;
  accountLink: any;
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  objectList: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  usersList: any[] = [];
  groupsList: any[] = [];
  userid: any;
  note: string = '';
  credentialType: any[] = [];
  errorhtml: any = '';
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  isUpload: boolean = false;
  isRelationshipSearch: boolean = false;
  uploadFile: boolean = false;
  newType: boolean = false;
  globalKb: boolean = false;
  form: any;
  uploadedFiles: any[] = [];
  newCategoryLength: boolean = false;
  newSubCategoryLength: boolean = false;
  linkLength: boolean = false;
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
  public companySearchResult: any[] = [];
  public selectedRelationshipCompany: string;
  public selectedRelationshipCompanyName: string;

  // Security tab
  public securityInfo: any;
  private userGroupGeneral: any[] = [];
  private isUserGeneral: boolean = false;
  private userGroupEdit: any[] = [];
  private isUserEdit: boolean = false;
  private userGroupDelete: any[] = [];
  private isUserDelete: boolean = false;
  public selectUserGeneral: any = undefined;
  public selectGroupGeneral: any = undefined;
  public selectUserEdit: any = undefined;
  public selectGroupEdit: any = undefined;
  public selectUserDelete: any = undefined;
  public selectGroupDelete: any = undefined;
  public isApplyAll: boolean = false;

  isPublicPasswordShow: boolean = false;
  isPublicPasswordTextType: boolean = true;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected kblistService: KbListService,
    protected utilities: Utilities,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private sidebarService: SidebarService,
    private _config: AppConfig,
    public el: ElementRef,
    private http: HttpClient,
    private _dateFormatService: DateFormatService,
    private currentCompanyService: CurrentCompanyService,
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

    this.kb = {
      ClientID: 0,
      ExpireDate: undefined,
      Description: '',
    };

    this.kbValue = {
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

  ngOnInit(): void {
    this.handleDraftInterval();
  }

  ngOnDestroy() {
    this.disconnectObserver();
  }

  show(record: any, paginationObject?): void {
    this.reset();
    this.loader.show();
    this.kbValue = record;
    this.clientId = record.clientID;
    this.page = record.page;
    this.isEditUsernamePassword = false;
    this.getDateTimeFormat();
    this.template = record.template;
    this.paginationObject = paginationObject;
    if (this.template) {
      this.templateTab(this.template.TabID);
    }

    this.getKb(record.kbID, record.clientID);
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

  getKb(kbID, clientID) {
    this.kblistService.getKb(kbID, clientID, 'Edit')
      .subscribe(response => {
        if (response) {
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
              this.toastr.error(response.Error, "", {
                enableHtml: true,
                timeOut: 3000
              });
            }
           else {
              this.kb = response;

              if (this.kb.IsPublicPasswordExists) {
                this.kb.PublicPassword = '******';
              }

              this.isPublicPasswordShow = false;
              this.loadDate = true;
              this.kb.Description = this.usescapeHTML(this.kb.Description);
              this.newExpiringFrequency = null;
              this.objectType = "Kb";
              this.setCustomExpireNotification(response,'Kb');

              this.oldType = this.kb.KBCategoryID
              this.oldClientId = response.ClientID


              this.selectedRelationshipCompany = this.kb.ClientName ? this.kb.ClientName : '';
              this.selectedRelationshipCompanyName = this.kb.ClientName ? this.kb.ClientName : '';
              this.objectClientId = this.kb.ClientID;
              this.kb.KBCategoryID = this.kb.KBCategoryID;

              if (this.kb.KBSubCategoryID)
                this.kb.KBSubCategoryID = this.kb.KBSubCategoryID;

              if (this.kb.KBSubcategoryID)
                this.kb.KBSubCategoryID = this.kb.KBSubcategoryID;

              if (this.kb.KB == '' || this.kb.KB == 'null' || this.kb.KB == null)
                this.isNoteThere = false
              else
                this.isNoteThere = true

              if (this.kb.NotesDraft) {
                this.draftExists = true;
                this.notes = this.kb.NotesDraft.DraftNotes;
                this.discardDraftText = this.sharedService.getDiscardDraftText(this.kb.NotesDraft.DraftUserName, this.kb.NotesDraft.DraftDateTime);
              } else {
                this.draftExists = false;
                this.notes = this.kb.KB;
              }

              this.ShowLessTabs(this.kb.Tabs, 'KB', this.isNoteThere);


              const kbKeys = Object.keys(this.kb);
              for (const key of kbKeys) {
                if (this.kb[key] === null || this.kb[key] == 'null') {
                  this.kb[key] = '';
                }
              }

              this.kb.CompanyName = this.kb.ClientName;
              this.currentCompanyService.getCurrentCompany().subscribe(res => {
                this.kb.CompanyName = res.companyName;
              });

              this.kb.FollowUpDate = this.kb.FollowUpDate ? new Date(this.kb.FollowUpDate) : undefined;
              // if (this.kb.FollowUpDate == undefined) {
              //   this.kb.FollowUpDate = new Date();
              // }
              this.kb.fileNameRecover = this.kb.FileName ? this.kb.FileName : '';
              if (this.kb.FileDeleted == true) {
                this.kb.FileName = '';
              }

              if (this.kb.Dropdowns) {
                this.kb.Dropdowns.filter(y => {
                  if (y.KBCategories)
                    y.KBCategories.filter(x => {
                      this.kbCategories.push({ label: x.KBCategoryName, value: x.KBCategoryID });
                    });
                  if (y.KBSubCategories)
                    y.KBSubCategories.filter(x => {
                      this.kbSubCategories.push({ label: x.KBSubCategoryName, value: x.KBSubCategoryID });
                    });
                  if (y.Users)
                    y.Users.filter(x => {
                      this.userList.push({ label: x.User, value: +x.UserID });
                    });
                });
              }

              if (document.getElementById('tab-CustomTemplate'))
                document.getElementById('tab-CustomTemplate').className = 'tab-pane';

              if (this.kb.Tabs) {
                this.kb.Tabs.filter(x => {
                  this.utilities.setUpActiveTab(x);
                  if (x.TabName == 'KB Article') {
                    if (document.getElementById('tab-Notes-edit'))
                      document.getElementById('tab-Notes-edit').className = 'tab-pane show active';
                  } else {
                    if (x.TabName == 'General') {
                      if (document.getElementById('tab-' + x.TabName + '-edit')) {
                        document.getElementById('tab-' + x.TabName + '-edit').className = 'tab-pane';
                      }
                    } else {
                      if (document.getElementById('tab-' + x.TabName)) {
                        document.getElementById('tab-' + x.TabName).className = 'tab-pane';
                      }
                    }
                  }
                });
                this.templateTabs = this.kb.Tabs.filter(x => x.TabType == 'Templates');
                this.kb.Tabs = this.kb.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');
                this.preloadTabs(this.kb.Tabs);
              }

              this.kb.ExpireDate = this.kb.ExpireDate ? new Date(this.kb.ExpireDate) : '';
              this.addEditKbListModal.show();
              this.onNotesClick();
              if (this.template) {
                this.templateTabActive();
              }

              //this.sharedService.toogleZoom(false);
              this.CheckPasswordAccess(response, this.current_user);
            }
          }
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.toastr.error(error.error.Error.split('.')[0]);
        this.loader.hide();
      });
  }

  private getSecurity(tab: any) {
    this.loader.show();
    this.kblistService.getSecurity(this.kb.KBID, this.kbValue.clientID).subscribe(response => {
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
    }, error => {
      this.loader.hide();
      throw error;
    });
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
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
      this.router.navigate(['app/kbs/' + this.kb.KBCategoryID], { queryParams: { ClientID: this.kb.ClientID } });
    } else {
      this.router.navigate(['app/kbs/' + this.kb.KBCategoryID], { queryParams: { ClientID: 0 } });
    }
  }
  navigateToDetail() {
    this.closeModal();
    if (this.kb.ClientID == '') {
      this.router.navigate(['app/kbs/0/' + this.kb.KBID]);
    } else {
      this.router.navigate(['app/kbs/' + this.kb.ClientID + '/' + this.kb.KBID]);
    }
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.kb.KBID);
    this.kb.KBCategoryID = "";
    this.kb.KBSubCategoryID = "";
    this.editModal = false;
    this.addEditKbListModal.hide();
    this._emitter.emit();
    this._emitterForPagination.emit(this.paginationObject);
  }
  reloadCurrentRoute() {
    let currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentUrl]);
    });
  }


  change() {
    if (this.kb.KBName.length == 500) {
      this.nameLength = true;
    } else {
      this.nameLength = false;
    }
  }

  categoryChange() {
    if (this.newCategoryType.length >= 500) {
      this.newCategoryLength = true;
    } else {
      this.newCategoryLength = false;
    }
  }

  subCategoryChange() {
    if (this.newSubCategoryType.length >= 500) {
      this.newSubCategoryLength = true;
    } else {
      this.newSubCategoryLength = false;
    }
  }

  linkChange() {
    if (this.kb.Link.length == 500) {
      this.linkLength = true;
    } else {
      this.linkLength = false;
    }
  }

  public addFile(event): void {
    this.loader.show();
    const fileList = event.event.files;
    this.form = event.form;
    for (let i = 0; i < fileList.length; i++) {
      const url = `&ClientID=${this.kbValue.clientID}&Type=KB&ID=${this.kbValue.kbID}`;
      const formData: FormData = new FormData();
      formData.append('file', fileList[i], fileList[i].name);
      this.sharedService.addFile(url, formData).subscribe(response => {
        if (response) {
          if (response.Error) {
            this.toastr.error(response.Error);
          } else {
            this.uploadedFiles.push(fileList[i].name);
            this.toastr.success(this.translate.instant('langFileUploadSuccess'));
            this.kb.FileDeleted = false;
            this.kb.FileName = fileList[i].name;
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

  saveTab() {
    this.isTab = !this.isTab;
    if (!this.isTab) {
      const regex = new RegExp('\\b' + 'show' + '\\b');
      const tabs = ['Relationships', 'Folders', 'Interaction', 'Credentials'];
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
      case 1: this.kb.ClientName = result.name;
        this.kb.ClientID = result.clientId;
        break;
      case 2: // this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        // this.relationshipAdd.icon = result.icon;
        this.kb.CompanyName = result.name;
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
    this.kb.ClientName = '';
    this.kb.ClientID = 0;
  }

  changeDesc() {
    if (this.kb.Description.length == 3000) {
      this.descLength = true;
    } else {
      this.descLength = false;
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

  expandCreds(i) {
    const creds = document.getElementById(`creds_${i}`);
    creds.style.display = (creds.style.display == 'block' || creds.style.display == '') ? 'none' : 'block';
  }

  getCredentials(tab: any) {
    this.loader.show();
    this.sharedService.getCredentials(this.kb.KBID, 'kb', this.kb.ClientID).subscribe(response => {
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
        this.credentialType.push({ label: 'Add New Type', value: '' });
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getInteractionsForKbList(tab: any) {
    this.loader.show();
    // getting clientid is null
    this.loader.show();
    this.sharedService.getInteractions(this.kb.KBID, 'KB', this.kb.ClientID)
      .subscribe(response => {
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

  deleteInteraction(interaction) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete interaction ?';
    this.confirmationMessageHeader = 'Delete Interaction';
    this.confirmationId = interaction.whID;
    this.confirmationType = 'Interaction';
  }

  followUpDateChange(date) {
    this.kb.FollowUpDate = date;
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
    this.sharedService.getRelationShips(this.kbValue.kbID, this.kbValue.clientID, 'KB')
      .subscribe(response => {
        if (response) {
          this.relationshipInfo = response;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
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
    this.sharedService.ObjectList('KB', event.value, method, this.kb.KBID, this.objectClientId)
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
      Link1ID: this.kb.KBID,
      Link2ID: +relation.id,
      Link2: this.accountLink,
      Link1: 'KB',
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

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
    }
  }

  editRelation(relation) {
    this.editRelationshipModal.show(relation, this.kb.KBID);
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
      AccountsType: 'KB',
      Accounts_id: this.kb.KBID,
      Notes: relationshipAdd.relationshipNote

    };
    this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {
      if (response && response.Save == "Success") {
        this.toastr.success(this.translate.instant('langRelationshipAdded'));
        this.isAddRelationShip = false;
        const link = {
          Notes: relationshipAdd.relationshipNote,
          link: 'KB',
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

  options() {
      var options = this.utilities.options(this.config, this.kb.KBID, 'KB');
      return options;
  }

  notebit(event) {
    this.kb.NoteBit = !this.kb.NoteBit;
  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  saveAndClose() {
    this.onSubmit(true);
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

    if (!this.kb.KBName) {
      this.toastr.error(this.translate.instant('langPleaseProvideKBName'));
      return;
    }

    if (this.nameLength) {
      this.toastr.error(this.translate.instant('langKBNameLessThan500Char'));
      return;
    }

    if (this.linkLength) {
      this.toastr.error(this.translate.instant('langURLPathLessThan500Char'));
      return;
    }

    if (this.descLength) {
      this.toastr.error(this.translate.instant('langDescLessThan3000Char'));
      return;
    }

    // Validate category (existing or new)
    if (this.isAddCategoryType === true) {
      if (!this.newCategoryType || this.newCategoryType === '') {
        this.toastr.error(this.translate.instant('langCategoryError'));
        return;
      }
      else if (this.newCategoryLength === true) {
        this.toastr.error(this.translate.instant('langCategoryMaxLengthError'));
        return;
      }
    }
    else if (!this.kb.KBCategoryID || this.kb.KBCategoryID === 0 || this.kb.KBCategoryID === '0') {
      this.toastr.error(this.translate.instant('langCategoryError'));
      return;
    }

    // Validate sub category (existing or new)
    if (this.isAddSubCategoryType === true) {
      //if (!this.newSubCategoryType || this.newSubCategoryType === '' ) {
      //  this.toastr.error(this.translate.instant('langSubCategoryError'));
      //  return;
      //}
        if (this.newSubCategoryLength === true) {
        this.toastr.error(this.translate.instant('langSubCategoryMaxLengthError'));
        return;
      }
    }
    else if (this.kb.KBSubCategoryID === '' || this.kb.KBSubCategoryID === '0') {
      this.toastr.error(this.translate.instant('langSubCategoryError'));
      return;
    }



    localStorage.setItem('isError', 'true');
    const templateTabData: any = this.getTemplatesData();
    if (templateTabData) {

      var resNote = null;

      if (this.accessLevel < 100 && this.isRestrictPublishingKB() == true && (this.current_user && !this.current_user.KBAdmin)) {
          await this.confirmKBNotesDraft(this.draftExists, this.notes, this.kb.KB).then((res) => {
            resNote = res;
          });
      }
      else {
        await this.confirmNotesDraft(this.draftExists, this.notes, this.kb.KB).then((res) => {
          resNote = res;
          if (resNote.save_draft == false) {
            this.saveNoteDraft(true,false);
          }
        });
      }

      console.log(resNote);

      if (!resNote.hasOwnProperty("assignAdmin")) {
        this.saving = true;
        this.loader.show();

        this.kb.userid = Helpers.getUserID(this.current_user);
        const expiredate = this.kb.ExpireDate ? this.sharedService.convertDate(this.kb.ExpireDate) : undefined;
        let FollowUpDate = this.kb.FollowUpDate ? new Date(this.kb.FollowUpDate) : '';
        if (FollowUpDate)
          FollowUpDate = this.sharedService.convertDate(FollowUpDate);

        const kbKeys = Object.keys(this.kb);
        for (const key of kbKeys) {
          if (this.kb[key] === null || this.kb[key] == 'null') {
            this.kb[key] = '';
          }
        }

        const saveid = 1;
        const body: any = new URLSearchParams();

        body.set('KBname', this.kb.KBName ? this.kb.KBName : '');
        body.set('ExpireDate', expiredate ? expiredate : '');
        if (this.kb.ClientID)
          body.set('ClientID', this.globalKb ? 0 : this.kb.ClientID);
        else
          body.set('ClientID', 0);
        body.set('Link', this.kb.Link ? this.kb.Link : '');
        if (this.kb.Link) {
          await this.helpers.parseURLMetaData(this.kb.Link).then(function (metaData) {
            body.set('URLMetaData', metaData ? metaData : '');
          })
        }
        else
          body.set('URLMetaData', "");
        body.set('lockclientscheckbox', this.kb.lockclients);
        body.set('Public', this.kb.Public);
        body.set('PublicPassword', this.kb.PublicPassword ? this.kb.PublicPassword : '');
        body.set('Description', this.kb.Description);
        // if(!this.globalKb) {
        //   body = body.set('LinkClientID', this.kb.ClientID ? this.kb.ClientID : '');
        // }
        body.set('FollowUpBy', this.kb.FollowUpBy ? this.kb.FollowUpBy : '');
        body.set('FollowUpDate', FollowUpDate == null ? '' : FollowUpDate);
        body.set('workhistorynote', this.note ? this.note : '');
        body.set('FolderTypeIDNew', 1);
        body.set('sharecontactid', 0);
        body.set('Deleted', 'False');
        body.set('METHOD', 'Edit');
        body.set('Type', 'KB');
        body.set('UserID', Helpers.getUserID(this.current_user));
        body.set('Table', 'invKBs');
        body.set('ID', this.kb.KBID);
        body.set('TypeID', 'KBID');
        body.set('KB', resNote.notes ? resNote.notes:'');
        body.set('save_draft', resNote.save_draft);

        if (this.newCategoryType) {
          body.set('newCategory', this.newCategoryType);
        } else {
          body.set('KBCategoryID', this.kb.KBCategoryID);
        }

        if (this.newSubCategoryType) {
          body.set('newsubCategory', this.newSubCategoryType);
        } else {
          body.set('KBSubcategoryID', this.kb.KBSubCategoryID ? this.kb.KBSubCategoryID : 0);
        }

        this.newNotes = resNote.notes;
        body.set('NoteBit', this.kb.NoteBit == null || this.kb.NoteBit == undefined ? false : this.kb.NoteBit);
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

        this.kblistService.save(saveid, this.kb.ClientID, body).subscribe(response => {
          if (response.Save === 'Success' || response.Success === true) {
            this.loader.hide();
            this.modalClose.emit();
            this.saving = false;
            this.toastr.success(this.translate.instant('langKbsSavedSuccess'), null, { positionClass: 'toast-top-left' });


            if ((this.oldType != this.kb.KBCategoryID) || (this.oldClientId != this.kb.ClientID )) {
              const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
              this.sidebarService.getLeftMenu(Number(clientId), true);
            }

            if (this.kb && this.kb.NoteBit || this.kb.noteBitc)
              this.clearNoteBitLocalStorage('kb', this.kb.KBID, this.newNotes);

            this.isAddCategoryType = false;
            this.isAddSubCategoryType = false;

            const clientId = GlobalConstants.clientId;
            if (clientId && Number(GlobalConstants.clientId) !== Number(this.kb.ClientID)) {
              this.clientIDChanged = true;
              this.sidebarService.getLeftMenu(this.kb.ClientID);
            }

            if (!this.clientIDChanged) {
              this._emitter.emit();
            }

            if (val) {
              this.close(val);
            }

          } else {
            this.saving = false;
            this.loader.hide();
           this.toastr.error(response.Message, null, { positionClass: 'toast-top-left' });
          }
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

  getTemplatesData() {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.kb.KBID);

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

  public deleteFile(record): void {
    this.loader.show();
    this.sharedService.deleteImage('KB', record.KBID, this.clientId)
      .subscribe(response => {
        if (response.Status == 'File Deleted') {
          this.kb.FileDeleted = true;
          this.kb.fileNameRecover = this.kb.FileName;
          this.kb.FileName = '';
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

  public recoverFile(record): void {
    this.loader.show();
    this.sharedService.recoverImage('KB', record.KBID, this.clientId)
      .subscribe(response => {
        if (response.Status == 'File Recovered') {
          this.kb.FileDeleted = false;
          this.kb.FileName = this.kb.fileNameRecover;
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
    this.kbCategories = [];
    this.kbSubCategories = [];
    this.isSearch = false;
    this.isEditUsernamePassword = false;
    this.isAddRelationShip = false;
    this.isAddCategoryType = false;
    this.note = '';
    this.newCategoryType = '';
    this.newSubCategoryType = '';
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.globalKb = false;
    this.newType = false;
    this.objectList = undefined;
    this.credentialType = [];
    this.isUpload = false;

    this.newCategoryLength = false;
    this.newSubCategoryLength = false;
    this.linkLength = false;


    localStorage.removeItem('isError');
    this.activeTabId = null;
    this.templateFieldsUpdates = [];
    this.exipireNotifValue = '';
    this.expirationOptions = [];
    this.ExpiringFrequency = '';
  }

  public onKbCategoryChange() {
    this.kblistService.getKbSubCategories(this.kb.KBCategoryID).subscribe(response => {
      this.kbSubCategories = [];
      response.KBSubCategories.forEach((subType: KBSubCategory) => {
        this.kbSubCategories.push({
          label: subType.KBSubCategoryName,
          value: subType.KBSubCategoryID
        });
      });
    }, error => {
      this.toastr.error(this.translate.instant('langGettingKBSubCatError'));
      throw error;
    });
  
  }

  setPublic(flag) {
    this.kb.Public = flag;
  }

  onNotesClick() {
    this.clearDraftInterval();
    if (this.accessLevel == 100 || this.isRestrictPublishingKB() == false) {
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


  }
  saveNoteDraft(showToaster: boolean = true, canShowLoader = true) {
    this.onSubmitNoteDraft(showToaster, canShowLoader);
  }
  onSubmitNoteDraft(showToaster: boolean = true, canShowLoader) {
    if (canShowLoader)
      this.loader.show();
    const body = new URLSearchParams();
    body.set('Notes', this.notes);

    this.sharedService.saveNoteDraft(this.kb.ItemType, this.kb.KBID, body).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Save === 'Success') {
        if (canShowLoader)
          this.loader.hide();
        this.draftExists = true;
        this.discardDraftText = this.sharedService.getDiscardDraftText(response.DraftUserName, response.DraftDateTime);
        if (showToaster || canShowLoader)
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
    this.confirmationId = this.kb.KBID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.kb.ItemType, this.kb.KBID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.kb.KB;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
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

  public addUserGroup(section, type) {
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

  private addUser(section, userId, user, type): void {
    this.isUserGroupsAdd = true;
    const newUser = user;
    this.kblistService.addUser(this.kb.KBID, section, userId).subscribe(response => {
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
      throw error;
    });
  }

  private addGroup(section, groupId, group, type): void {
    this.isUserGroupsAdd = true;
    const newGroup = group;
    this.kblistService.addGroup(this.kb.KBID, section, groupId).subscribe(response => {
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
      throw error;
    });
  }

  public changeACL(allow, ACLID,type): void {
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
    this.sharedService.changeACL('KB', this.kb.KBID, ACLID, allow).subscribe(response => {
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
      throw error;
    });
  }

  public deleteACL(section, ACLID, ACLEditID, ACLDeleteID): void {
    this.loader.show();
    this.sharedService.deleteACL('KB', this.kb.KBID, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
      if (response) {
        if (response.Delete == 'Success') {
          if (ACLID) {
            this.securityInfo.sections.filter(x => {
              if (x.name == section) {
                x.Groups = x.Groups.filter(x => x.ACLID != ACLID);
                x.Users = x.Users.filter(x => x.ACLID != ACLID);
              }
            });
          }
          if (ACLEditID) {
            this.securityInfo.sections.filter(x => {
              if (x.name == section) {
                x.Groups = x.Groups.filter(x => x.ACLEditID != ACLEditID);
                x.Users = x.Users.filter(x => x.ACLEditID != ACLEditID);
              }
            });
          }
          if (ACLDeleteID) {
            this.securityInfo.sections.filter(x => {
              if (x.name == section) {
                x.Groups = x.Groups.filter(x => x.ACLDeleteID != ACLDeleteID);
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
      throw error;
    });
  }

  public applyToAll(event): void {
    this.isApplyAll = true;
    if (event) {
      this.isConfirmation = true;
      this.confirmationMessage = 'The above will replace existing ACLs for all KBs. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all KBs';
      this.confirmationId = this.kb.KBID;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  private confirmApplyToAll(val): void {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('KB', this.kb.KBID, this.kbValue.clientID).subscribe(response => {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langSettingAppliedToAllKBsSuccess'));
        } else
          this.toastr.error(this.translate.instant('langSettingAppliedToAllKBsError'));
        this.loader.hide();
        this.closeConfirmation();
      }, error => {
        this.toastr.error(this.translate.instant('langSettingAppliedToAllKBsError'));
        this.loader.hide();
        throw error;
      });
    } else {
      this.isApplyAll = false;
      this.closeConfirmation();
      this.loader.hide();
    }
  }

  public blockUsers(val): void {
    this.loader.show();
    val = val == true ? 1 : 0;
    const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.blockUsers('KB', this.kb.KBID, val).subscribe(response => {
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
      throw error;
    });
  }

  public blockClient(val): void {
    this.loader.show();
    val = val == true ? 1 : 0;
    const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.blockClient('KB', this.kb.KBID, val).subscribe(response => {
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
      throw error;
    });
  }

  isHiddenField(fieldName: string) {
    if (this.kb && this.kb.HiddenFields) {
      return this.kb.HiddenFields.find(f => f.Field === fieldName);
    }
    else {
      return false;
    }
  }

  validateRequiredFields(): { isValid: boolean, summary: string } {
    let valid = true;
    let summary = '';
    if (this.kb) {
      const requiredFields = this.kb.RequiredFields;
      for (const f of requiredFields) {
        if (f.Field === 'Name' && (!this.kb.KBName || this.kb.KBName.length === 0)) {
          summary += '<br/>&bull; Name is required';
          valid = false;
        }
        if (f.Field === 'ExpireDate' && (!this.kb.ExpireDate || this.kb.ExpireDate.length === 0)) {
          summary += '<br/>&bull; Expire Date is required';
          valid = false;
        }
        if (f.Field === 'Link' && (!this.kb.Link || this.kb.Link.length === 0)) {
          summary += '<br/>&bull; Link is required';
          valid = false;
        }
        if (f.Field === 'Description' && (!this.kb.Description || this.kb.Description.length === 0)) {
          summary += '<br/>&bull; Description is required';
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
      this.getInteractionsForKbList(tab);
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
        this.getInteractionsForKbList(tab);
      else if (tab.TabName == 'Relationships')
        this.getRelationShips(tab);
      else if (tab.TabName == 'Security')
        this.getSecurity(tab);
      else if (tab.TabName == 'Credentials')
        this.getCredentials(tab);
    }
  }

  isRestrictPublishingKB() {
    if (this.current_user.GeneralDisabledFeatures != undefined && this.current_user.GeneralDisabledFeatures != null) {
      if (this.current_user.GeneralDisabledFeatures.indexOf("RestrictKBPublishing") >= 0) {
        return true;
      }
    }

    return false;
  }

  public showSwal(config): Promise<any> {
    return Swal.fire(config);
  }

  async confirmKBNotesDraft(draftExists, notes, oldNotes) {

    if (oldNotes != notes) {
      draftExists = true;
    }

    if (draftExists) {

      const { value: userConfirms, dismiss } = await this.showSwal({
        title: this.translate.instant('langPublishKBRestricted'),
        text: this.translate.instant('langPublishKBRestrictedText'),
        confirmButtonText: this.translate.instant('langAssignAdmin'),
        cancelButtonText: this.translate.instant('langContinue'),
        showCancelButton: true,
      });


      if (!dismiss && userConfirms) {

        this.kb.Tabs.filter(x => {
          if (document.getElementById('tabName-' + x.TabName)) {
            document.getElementById('tabName-' + x.TabName).className = 'nav-link';
          }
          if (document.getElementById('tabName-' + x.TabName + '-edit')) {
            document.getElementById('tabName-' + x.TabName + '-edit').className = 'tab-pane';
          }

          document.getElementById('tabName-Notes').className = 'nav-link';
          document.getElementById('tab-Notes-edit').className = 'tab-pane';
        });

        const index = this.kb.Tabs.findIndex(x => x.TabName == 'Review' || x.TabName == 'Interaction')
        if (index >= 0) {
          if (document.getElementById('tabName-Interaction')) {
            document.getElementById('tabName-Interaction').className = 'nav-link active';
          }
          if (document.getElementById('tab-Interaction-edit')) {
            document.getElementById('tab-Interaction-edit').className = 'tab-pane show active';
          }
        }

        return new Promise<any>(resolve => {
          resolve({
            assignAdmin: true
          });
        });
      }
      else {
        if (oldNotes != notes) {
          this.saveNoteDraft(false);
        }

        return new Promise<any>(resolve => {
          resolve({
            notes: oldNotes,
            save_draft: false
          });
        });
      }
    }
    else {
      return new Promise<any>(resolve => {
        resolve({
          notes: notes,
          save_draft: true
        });
      });
    }
  }

  canshowManualSaveDraftButton() {
    if (this.accessLevel < 100 && this.isRestrictPublishingKB() == true)
      return true;
    else
      return false;
  }

  makeKBGlobal() {
    this.globalKb = true;
    this.kb.ClientID = 0;
    this.kb.ClientName = '';
  }

  ignoreInheritedCompanyGlobalBlockACLs(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    this.sharedService.ignoreGlobalBlock('KB', this.kb.KBID, val).subscribe(response => {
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
    this.sharedService.ignoreGlobalAllow('KB', this.kb.KBID, val).subscribe(response => {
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

  getPublicPassword() {
    if (!this.isPublicPasswordShow) {
      this.sharedService.getObjectPublicPassword('KB', this.kb.KBID, this.clientId).subscribe(response => {
        if (response.Status == true) {
          this.kb.PublicPassword = response.Message;
          this.isPublicPasswordShow = true;
        }
      });
    }
    else {
      this.isPublicPasswordShow = false;
      this.kb.PublicPassword = '******';
    }
  }

  public displayCategoryToUsers(): boolean {
    if (this.current_user.AccessLevel === 100) {
      return true;
    }

    if (this.current_user.AccessLevel !== 100) {
      if (!this.current_user.GeneralDisabledFeatures)
        return true;
      else if (this.current_user.GeneralDisabledFeatures && !this.current_user.GeneralDisabledFeatures.includes('HideKBCategories'))
        return true;
    }

    return false;
  }

  public allowAddingTypes(): boolean {
    let allow = false;

    if (this.current_user && this.current_user.GeneralDisabledFeatures && this.current_user.GeneralDisabledFeatures.includes('AllowAddTypes')) {
      allow = true;
    }

    return allow;
  }
}
