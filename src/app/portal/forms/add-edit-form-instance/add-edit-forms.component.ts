import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, HostListener, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsService } from './../forms.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { KEYS } from '../../../services/keys';
import { AppConfig } from './../../../app.config';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { Utilities } from './../../../services/utilities';
import { EditFormsRelationshipModalComponent } from './edit-forms-reationships/edit-forms-relationship.component';
import { HttpClient } from '@angular/common/http';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Subscription, timer } from 'rxjs';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../base-classes/portal-edit-base';
import { finalize, take } from 'rxjs/operators';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { Helpers } from '../../../core/helpers/customHelpers';
import { Tab } from '../../../shared/models/tab.model';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { UntypedFormGroup } from '@angular/forms';
import { InputSwitch } from 'primeng/inputswitch';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../components/loader/loader.service';
import { FieldUpdate } from '../../../shared/models/custom-template.model';
import { Dropdown } from 'primeng/dropdown';

declare let moment: any;

@Component({
  selector: 'add-edit-forms',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-forms.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddEditFormModal extends PortalEditBase implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'account-edit';
  @ViewChild('addEditFormModal', { static: true }) public addEditFormModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditFormsRelationshipModalComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @ViewChild('sendNotificationSwitch', { static: true }) sendNotificationSwitch: InputSwitch;
  @ViewChild('contactListDropdown') contactListDropdown: Dropdown;
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() _refreshSelectedCompanyGlobally: EventEmitter<any> = new EventEmitter();
  emptyRelationships: boolean;
  activeTabId: any;
  contactsList: any;
  formEmailSubjectOptions: any;
  formID: any;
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
  forms: any;
  formsValue: any;
  loading: boolean = false;
  isOptionHtml: boolean = false;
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
  company: any;
  current_user: any;
  modal: any;
  relationshipAdd: any;
  config: any;
  clientId: any;
  editModal: boolean = false;
  accessLevel: number = 0;
  templateTabs: any;
  isTab: boolean = false;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  isAddInteraction: boolean = false;
  interactions: any[] = [];
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  userList: any[] = [];
  note: string = '';
  relationshipInfo: any;
  isAddRelationShip: boolean = false;
  selectedRelation: any;
  selectedRelations: any[] = [];
  isSearchCompany: boolean = false;
  isCompanySearchAll: boolean = true;
  searchResult: any[] = [];
  clientIDChanged: boolean = false;
  page: string;
  searchValue: any;
  isSearch: boolean = false;
  objectClientId: string = '';
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  objectList: any;
  objectMessage: string;
  accountLink: any;
  isRelationshipSearch: boolean = false;
  searchResultofCompany: any[] = [];
  groupsList: any[] = [];
  usersList: any[] = [];
  uploadedFiles: any[] = [];
  nameLength: boolean = false;
  uploadFile: boolean = false;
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

  // Notifications related
  notificationsGroup: UntypedFormGroup;
  notificationsModel: any = {
    NotifyList: [],
  };
  notificationsInfoText: string;
  contactSearch: string;
  contactResults: any[];
  selectedContact: any;
  selectedEmailSubject: any;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected formsService: FormsService,
    private _config: AppConfig,
    private sharedService: SharedService,
    private toastr: ToastrService,
    protected utilities: Utilities,
    private sidebarService: SidebarService,
    private http: HttpClient,
    private currentCompanyService: CurrentCompanyService,
    private _dateFormatService: DateFormatService,
    private modals: ModalsService,
    private translate: TranslateService,
    private loader: LoaderService,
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

    this.forms = {
      Name: '',
      ClientID: 0,
      ClientName: ''
    };

    this.formsValue = {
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

  show(forms: any): void {
    this.reset();
    this.loader.show();
    this.formsValue = forms;
    this.formID = forms.ID ? forms.ID : forms.formTypeId;
    this.clientId = forms.clientID;
    this.page = forms.page;
    this.getDateTimeFormat();

    this.template = forms.template;

    if (this.template) {
      this.templateTab(this.template.TabID);
    }

    this.getForms(forms.formID, forms.clientID);
    if (localStorage.getItem('DisplayAllTabs') != '' || localStorage.getItem('DisplayAllTabs') != null)
      this.isTab = localStorage.getItem('DisplayAllTabs') == 'true' ? true : false;

    this.accessLevel = this.current_user.AccessLevel;
    this.editModal = true;
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  getForms(formID, clientID) {
    this.isTemplateTab = false;
    this.formsService.getForms(formID, clientID, 'Edit')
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
            this.toastr.error(response.Error, "", {
              enableHtml: true,
              timeOut: 3000
            });
          }
          else {
            this.loadDate = true;
            this.forms = response;
            this.sendNotificationSwitch.writeValue(this.forms.NotifyComplete);
            this.selectedEmailSubject = this.forms.EmailSubject ? this.forms.EmailSubject : this.formEmailSubjectOptions ? this.formEmailSubjectOptions[0].value : 'Default';

            try {
              if (response.Dropdowns) {
                if (response.Dropdowns[0].Users) {
                  const parsedUsers = JSON.parse(response.Dropdowns[0].Users);
                  this.usersList = parsedUsers.map(u => ({ label: u.User, value: u.UserID }));
                }
                else {
                  this.usersList = [];
                }

                if (response.Dropdowns[1].Contacts) {
                  const parsedContacts = JSON.parse(response.Dropdowns[1].Contacts);
                  this.contactListDropdown.writeValue(null);
                  this.contactListDropdown.resetFilter();
                  this.contactsList = parsedContacts.map(u => {
                    if (u.Selected) {
                      this.selectedContact = u.ContactID;
                    }

                    return {
                      label: u.Contact,
                      value: u.ContactID
                    };
                  });
                }
                else {
                  this.contactsList = [];
                }

                if (response.Dropdowns[2].FormEmailSubjects) {
                  const parsedEmailSubjects = JSON.parse(response.Dropdowns[2].FormEmailSubjects);
                  this.formEmailSubjectOptions = parsedEmailSubjects.map(s => ({
                    label: s.EmailSubject,
                    value: s.EmailSubjectID,
                  }));
                }
                else {
                  this.formEmailSubjectOptions = [];
                }
              }
              else {
                this.usersList = [];
                this.contactsList = [];
                this.formEmailSubjectOptions = [];
              }
            }
            catch (err) {
              this.usersList = [];
              this.contactsList = [];
              this.formEmailSubjectOptions = [];
              console.log(err);
            }

            this.templateTab((<Tab[]>this.forms.Tabs).find(t => t.TabName === 'General').TabID);
            this.selectedRelationshipCompany = this.forms.clientname ? this.forms.clientname : '';
            this.selectedRelationshipCompanyName = this.forms.clientname ? this.forms.clientname : '';
            this.objectClientId = this.forms.ClientID;
            if (this.forms.NotesDraft) {
              this.draftExists = true;
              this.notes = this.forms.NotesDraft.DraftNotes;
              this.discardDraftText = this.sharedService.getDiscardDraftText(this.forms.NotesDraft.DraftUserName, this.forms.NotesDraft.DraftDateTime);
            } else {
              this.draftExists = false;
              this.notes = this.forms.notes;
            }

            this.currentCompanyService.getCurrentCompany().subscribe(res => {
              if (res && res.companyName.length > 0 && res.clientId.length > 0) {
                this.forms.ClientName = res.companyName;
                this.forms.company = res.companyName;
              }
              else if (this.forms.ClientID && this.forms.clientname) {
                this.forms.ClientName = this.forms.clientname;
                this.forms.company = this.forms.clientname;
              }
            });
            if (document.getElementById('tab-CustomTemplate'))
              document.getElementById('tab-CustomTemplate').className = 'tab-pane';

            this.forms.Tabs.filter(x => {
              this.utilities.setUpActiveTab(x);
            });

            // tslint:disable-next-line: no-shadowed-variable
            this.templateTabs = this.forms.Tabs.filter(x => x.TabType == 'Templates');
            // tslint:disable-next-line: no-shadowed-variable
            this.forms.Tabs = this.forms.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');
            this.preloadTabs(this.forms.Tabs);

            this.forms.FollowUpDate = this.forms.FollowUpDate ? new Date(this.forms.FollowUpDate) : new Date();
            this.addEditFormModal.show();
            if (this.template) {
              this.templateTabActive();
            }

            //this.sharedService.toogleZoom(false);

            this.getNotificationList();

            if (this.forms.NoteBit == null) {
              this.forms.NoteBit = false;
            }
          }
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  //close() {
  //  this.templates = [];
  //  this.templateTabId = 0;
  //  Helpers.handleTemplateData(this.forms.FormID);
  //  this.editModal = false;
  //  this.addEditFormModal.hide();
  //  this.sharedService.resetZoom();
  //}

  close(val?) {
    switch (val) {
      case undefined:
        switch (this.clientIDChanged) {
          case true:
            switch (this.page) {
              case "list":
                this.closeModal();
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
                this.closeModal();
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
      this.router.navigate(['app/forms/' + this.forms], { queryParams: { ClientID: this.forms.ClientID } });
    } else {
      this.router.navigate(['app/forms/' + this.forms.AccountTypeID], { queryParams: { ClientID: 0 } });
    }
  }

  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/forms/' + this.forms.ClientID + '/' + this.forms.FormInstanceID]);
  }

  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.forms.FormInstanceID);
    this.editModal = false;
    this.addEditFormModal.hide();
    this._emitter.emit();
  }

  reloadCurrentRoute() {
    let currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentUrl]);
    });
  }

  templateTab(tabId) {
    if (tabId == 0)
      tabId = -1;
    const newResponse = [];
    this.loader.show();
    this.templates = [];

    this.forms.General.map(x => {
      x.Fields.map(y => {
        if (y.FieldType == 'date') {
          if (y.FieldValue) {
            y.FieldValue = new Date(y.FieldValue);
          }
        }
        if (y.FieldType == 'password') {
          if (!y.FieldValue) {
            y.FieldValue = { Password: '' };
          }
        }
        if (y.FieldType == 'object') {
          if (!y.FieldValue) {
            y.FieldValue = [];
          }
        }
      });
    });

    this.isTemplateTab = true;
    this.templateTabId = tabId;

    this.templates = Helpers.handleTemplateResponse(this.forms.General, tabId, this.forms.FormInstanceID, "FormInstance");
    this.showHideSectionsForPullDown();
    this.loader.hide();
  }

  options() {
      var options = this.utilities.options(this.config, this.forms.FormID, 'FormInstance');
      return options;
  }


  notebit(event) {
    this.forms.NoteBit = !this.forms.NoteBit;
  }

  saveTab() {
    this.isTab = !this.isTab;
    if (!this.isTab) {
      const regex = new RegExp('\\b' + 'show' + '\\b');
      const tabs = ['Relationships', 'Folders', 'Interaction'];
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

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.formsValue.formID, 'FormInstance', this.formsValue.clientID)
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
    this.forms.FollowUpDate = date;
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

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  addIntraction(userid, selectedDate, notes) {
    const list = this.usersList.filter(x => x.value == userid);
    this.interactions.push({
      Name: list[0].label,
      SubmitDate: selectedDate,
      Note: notes
    });
  }

  addInteractions() {
    this.isAddInteraction = true;
  }

  closeInteractions() {
    this.isAddInteraction = !this.isAddInteraction;
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.formsValue.formID, this.formsValue.clientID, 'FormInstance').subscribe(response => {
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

  selectcompany(result, val) {
    this.selectedRelation = result;
    switch (val) {
      case 1: this.forms.ClientName = result.name;
        this.forms.ClientID = result.clientId;
        break;
      case 2: // this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        // this.relationshipAdd.icon = result.icon;
        this.formsValue.company = result.name;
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
    this.forms.ClientName = '';
    this.forms.ClientID = 0;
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
    this.sharedService.ObjectList('FormInstance', event.value, method, this.formsValue.formID, this.objectClientId)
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
      Link1ID: this.formsValue.formID,
      Link2ID: +relation.id,
      Link2: this.accountLink,
      Link1: 'FormInstance',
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

  addRelation(relationshipAdd) {
    if (this.selectedRelation == undefined) {
      this.toastr.error(this.translate.instant('langSelectItem'));
      return;
    }
    const relationshipApiInfo = {
      ItemID: this.selectedRelation.id,
      ItemType: this.selectedRelation.itemType,
      AccountsType: 'FormInstance',
      Accounts_id: this.formsValue.formID,
      Notes: relationshipAdd.relationshipNote

    };
    this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {
      if (response && response.Save == "Success") {
        this.toastr.success(this.translate.instant('langRelationshipAdded'));
        this.isAddRelationShip = false;
        const link = {
          Notes: relationshipAdd.relationshipNote,
          link: 'FormInstance',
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

  editRelation(relation) {
    this.editRelationshipModal.show(relation, this.formsValue.formID);
  }

  editRelationConfirm(val) {
    this.relationshipInfo.filter(x => x.LinkID == val.LinkID)[0].Notes = val.Notes;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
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
      this.toastr.success(this.translate.instant('langLinkCopied'));
    else
      this.toastr.error(this.translate.instant('langLinkCopiedError'));
  }

  change() {
    if (this.forms.Name.length == 100) {
      this.nameLength = true;
    } else {
      this.nameLength = false;
    }
  }

  saveAndClose() {
    this.onSubmit(true);
  }

  async onSubmit(val?) {

    if (!this.forms.Name) {
      this.toastr.error(this.translate.instant('langPleaseProvideFormInstance'));
      return;
    }

    var checkRelationValue = this.checkRelationAdded(this.relationshipInfo, this.selectedRelation);
    if (checkRelationValue) {
      this.toastr.error(this.translate.instant('langAddRelationshipSaveOrNot'));
      return;
    }

    localStorage.setItem('isError', 'true');
    const templateTabData: any = this.getTemplatesData();
    if (templateTabData) {

      var resNote = null;
      await this.confirmNotesDraft(this.draftExists, this.notes, this.forms.notes).then((res) => {
        resNote = res;
        if (resNote.save_draft == false) {
          this.saveNoteDraft(false);
        }
      });
      this.saving = true;

      this.loader.show();

      let FollowUpDate = this.forms.FollowUpDate ? new Date(this.forms.FollowUpDate) : '';
      if (FollowUpDate)
        FollowUpDate = this.sharedService.convertDate(FollowUpDate);

      const formsKeys = Object.keys(this.forms);
      for (const key of formsKeys) {
        if (this.forms[key] === null || this.forms[key] == 'null') {
          this.forms[key] = '';
        }
      }
    
      const saveid = 1;
      const body: any = new URLSearchParams();
      body.set('name', this.forms.Name ? this.forms.Name : '');
      body.set('FormID', this.forms.FormID);
      body.set('LinkClientID', this.forms.ClientID ? this.forms.ClientID : '');
      body.set('ClientId', this.forms.ClientID ? this.forms.ClientID : '');
      body.set('FolderTypeIDNew', 1);
      body.set('FollowUpBy', this.forms.FollowUpBy ? this.forms.FollowUpBy : '');
      body.set('FollowUpDate', FollowUpDate == null ? '' : FollowUpDate);
      body.set('workhistorynote', this.note);
      body.set('Deleted', false);
      body.set('METHOD', 'Edit');
      body.set('Type', 'FormInstance');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invFormInstances');
      body.set('ID', this.forms.FormInstanceID);
      body.set('TypeID', 'FormInstanceID');
      body.set('NotifyComplete', this.forms.NotifyComplete ? 'on' : 'off');
      body.set('EmailSubject', this.selectedEmailSubject);
      body.set('NoteBit', this.forms.NoteBit == null || this.forms.NoteBit == undefined ? false : this.forms.NoteBit);
      body.set('Notes', resNote.notes == null || resNote.notes == 'null' ? '' : resNote.notes);
      body.set('save_draft', resNote.save_draft);
      // Use the new object for template updates
      this.newNotes = resNote.notes;
      if (this.templateFieldsUpdates) {
        this.filterTemplateFieldBaseOnVisible();
        var visibleFields = this.templateFieldsUpdates.filter((field) => field.Field['visible'] == true);
        var data = this.sharedService.getBodyFields(visibleFields.map(f => f.Field), 1);
        if (data.summary == "") {
          for (const p of data.data.body.keys()) {
            body.set(p, data.data.body.get(p));
          }
        }
        else {
          var summary = "<table style='text-align: left;'>";
          summary=summary+data.summary;
          summary = summary + '</table>';
          this.loader.hide();
          this.saving = false;
          Helpers.showRequiredError(summary);
          return;
        }
      }

      this.formsService.save(saveid, this.forms.ClientID, body).subscribe(response => {
        if (response) {
          this.loader.hide();
          this.saving = false;
          this.toastr.success(this.translate.instant('langFormFilledSuccess'), null, { positionClass: 'toast-top-left' });

          if (this.forms && this.forms.NoteBit || this.forms.noteBitc)
            this.clearNoteBitLocalStorage('formsValue', this.forms.FormInstanceID, this.newNotes);

          const clientId = localStorage.getItem('clientId');
          if (clientId && Number(localStorage.getItem('clientId')) !== Number(this.forms.ClientID)) {
            this.clientIDChanged = true;
            this.sidebarService.getLeftMenu(this.forms.ClientID);
          }

          if (!this.clientIDChanged) {
            this._emitter.emit();
          }

          if (val) {
            //var cId = this.forms.ClientID ? this.forms.ClientID : 0;
            //this.router.navigate(['app/forms/' + cId + '/' + this.forms.FormInstanceID]);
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
    const data = this.sharedService.processTemplatesData(templatesData, this.forms.FormInstanceID);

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
    this.isAddInteraction = false;
    this.isSearch = false;
    this.isAddRelationShip = false;
    this.note = '';
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    // this.objectList=undefined;

    this.nameLength = false;


    localStorage.removeItem('isError');

    this.activeTabId = null;
    this.templateFieldsUpdates = [];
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

    this.sharedService.saveNoteDraft(this.forms.ItemType, this.forms.FormInstanceID, body).pipe(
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
    this.confirmationId = this.forms.FormInstanceID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.forms.ItemType, this.forms.FormInstanceID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.forms.notes;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
    });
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
      this.getInteractions(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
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
      if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
        this.getInteractions(tab);
      else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
        this.getRelationShips(tab);
    }
  }

  /**
   * Adds a contact to the notification list of the form instances edits.
   * 
   * @param contactId is the contact ID to be added into the notification for the form instance
   */
  addNotificationsContact() {
    if (!this.selectedContact || this.selectedContact === '' || this.selectedContact === '0') {
      return;
    }

    const data = {
      ItemType: 'FormInstance',
      ItemID: parseInt(this.formsValue.formID),
      Data: {
        ObjectType: 'Contact',
        ObjectID: this.selectedContact,
      }
    };

    this.formsService.addNotificationContact(data).subscribe(response => {
      if (response && response.Success && response.Success === true) {
        this.selectedContact = null;
        this.contactListDropdown.writeValue(null);
        this.contactListDropdown.resetFilter();
        this.contactSearch = '';
        if (!this.notificationsModel) {
          this.notificationsModel = {
            NotifyList: [],
          };
        }
        this.notificationsModel.NotifyList = response.NotifyList.NotifyList;
        this.toastr.success(response.Message);
      } else if (response && !response.Success) {
        this.toastr.error(response.Message);
      }
    }, error => {
      this.toastr.error(this.translate.instant('langNotificationAddingError'));
      throw error;
    });
  }

  /**
   * Removes a notification contact form the edits of the form instance.
   * 
   * @param formInstanceNotificationContactId is the form instance notification id to be deleted from the list
   */
  removeNotificationContact(formInstanceNotificationContactId: string | number) {
    this.formsService.removeNotificationContact(formInstanceNotificationContactId).subscribe(response => {
      if (response && response.Status == "success") {
        this.notificationsModel.NotifyList = this.notificationsModel.NotifyList.filter(x => x.FormInstanceNotificationID != formInstanceNotificationContactId);
        this.toastr.success(this.translate.instant('langNotificationSavedSuccess'));
      } else if (response && response.Error) {
        this.toastr.error(response.Error);
      }
    }, error => {
      this.toastr.error(this.translate.instant('langRemovingNotificationError'));
      throw error;
    });
  }

  /**
   * Search in the contact list.
   * 
   * @param event is the event associated with the autocomplete
   */
  searchContacts(event: any) {
    this.sharedService.search(event.query, '', 'Contact').subscribe(response => {
      if (response && response.length > 0) {
        this.contactResults = response;
      }
      else {

      }
    }, error => {
      throw error;
    });
  }

  selectContact(contact: any) {
    this.selectedContact = contact.value;
  }

  clearContact(event: any) {
    this.selectedContact = null;
  }

  /**
   * Obtains the notification list for the form instance.
   */
  getNotificationList() {
    this.formsService.getNotificationList(this.formsValue.formID)
      .pipe(
        take(1),
      )
      .subscribe(response => {
        if (response && response.Success === true) {
          this.notificationsModel.NotifyList = response.NotifyList;
        }
        else {
          this.toastr.error(this.translate.instant('langErrorWhileRetrievingNotificationContacts'));
        }
      },
        (err) => {
          this.toastr.error(this.translate.instant('langErrorWhileRetrievingNotificationContacts'));
          console.error(err);
        });
  }

  onChangeSendNotification(event: any) {
    this.forms.NotifyComplete = event.checked;
  }

  /**
   * Callback when a field has been updated.
   * 
   * @param updates is the updates array for the fields.
   */
  onTemplateFieldsUpdate(updates: FieldUpdate[]) {
    this.templateFieldsUpdates = Helpers.handleTemplateFieldUpdates(updates, this.templateFieldsUpdates);
  }
  showHideSectionsForPullDown() {
    const fields = [];
    let toHide = [];
    let oldSchema = false;
    if (!this.templates) {
      return;
    }
    // Obtain the Fields
    for (const section of this.templates) {
      //if (section.Visible == null)
      //  section.Visible = true;
      for (const field of section.Fields) {
        if (field.FieldType === 'option') {
          if (field.FieldValue == null) {
            field.FieldValue = "";
          }
          fields.push(field);
        }
      }
    }
    // The logic that will use here is to hide only the sections that are present in the contrary section.
    // It means, if true, hide the different sections on the NoSections property and viceversa.
    for (const field of fields) {
      try {
        var workflowSections = null;
        if (field.PullDownSections)
          workflowSections = JSON.parse(field.PullDownSections);
        // Obtain the difference of arrays. Here we will have only the sections to hide.
        if (workflowSections) {
          if (field.FieldValue) {
            if (workflowSections.hasOwnProperty(escape(field.FieldValue))) {
              toHide.push(...workflowSections[escape(field.FieldValue)].filter(x => {
                if (typeof x === 'object') {
                  const { id } = x;
                  return !workflowSections[escape(field.FieldValue)].includes(ns => ns.id === id);
                }
                else {
                  oldSchema = true;
                  return !workflowSections[escape(field.FieldValue)].includes(x);
                }
              }));
            }
          }
        }
      }
      catch (err) {
        console.error(err);
      }
    }
    var toHideOldSchema = [];
    var toHideNewSchema = [];
    for (const h of toHide) {
      if (typeof h === 'object' && h !== null) {
        toHideNewSchema.push(h);
      }
      else
        toHideOldSchema.push(h);
    }
    // Apply the Visible property to the templateSections.
    for (const s of this.templates) {
      if (toHideOldSchema.length > 0) {
        if (toHideOldSchema.includes(s.SectionID.toString())) {
          s.Visible = false;
        }
      }
      if (toHideNewSchema.length > 0) {
        for (const h of toHideNewSchema) {
          if (h.hide == "0" && h.id == s.SectionID.toString()) {
            s.Visible = false;
          }
        }
      }
    }
  }
  onToogleClickEvent(istoogle) {
    if (istoogle)
      this.showHideSectionsForPullDown();
  }
  filterTemplateFieldBaseOnVisible() {
    var isVisbleFalse = this.templates.filter((temp) => temp.Visible == false);
    this.templateFieldsUpdates.forEach((field) => {
      field.Field['visible'] = true;
    })
    if (this.templateFieldsUpdates && isVisbleFalse) {
      isVisbleFalse.forEach((tempFields) => {
        if (tempFields && tempFields.Fields) {
          tempFields.Fields.forEach((mainField) => {
            var isVisbleHideForFieldIndex = this.templateFieldsUpdates.findIndex((field) => field.Field.FieldID == mainField.FieldID)
            if (isVisbleHideForFieldIndex != -1)
              this.templateFieldsUpdates[isVisbleHideForFieldIndex].Field['visible'] = false;
          });
        }
      });
    }
  }
}
