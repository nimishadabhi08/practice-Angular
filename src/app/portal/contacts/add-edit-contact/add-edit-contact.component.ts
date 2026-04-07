import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, HostListener, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ContactsService } from './../contacts.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import * as data from './../../../forms/elements/elements.data';
import { HttpClient } from '@angular/common/http';
import { EditContactRelationshipModalComponent } from './edit-contact-reationships/edit-contact-relationship.component';
import { SharedService } from '../../../shared/shared.service';
import { KEYS } from '../../../services/keys';
import { Utilities } from './../../../services/utilities';
import { AppConfig } from './../../../app.config';
import { timer, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { AddAddressComponent } from '../../../shared/add-address/add-address.component';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../base-classes/portal-edit-base';
import { AddSkilTypeModalComponent } from './add-skill-type/add-skill-type.component';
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
import Swal from 'sweetalert2';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

declare let moment: any;

@Component({
  selector: 'add-edit-contact',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-contact.template.html',
  encapsulation: ViewEncapsulation.None
})
export class AddEditContactModal extends PortalEditBase implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'contact-edit';
  @ViewChild('addEditContactModal', { static: true }) public addEditContactModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @Output() removeAddress: EventEmitter<number> = new EventEmitter<number>()
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditContactRelationshipModalComponent;
  @ViewChild('addAddressModal', { static: true }) addAddressModal: AddAddressComponent;
  @ViewChild('addNewSkillTypeModal') addNewSkillTypeModal: AddSkilTypeModalComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @Output() _refreshSelectedCompanyGlobally: EventEmitter<any> = new EventEmitter();
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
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
  form: any;
  uploadedFiles: any[] = [];
  contact: any;
  contactValue: any;
  loading: boolean = false;
  isApplyAll: boolean = false;
  relationshipAdd: any;
  clientIDChanged: boolean = false;
  page: string;
  clientId: any;
  address: any[] = [];
  contactType: any[] = [];
  userList: any[] = [];
  sites: any[] = [];
  templateTabs: any;
  current_user: any;
  config: any;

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
  isAddSkill: boolean = false;
  isAddSkillType: boolean = false;
  credentialValue: any;
  credentialType: any[] = [];
  errorhtml: any = '';
  interactions: any[] = [];
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  isSearch: boolean = false;
  isSearchCompany: boolean = false;
  isCompanySearchAll: boolean = true;
  selectedRelation: any;
  searchResult: any[] = [];
  searchValue: any;
  isRelationshipSearch: boolean = false;
  objectClientId: string = '';
  accountLink: any;
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  objectList: any;

  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;

  securityInfo: any;
  usersList: any[] = [];
  groupsList: any[] = [];
  userGroupGeneral: any[] = [];
  userGroupEdit: any[] = [];
  userGroupDelete: any[] = [];
  isUserGeneral: boolean = false;
  isUserEdit: boolean = false;
  isUserDelete: boolean = false;
  selectUserGeneral: any = undefined;
  selectGroupGeneral: any = undefined;
  selectUserEdit: any = undefined;
  selectGroupEdit: any = undefined;
  selectUserDelete: any = undefined;
  selectGroupDelete: any = undefined;
  NewType: string;
  addNewType: boolean = false;
  note: string = '';
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  uploadFile: boolean = false;
  editModal: boolean = false;
  skillsValue: any;
  devicesValue: any;
  skillType: any[] = [];
  skillLevel: any[] = [];
  skillSince: any[] = [];
  isUpload: boolean = false;

  skillId: any;
  newSkillTypeId: any;
  newSkillType: any;
  newSkillLevel: any;
  since: any;
  newSkillNotes: any;
  newType: any;
  newCredsType: boolean = false;
  firstnameLength: boolean = false;
  middlenameLength: boolean = false;
  lastnameLength: boolean = false;
  descriptionLength: boolean = false;
  newTypeLength: boolean = false;
  emailLength: boolean = false;
  techTelLength: boolean = false;
  extLength: boolean = false;
  faxLength: boolean = false;
  homePhoneLength: boolean = false;
  cellLength: boolean = false;
  smsLength: boolean = false;
  websiteLength: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  overwriteExistingFiles: boolean = true;

  // Draft related variables
  draftTimeString: string = '';
  draftTime: number;
  notes: string;
  draftExists: boolean;
  discardDraftText: string;
  public selectedAddressId: any;
  accessDeniedResponse: any = null;
  public companySearchResult: any[] = [];
  public selectedRelationshipCompany: string;
  public selectedRelationshipCompanyName: string;

  public companySearchText: string = '';
  contactGroups: any[] = [];
  isHomePhoneError: boolean = false;
  isCellError: boolean = false;
  isTechTelError: boolean = false;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected contactsService: ContactsService,
    protected utilities: Utilities,
    private sidebarService: SidebarService,
    private _config: AppConfig,
    private sharedService: SharedService,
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
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };

    this.contact = {
      Name: '',
      ClientID: 0,
      ExpireDate: undefined,
      Description: '',
      Representative: '',
      WebSite: '',
      TechTel: '',
      SalesTel: '',
      Fax: 0,
      FirstName: '',
      MiddleInitial: '',
      LastName: ''
    };

    this.contactValue = {
      company: ''
    };

    this.config = _config.getConfig();

  }

  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  getselectAllObjectsList(): SelectOptionData[] {
    return data.selectAllObjects;
  }

  ngOnInit(): void {
    this.handleDraftInterval();
    this.addEditContactModal.onHidden.subscribe(() => {
      if (this.siteEntitySearch) {
        this.siteEntitySearch.resetSearch();
      }
    });
  }

  ngOnDestroy() {
    this.disconnectObserver();
  }

  select2Changed = (event) => { };

  show(contact: any, paginationObject?): void {
    this.reset();

    this.loader.show();
    this.contactValue = contact;
    this.clientId = contact.clientid;
    this.page = contact.page;
    this.editModal = true;
    this.getDateTimeFormat();
    this.selectedRelationshipCompany = this.contact.name;
    this.companySearchText = contact.Clientid;
    this.objectClientId = this.contact.ClientID;
    this.template = contact.template;
    this.paginationObject = paginationObject;
    if (this.template) {
      this.templateTab(this.template.TabID);
    }

    this.getContact(contact.ContactID, contact.clientid)

    if (localStorage.getItem('DisplayAllTabs') != '' || localStorage.getItem('DisplayAllTabs') != null)
      this.isTab = localStorage.getItem('DisplayAllTabs') == 'true' ? true : false;

    if (this.current_user.editpermissions ||
      (this.contact.ContactID == this.current_user.MyContactID &&
        this.current_user.AccessLevel == 0 &&
        this.current_user.Inventory === false)) {
      this.isTab = true;
    }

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

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  getContact(ContactID, CliendID) {
    this.contactsService.getContact(ContactID, CliendID, 'Edit')
      .subscribe(response => {
        if (response) {
          this.contact = response;
       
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
          }else {
            this.loadDate = true;
            this.contact.Description = this.usescapeHTML(this.contact.Description);
            this.oldType = response.ContactTypeID;
            this.oldClientId = response.ClientID;
            this.selectedAddressId = this.contact.AddressID;

            if (this.contact.Notes == '' || this.contact.Notes == 'null' || this.contact.Notes == null)
              this.isNoteThere = false
            else
              this.isNoteThere = true

            if (this.contact.NotesDraft) {
              this.draftExists = true;
              this.notes = this.contact.NotesDraft.DraftNotes;
              this.discardDraftText = this.sharedService.getDiscardDraftText(this.contact.NotesDraft.DraftUserName, this.contact.NotesDraft.DraftDateTime);
            } else {
              this.draftExists = false;
              this.notes = this.contact.Notes;
            }

            if (this.contact.Description == null)
              this.contact.Description = '';
            this.contact.FollowUpDate = this.contact.FollowUpDate ? new Date(this.contact.FollowUpDate) : undefined;
            // if (this.contact.FollowUpDate == undefined) {
            //   this.contact.FollowUpDate = new Date();
            // }
            this.contact.CompanyName = this.contact.ClientName;
            this.selectedRelationshipCompany = this.contact.ClientName ? this.contact.ClientName : '';
            this.selectedRelationshipCompanyName = this.contact.ClientName;

            if (response.hasOwnProperty("Warning") && response.Warning) {
              this.toastr.warning(response.Warning, '', {
                timeOut: 4000,
                enableHtml: true
              });
            }
            this.contact.ImageNameRecover = this.contact.ImageName ? this.contact.ImageName : '';
            if (this.contact.FileDeleted == true) {
              this.contact.ImageName = '';
            }

            this.address = [];
            if (this.contact.Dropdowns) {
              this.contact.Dropdowns.filter(y => {
                if (y.ContactTypes)
                  y.ContactTypes.filter(x => {
                    this.contactType.push({ label: x.ContactType, value: +x.ContactTypeID });
                  });
                if (y.Addresses)
                  y.Addresses.filter(x => {
                    this.address.push({ label: x.Address, value: +x.AddressID });
                  });
                if (y.Sites)
                  y.Sites.filter(x => {
                    this.sites.push({ label: x.Name, value: +x.SiteID });
                  });
                if (y.Users)
                  y.Users.filter(x => {
                    this.userList.push({ label: x.User, value: +x.UserID });
                  });
              });
            }

            this.updateAddressText(this.address);

            const contactKeys = Object.keys(this.contact);
            for (const key of contactKeys) {
              if (this.contact[key] === null || this.contact[key] == 'null') {
                this.contact[key] = '';
              }
            }

            if (document.getElementById('tab-CustomTemplate'))
              document.getElementById('tab-CustomTemplate').className = 'tab-pane';

            if (this.contact.Tabs) {
              this.ShowLessTabs(this.contact.Tabs, 'Contact', this.isNoteThere);
              this.contact.Tabs.filter(x => {
                this.utilities.setUpActiveTab(x);
              });
            }
            this.templateTabs = this.contact.Tabs.filter(x => x.TabType == 'Templates');
            this.contact.Tabs = this.contact.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');
            this.preloadTabs(this.contact.Tabs);

            // this.contact.FollowUpDate = this.contact.FollowUpDate ? new Date(this.contact.FollowUpDate) : new Date();
            this.contact.ExpireDate = this.contact.ExpireDate ? new Date(this.contact.ExpireDate) : '';
            this.objectClientId = this.contact.ClientID;
            this.addEditContactModal.show();
            if (this.template) {
              this.templateTabActive();
            }
            //this.sharedService.toogleZoom(false);
            this.CheckPasswordAccess(response, this.current_user);
          }
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
      });
  }

  checkLength(type) {
    switch (type) {
      case 'firstname':
        if (this.contact.FirstName.length == 100) {
          this.firstnameLength = true;
        } else {
          this.firstnameLength = false;
        }
        break;
      case 'middlename':
        if (this.contact.MiddleInitial.length > 1) {
          this.middlenameLength = true;
        } else {
          this.middlenameLength = false;
        }
        break;
      case 'lastname':
        if (this.contact.LastName.length == 50) {
          this.lastnameLength = true;
        } else {
          this.lastnameLength = false;
        }
        break;
      case 'description':
        if (this.contact.Description.length == 100) {
          this.descriptionLength = true;
        } else {
          this.descriptionLength = false;
        }
        break;
      case 'newType':
        if (this.NewType.length == 100) {
          this.newTypeLength = true;
        } else {
          this.newTypeLength = false;
        }
        break;
      case 'email':
        if (this.contact.Email.length == 100) {
          this.emailLength = true;
        } else {
          this.emailLength = false;
        }
        break;
      case 'techTel':
        if (this.contact.TechTel.length == 40) {
          this.techTelLength = true;
        } else {
          this.techTelLength = false;
        }
        break;
      case 'ext':
        if (this.contact.Ext.length == 50) {
          this.extLength = true;
        } else {
          this.extLength = false;
        }
        break;
      case 'fax':
        if (this.contact.Fax.length == 50) {
          this.faxLength = true;
        } else {
          this.faxLength = false;
        }
        break;
      case 'homePhone':
        if (this.contact.HomePhone.length == 50) {
          this.homePhoneLength = true;
        } else {
          this.homePhoneLength = false;
        }
        break;
      case 'cell':
        if (this.contact.Cell.length == 50) {
          this.cellLength = true;
        } else {
          this.cellLength = false;
        }
        break;
      case 'sms':
        if (this.contact.SMS.length == 50) {
          this.smsLength = true;
        } else {
          this.smsLength = false;
        }
        break;
      case 'website':
        if (this.contact.Picture.length == 500) {
          this.websiteLength = true;
        } else {
          this.websiteLength = false;
        }
        break;
    }
  }

  addAddress(val, addressId?) {
    this.addAddressModal.show(val, addressId, this.contact.ClientID, this.selectedRelationshipCompanyName);
  }

  public deleteAddress(addressId: number) {
    const addressName = this.address.find(i => i.value === addressId).label;
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Address: ${addressName}?`;
    this.confirmationMessageHeader = 'Delete Address';
    this.confirmationId = addressId.toString();
    this.confirmationType = 'Address';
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

        if (this.contact.AddressID === id) {
          this.contact.AddressID = null;
          this.removeAddress.emit(this.contactValue.accountID);
        } else {
          this.selectedAddressId = this.contact.AddressID;
        }

        this.toastr.success(this.translate.instant('langAddressDeletedSuccess'));
      }

      this.closeConfirmation();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeletingAddress'));
      throw error;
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
      Link1ID: this.contact.ContactID,
      Link2ID: +relation.id,
      Link2: this.accountLink,
      Link1: 'Contact',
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
      this.router.navigate(['app/contacts/' + this.contact.ContactTypeID], { queryParams: { ClientID: this.contact.ClientID } });
    } else {
      this.router.navigate(['app/contacts/' + this.contact.ContactTypeID], { queryParams: { ClientID: 0 } });
    }
  }
  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/contacts/' + this.contact.ClientID + '/' + this.contact.ContactID]);
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    Helpers.handleTemplateData(this.contact.ContactID);
    this.editModal = false;
    this._emitterForPagination.emit(this.paginationObject);
    this.addEditContactModal.hide();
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

  expandCreds(i) {
    const creds = document.getElementById(`creds_${i}`);
    creds.style.display = (creds.style.display == 'block' || creds.style.display == '') ? 'none' : 'block';
  }

  getCredentials(tab: any) {
    this.loader.show();
    this.sharedService.getCredentials(
      this.contact.ContactID, 'Contact', this.contact.ClientID).subscribe(response => {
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
        this.saveLoadedTab(tab.TabName)
        this.credentialType.push({ label: 'Add New Type', value: '' });
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getInteractionsForContacts(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(
      this.contact.ContactID, 'Contact', this.contact.ClientID).subscribe(response => {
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

  getSkills(tab: any) {
    this.loader.show();
    this.skillType = [];
    this.skillLevel = [];
    this.skillSince = [];
    this.sharedService.getSkills(this.contact.ContactID, 'Edit')
      .subscribe(response => {
        this.skillsValue = response;
        this.skillsValue.Dropdowns.filter(x => {
          if (x.SkillTypes) {
            x.SkillTypes.filter(y => {
              this.skillType.push({ label: y.SkillType, value: y.SkillTypeID });
            });

            if (this.skillType.length > 0) {
              this.newSkillTypeId = this.skillType[0].value;
              this.newSkillType = this.skillType[0].label
            }
          }
          if (x.SkillLevels) {
            x.SkillLevels.filter(y => {
              this.skillLevel.push({ label: y.SkillLevel, value: +y.SkillLevelID });
            });
          }
          if (x.SkillYears) {
            x.SkillYears.filter(y => {
              this.skillSince.push({ label: y.YearName, value: y.YearID });
            });
          }
        });
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  onChange(event, type) {
    switch (type) {
      case 1:
        this.newSkillTypeId = event.value;
        this.newSkillType = event.originalEvent.target.textContent;
        break;
      case 2:
        this.newSkillLevel = event.value;
        break;
      case 3:
        this.since = event.value;
        break;
    }
  }

  addNewSkill(val?) {
    
    let queryParam;
    if (val) {
      this.skillId = val;
    } else {
      queryParam = `&SkillID=0&SkillTypeID=${this.newSkillTypeId}`
      queryParam += `&SkillType=${this.newSkillType}`
      queryParam += `&SkillLevel=${this.newSkillLevel}`
      queryParam += `&Description=${this.newSkillNotes}`
      queryParam += `&Since=${this.since}`
    }

    if (!this.newSkillLevel) {
      this.toastr.error(this.translate.instant('langPleaseSelectSkillLevel'));
      return;
    }

    if (!this.since) {
      this.toastr.error(this.translate.instant('langPleaseSelectSkillSince'));
      return;
    }
    
    this.loader.show();
    this.contactsService.addNewSkill(this.contact.ContactID, queryParam)
      .subscribe(response => {
        if (response) {
          if (response.Error) {
            this.toastr.error(response.Error);
          } else {
            if (!val) {
              this.skillsValue.Skills.push({
                SkillID: response.SkillID,
                SkillTypeID: response.SkillTypeID,
                SkillType: this.newSkillType,
                SkillLevel: this.newSkillLevel,
                Since: this.since,
                Description: this.newSkillNotes
              });
            }
            this.isAddSkill = false;
            this.newSkillNotes = '';
            this.since = '';
            this.newSkillLevel = '';
            this.newSkillTypeId = '';
            this.toastr.success(this.translate.instant('langSkillAddedSuccess'));
          }
        }
        this.loader.hide();
      }, (error) => {
        this.loader.hide();
      });
  }

  deleteSkill(skill) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete skill ?';
    this.confirmationMessageHeader = 'Delete Skill';
    this.confirmationId = skill.SkillID;
    this.confirmationType = 'Skill';
  }

  addNewSkillType(event) {
    this.skillType.push(event);
    this.newSkillTypeId = event.value;
  }

  addSkillTypeModal() {
    this.addNewSkillTypeModal.show();
  }

  getAssignedDevices(tab: any) {
    this.loader.show();
    this.sharedService.getAssignedDevices(this.contact.ContactID, this.clientId, 'Edit')
      .subscribe(response => {
        if (response) {
          this.devicesValue = response;
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
        this.loading = false;
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  updateDevice(device) {
    this.loader.show();
    this.contactsService.updateDevice(device.DeviceID, this.contactValue.ContactID, device.ClientID)
      .subscribe(response => {
        if (response) {
          if (response.Update == 'Success') {
            this.toastr.success(this.translate.instant('langDeviceUpdateSucess'));
          } else {
            this.toastr.error(this.translate.instant('langDeviceUpdateError'));
          }
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langDeviceUpdateError'));
        this.loader.hide();
      });
  }

  public updateConfig(config: any): void {
    this.loader.show();
    this.contactsService.updateConfig(config.ConfigObjectID, this.contactValue.ContactID, config.ClientID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.Update === 'Success') {
        this.toastr.success(this.translate.instant('langConfigUpdateSuccess'));
      } else {
        this.toastr.error(this.translate.instant('langUpdatingConfError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langUpdatingConfError'));
      throw error;
    });
  }

  getSecurity(tab: any) {
    this.loader.show();
    this.contactsService.getSecurity(this.contactValue.ContactID, this.contactValue.ClientID).subscribe(response => {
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

  delete(interaction, index) {

  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.contact.ContactID, this.contact.ClientID, 'Contact')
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
    this.selectedRelationshipCompanyName = this.selectedRelationshipCompany;
    this.objectClientId = selectedCompany.id;
    this.companySearchResult = [];
    this.isSearch = false;
    this.searchValue = '';

    this.selectObjectsChanged({ value: this.accountLink });
  }

  search(val) {
    this.isSearchCompany = true;
    this.selectedRelation = undefined;
    this.companySearchText = val;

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

  deleteRelation(relation) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete relationship ?';
    this.confirmationMessageHeader = 'Delete Relationship';
    this.confirmationId = relation.LinkID;
    this.confirmationType = 'Relation';
  }

  editRelation(relation, index) {

    this.editRelationshipModal.show(relation);
  }

  addRelation(relationshipAdd) {
    this.loader.show();
    if (this.selectedRelation == undefined) {
      this.toastr.error(this.translate.instant('langSelectItem'));
      this.loader.hide();
    } else {
      const relationshipApiInfo = {
        ItemID: this.selectedRelation.id,
        ItemType: this.selectedRelation.itemType,
        AccountsType: 'Contact',
        Accounts_id: this.contactValue.ContactID,
        Notes: relationshipAdd.relationshipNote
      };
      this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {
        if (response && response.Save == "Success") {
          this.toastr.success(this.translate.instant('langRelationshipAdded'));
          this.isAddRelationShip = false;
          const link = {
            Notes: relationshipAdd.relationshipNote,
            link: 'Contact',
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
        this.loader.hide();
        
      }, error => {
        console.log('error', error);
        this.loader.hide();
      });
    }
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
    this.sharedService.ObjectList('Contact', event.value, method, this.contactValue.ContactID, this.objectClientId)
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

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  options() {
      var options = this.utilities.options(this.config, this.contact.ContactID, 'Contact');
      return options;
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

  saveAndClose() {
    this.onSubmit(true);
  }

  async onSubmit(val?) {

    if (this.isAddSkill) {
      Swal.fire({
        icon: 'info',
        html: 'Contact Skill Add is active. Please close or save the skill data before save contact.',
        confirmButtonText: 'Ok',
      }).then((result) => {

      })
      return;
    }
    

    const validationResponse = this.validateRequiredFields();
    if (!validationResponse.isValid) {
      this.toastr.error(this.translate.instant('langPleaseReview')+':' + validationResponse.summary, '', { enableHtml: true });
      return;
    }

    if (this.isHomePhoneError || this.isCellError || this.isTechTelError){
      this.toastr.error(this.translate.instant('langPhoneNumberValidation'));
      return;
    }

    var checkRelationValue = this.checkRelationAdded(this.relationshipInfo, this.selectedRelation);
    if (checkRelationValue) {
      this.toastr.error(this.translate.instant('langAddRelationshipSaveOrNot'));
      return;
    }
    
    if(!this.contact.FirstName) {
      this.toastr.error(this.translate.instant('langPleaseProvideContactName'), "");
      return;
    }

    if (this.firstnameLength) {
      this.toastr.error(this.translate.instant('langContactName100Char'), "");
      return;
    }

    if (this.lastnameLength) {
      this.toastr.error(this.translate.instant('langLastnameMustLess50Char'), "");
      return;
    }

    if (this.addNewType && this.newTypeLength) {
      this.toastr.error(this.translate.instant('langTypeMustLess100Char'), "");
      return;
    }

    if (this.descriptionLength) {
      this.toastr.error(this.translate.instant('langDescMustLess100Char'), "");
      return;
    }

    if (this.emailLength) {
      this.toastr.error(this.translate.instant('langEmailMustLess100Char'), "");
      return;
    }

    if (this.techTelLength) {
      this.toastr.error(this.translate.instant('langDirectNoMustLess50Char'), "");
      return;
    }

    if (this.extLength) {
      this.toastr.error(this.translate.instant('langExtensionMustLess50Char'));
      return;
    }

    if (this.faxLength) {
      this.toastr.error(this.translate.instant('langDirectFaxMustLess50Char'));
      return;
    }

    if (this.homePhoneLength) {
      this.toastr.error(this.translate.instant('langHomePhoneMustLess50Char'));
      return;
    }

    if (this.cellLength) {
      this.toastr.error(this.translate.instant('langMobileMustLess50Char'));
      return;
    }

    if (this.smsLength) {
      this.toastr.error(this.translate.instant('langSMSMustBeLes50Char'));
      return;
    }

    if (this.websiteLength) {
      this.toastr.error(this.translate.instant('langWebsiteMustLess500Char'));
      return;
    }

    if (this.contact.ClientID === 0 || this.contact.ClientID === '0') {
      this.toastr.error(this.translate.instant('langCompanyFieldIsRequired'));
      return;
    }

    if (this.contact.ContactTypeID) {
      localStorage.setItem('isError', 'true');
      const templateTabData: any = this.getTemplatesData();

      if (templateTabData) {

        var resNote = null;
        await this.confirmNotesDraft(this.draftExists, this.notes, this.contact.Notes).then((res) => {
          resNote = res;
          if (resNote.save_draft == false) {
            this.saveNoteDraft(false);
          }
        });

        this.loader.show();

        this.contact.userid = Helpers.getUserID(this.current_user);
        const expiredate = this.contact.ExpireDate ? this.sharedService.convertDate(this.contact.ExpireDate) : undefined;
        this.contact.FirstName = this.contact.FirstName == null ? '' : this.contact.FirstName;
        this.contact.LastName = this.contact.LastName == null ? '' : this.contact.LastName;
        this.contact.MiddleInitial = this.contact.MiddleInitial == null ? '' : this.contact.MiddleInitial;
        this.contact.TechTel = this.contact.TechTel == null ? '' : this.contact.TechTel;
        this.contact.InputHost = this.contact.InputHost == null ? '' : this.contact.InputHost;
        this.contact.Cell = this.contact.Cell == null ? '' : this.contact.Cell;
        this.contact.HomePhone = this.contact.HomePhone == null ? '' : this.contact.HomePhone;
        this.contact.Ext = this.contact.Ext == null ? '' : this.contact.Ext;
        this.contact.SMS = this.contact.SMS == null ? '' : this.contact.SMS;
        this.contact.Fax = this.contact.Fax == null ? '' : this.contact.Fax;
        this.contact.Email = this.contact.Email == null ? '' : this.contact.Email;
        this.contact.Picture = this.contact.Picture == null ? '' : this.contact.Picture;
        this.contact.FollowUpBy = this.contact.FollowUpBy == null ? '' : this.contact.FollowUpBy;
        this.contact.Notes = this.contact.Notes == null ? '' : this.contact.Notes;
        this.contact.SiteID = this.contact.SiteID == null ? '' : this.contact.SiteID;
        let FollowUpDate = this.contact.FollowUpDate ? new Date(this.contact.FollowUpDate) : '';
        if (FollowUpDate)
          FollowUpDate = this.sharedService.convertDate(FollowUpDate);

        const saveid = 1;
        const body: any = new URLSearchParams();

        body.set('FirstName', this.contact.FirstName);
        body.set('MIDDLEINITIAL', this.contact.MiddleInitial);
        body.set('LastName', this.contact.LastName);
        body.set('ClientID', this.contact.ClientID);
        body.set('siteID', this.contact.SiteID);
        if (this.NewType) {
          body.set('NewType', this.NewType);
        } else {
          body.set('ContactTypeID', this.contact.ContactTypeID);
        }
        body.set('OptOut', this.contact.OptOut);
        body.set('Description', this.contact.Description);
        body.set('LinkClientID', this.contact.ClientID);
        body.set('Email', this.contact.Email);
        body.set('addressid', this.selectedAddressId ? this.selectedAddressId : '');
        body.set('TechTel', this.contact.TechTel);
        body.set('Ext', this.contact.Ext);
        body.set('FAX', this.contact.Fax);
        body.set('HomePhone', this.contact.HomePhone);
        body.set('Cell', this.contact.Cell);
        body.set('SMS', this.contact.SMS);
        body.set('Picture', this.contact.Picture);

        if (this.contact.Picture) {
          await this.helpers.parseURLMetaData(this.contact.Picture).then(function (metaData) {
            body.set('URLMetaData', metaData ? metaData : '');
          })
        }
        else
          body.set('URLMetaData', "");

        body.set('FolderTypeIDNew', 1);
        body.set('FollowUpBy', this.contact.FollowUpBy);
        body.set('FollowUpDate', FollowUpDate == null ? '' : FollowUpDate);
        body.set('workhistorynote', this.note);
        body.set('Deleted', 'False');
        body.set('METHOD', `Edit`);
        body.set('Type', `Contact`);
        body.set('UserID', this.contact.userid);
        body.set('Table', `invContacts`);
        body.set('ID', this.contact.ContactID);
        body.set('TypeID', `ContactID`);
        body.set('Notes', resNote.notes);
        body.set('save_draft', resNote.save_draft);
        body.set('NoteBit', this.contact.NoteBit == null || this.contact.NoteBit == undefined ? false : this.contact.NoteBit);
        body.set('ContactRating', this.contact.ContactRating);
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
            // this.saving = false;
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
        //    // this.saving = false;
        //     Helpers.showRequiredError(data.summary);
        //     return;
        //   }
        // }

        this.contactsService.save(saveid, this.contact.ClientID, body).subscribe(response => {
          if (response) {
            this.loader.hide();
            this.modalClose.emit();
            this.note = '';


            if ((this.oldType != this.contact.ContactTypeID) || (this.oldClientId != this.contact.ClientID)) {
              const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
              this.sidebarService.getLeftMenu(Number(clientId), true);
            }

            this.toastr.success(this.translate.instant('langContactSaveSuccess'), null, { positionClass: 'toast-top-left' });

            if (this.contact && this.contact.NoteBit || this.contact.noteBitc)
              this.clearNoteBitLocalStorage('contact', this.contact.ContactID,this.newNotes);

            const clientId = GlobalConstants.clientId;
            if (clientId && Number(GlobalConstants.clientId) !== Number(this.contact.ClientID)) {
              this.clientIDChanged = true;
              this.sidebarService.getLeftMenu(this.contact.ClientID);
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
          this.toastr.error(error, null, { positionClass: 'toast-top-left' });
          throw error;
        });
      } else {
        this.loader.hide();
      }
    } else {
      this.toastr.error(this.translate.instant('langSelectContactType'), null, { positionClass: 'toast-top-left' });
      this.loader.hide();
    }
  }

  notebit(event) {
    this.contact.NoteBit = !this.contact.NoteBit;
  }
  getTemplatesData() {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.contactValue.ContactID);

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

  selectcompany(result, val) {
    this.selectedRelation = result;
    switch (val) {
      case 1: this.contact.ClientName = result.name;
        this.contact.ClientID = result.clientId;
        //this.changeSites();
        this.onSiteChange(null);
        break;
      case 2: // this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        // this.relationshipAdd.icon = result.icon;
        this.contact.CompanyName = result.name;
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
    this.contact.ClientName = '';
    this.contact.ClientID = 0;
  }

  changeSites() {
    this.sites = [{ label: "Select Site", value: 0 }];
    this.contactsService.changeSite(this.contact.ClientID)
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.sites.push({ label: x.Name, value: +x.SiteID });
          });
        }
      })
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

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
      case 'Skill': this.confirmDeleteSkill(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
      case 'Address': this.confirmDeleteAddress(val); break;
    }
  }

  confirmDeleteSkill(val) {
    this.loader.show();
    if (val) {
      this.contactsService.deleteSkill(val)
        .subscribe(response => {
          if (response) {
            if (response.Delete == 'Success') {
              this.skillsValue.Skills = this.skillsValue.Skills.filter(x => x.SkillID != val);
              this.toastr.success(this.translate.instant('langDeleteSkillSuccess'));
            } else if (response.Delete == 'Failed') {
              this.toastr.error(this.translate.instant('langDeleteSkillFailed'));
            }
          }
          this.loader.hide();
          this.closeConfirmation();
        }, error => {
          this.toastr.error(error);
          this.loader.hide();
        });
    } else {
      this.loader.hide();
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
        this.loader.hide();
        this.closeConfirmation();
      }, error => {
        console.log('error', error);
        this.loader.hide();
        this.toastr.error(error);
      });
    } else {
      this.closeConfirmation();
      this.loader.hide();
    }
  }

  confirmDeleteInteraction(val: number) {
    this.loader.show();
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
        this.loader.hide();
        this.closeConfirmation();
      }, error => {
        console.log('error', error);
        this.loader.hide();
        this.toastr.error(error);
      });
    } else {
      this.closeConfirmation();
    }
  }

  confirmApplyToAll(val) {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('Contact', this.contactValue.ContactID, this.contactValue.ClientID).subscribe(response => {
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

  deleteInteraction(interaction) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete interaction ?';
    this.confirmationMessageHeader = 'Delete Interaction';
    this.confirmationId = interaction.whID;
    this.confirmationType = 'Interaction';
  }

  followUpDateChange(date) {
    this.contact.FollowUpDate = date;
  }

  applyToAll(event) {
    this.isApplyAll = true;
    if (event) {
      this.isConfirmation = true;
      this.confirmationMessage = 'The above will replace existing ACLs for all Accounts. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all accounts';
      this.confirmationId = this.contact.ContactID;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  blockUsers(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    const msg = val == true ? 'blocked' : 'unblocked';
    this.sharedService.blockUsers('Contact', this.contact.ContactID, val).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langUsers')+" " + msg +" "+ this.translate.instant('langSuccessfully'));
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
    this.sharedService.blockClient('Contact', this.contactValue.ContactID, val).subscribe(response => {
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
    this.loader.show();
    const newUser = user;
    this.contactsService.addUser(this.contactValue.ContactID, section, userId).subscribe(response => {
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
    this.loader.show();
    const newGroup = group;
    this.contactsService.addGroup(this.contactValue.ContactID, section, groupId).subscribe(response => {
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

  deleteACL(section, ACLID, ACLEditID, ACLDeleteID) {
    this.loader.show();
    this.sharedService.deleteACL('Contact', this.contactValue.ContactID, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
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

  changeACL(allow, ACLID,type) {
    this.loader.show();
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
    this.sharedService.changeACL('Contact', this.contactValue.ContactID, ACLID, allow).subscribe(response => {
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

  editRelationConfirm(val) {
    this.relationshipInfo.filter(x => x.LinkID == val.LinkID)[0].Notes = val.Notes;
  }

  public addFile(event): void {
    this.loader.show();
    const fileList = event.event.files;
    this.form = event.form;
    for (let i = 0; i < fileList.length; i++) {
      const url = `&ClientID=${this.contactValue.clientid}&Type=Contact&ID=${this.contactValue.ContactID}`;
      const formData: FormData = new FormData();
      formData.append('file', fileList[i], fileList[i].name);
      this.sharedService.addFile(url, formData).subscribe(response => {
        if (response) {
          if (response.Error) {
            this.toastr.error(response.Error);
          } else {
            this.uploadedFiles.push(fileList[i].name);
            this.toastr.success(this.translate.instant('langImageUploadSuccess'));
            this.contact.FileDeleted = false;
            this.contact.ImageName = fileList[i].name;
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
    this.sharedService.deleteImage('Contact', record.ContactID, this.clientId)
      .subscribe(response => {
        if (response.Status == 'File Deleted') {
          this.contact.FileDeleted = true;
          this.contact.ImageNameRecover = this.contact.ImageName
        this.contact.ImageName = '';
          this.toastr.success(this.translate.instant('langImageDeleteSuccess'));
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
    this.sharedService.recoverImage('Contact', record.ContactID, record.ClientID)
      .subscribe(response => {
        if (response.Status == 'File Recovered') {
          this.contact.FileDeleted = false;
          this.contact.ImageName = this.contact.ImageNameRecover;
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

  // Reset All values when Modal opens Every time
  reset() {
    this.isSearch = false;
    this.addNewType = false;
    this.isAddRelationShip = false;
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.isAddSkill = false;
    this.isAddSkillType = false;
    this.newSkillTypeId = '';
    this.newSkillLevel = '';
    this.since = '';
    this.newSkillNotes = '';
    this.newType = '';
    this.credentialType = [];
    this.isApplyAll = false;
    this.objectList = undefined;
    this.selectUserGeneral = undefined;
    this.selectGroupGeneral = undefined;
    this.selectUserEdit = undefined;
    this.selectGroupEdit = undefined;
    this.selectUserDelete = undefined;
    this.selectGroupDelete = undefined;
    this.note = '';
    this.isUpload = false;

    this.firstnameLength = false;
    this.middlenameLength = false;
    this.lastnameLength = false;
    this.descriptionLength = false;
    this.newTypeLength = false;
    this.emailLength = false;
    this.techTelLength = false;
    this.extLength = false;
    this.faxLength = false;
    this.homePhoneLength = false;
    this.cellLength = false;
    this.smsLength = false;
    this.websiteLength = false;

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

    this.sharedService.saveNoteDraft(this.contact.ItemType, this.contact.ContactID, body).pipe(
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
    this.confirmationId = this.contact.ContactID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.contact.ItemType, this.contact.ContactID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.contact.Notes;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
    });
  }

  onUpload() {

  }

  onRatingChange(rating: number): void {
    this.contact.ContactRating = rating;
  }

  isHiddenField(fieldName: string) {
    if (this.contact && this.contact.HiddenFields) {
      return this.contact.HiddenFields.find(f => f.Field === fieldName);
    }
    else {
      return false;
    }
  }

  validateRequiredFields(): { isValid: boolean, summary: string } {
    let valid = true;
    let summary = '';
    if (this.contact) {
      const requiredFields = this.contact.RequiredFields;
      for (const f of requiredFields) {
        if (f.Field === 'FirstName' && (!this.contact.FirstName || this.contact.FirstName.length === 0)) {
          summary += '<br/>&bull; First Name is required';
          valid = false;
        }
        if (f.Field === 'LastName' && (!this.contact.LastName || this.contact.LastName.length === 0)) {
          summary += '<br/>&bull; Last Name is required';
          valid = false;
        }
        if (f.Field === 'SiteID' && (!this.contact.SiteID || this.contact.SiteID.length === 0)) {
          summary += '<br/>&bull; Site is required';
          valid = false;
        }
        if (f.Field === 'Description' && (!this.contact.Description || this.contact.Description.length === 0)) {
          summary += '<br/>&bull; Description is required';
          valid = false;
        }
        if (f.Field === 'Email' && (!this.contact.Email || this.contact.Email.length === 0)) {
          summary += '<br/>&bull; Email is required';
          valid = false;
        }
        if (f.Field === 'TechTel' && (!this.contact.TechTel || this.contact.TechTel.length === 0)) {
          summary += '<br/>&bull; Tech Telephone is required';
          valid = false;
        }
        if (f.Field === 'addressID' && (!this.selectedAddressId || this.selectedAddressId.length === 0 || this.selectedAddressId === '0')) {
          summary += '<br/>&bull; Address is required';
          valid = false;
        }
        if (f.Field === 'Ext' && (!this.contact.Ext || this.contact.Ext.length === 0)) {
          summary += '<br/>&bull; Extension is required';
          valid = false;
        }
        if (f.Field === 'Fax' && (!this.contact.Fax || this.contact.Fax.length === 0)) {
          summary += '<br/>&bull; Fax is required';
          valid = false;
        }
        if (f.Field === 'HomePhone' && (!this.contact.HomePhone || this.contact.HomePhone.length === 0)) {
          summary += '<br/>&bull; Home Phone is required';
          valid = false;
        }
        if (f.Field === 'Cell' && (!this.contact.Cell || this.contact.Cell.length === 0)) {
          summary += '<br/>&bull; Cell is required';
          valid = false;
        }
        if (f.Field === 'SMS' && (!this.contact.SMS || this.contact.SMS.length === 0)) {
          summary += '<br/>&bull; SMS is required';
          valid = false;
        }
        if (f.Field === 'Picture' && (!this.contact.Picture || this.contact.Picture.length === 0)) {
          summary += '<br/>&bull; Picture is required';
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
      this.getInteractionsForContacts(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Security' && this.shouldLoadTab(tab.TabName))
      this.getSecurity(tab);
    else if (tab.TabName == 'Skills' && this.shouldLoadTab(tab.TabName))
      this.getSkills(tab);
    else if (tab.TabName == 'Assigned Devices' && this.shouldLoadTab(tab.TabName))
      this.getAssignedDevices(tab);
    else if (tab.TabName == 'Sheets')
      this.isSheetTab = true;
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Contact Groups')
      this.getContactGroup();
  }

  /**
   * Preloads all the tabs data without confirmation.
   * 
   * @param tabs is the tabs structure for the object
   */
  preloadTabs(tabs: Tab[]) {
    for (const tab of tabs) {
      if (tab.TabName == 'Interaction')
        this.getInteractionsForContacts(tab);
      else if (tab.TabName == 'Relationships')
        this.getRelationShips(tab);
      else if (tab.TabName == 'Security')
        this.getSecurity(tab);
      else if (tab.TabName == 'Skills')
        this.getSkills(tab);
      else if (tab.TabName == 'Assigned Devices')
        this.getAssignedDevices(tab);
      else if (tab.TabName == 'Credentials')
        this.getCredentials(tab);
    }
  }


  getContactGroup() {
    this.loader.show();
    this.contactsService.getContactsGroups(this.contact.ContactID, this.clientId)
      .subscribe(response => {
        if (response) {
          this.contactGroups = response.Groups;
        }
          this.loader.hide();
        }, (error) => {
          this.loader.hide();
        });

  }

  assignMemberToObjectGroup(group) {
    const obj = {
      "ItemType": "Contact",
      "ItemID": this.contact.ContactID,
      "Data": {
        "ContactGroupID": group.GroupID,
        "Selected": group.Selected
      }
    }

    this.contactsService.assignMemberToObjectGroup(obj, this.clientId).subscribe(response => {
      if (response) {
        //  this.contactGroups = response.Groups;
        if (response.Success == true) {
          this.toastr.success(response.Message);
        } else {
          this.toastr.error(response.Message);
        }
      }
      this.loader.hide();
    }, (error) => {
      this.toastr.error(this.translate.instant('langErrorWhileAssignMemberToObject'));
      this.loader.hide();
    });
  }

  getCheckedValue(record) {
    if (record.Checked == "false" || record.Checked == "False" || record.Checked == false)
      return false;
    else
      return true;
  }
  
  ignoreInheritedCompanyGlobalBlockACLs(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    this.sharedService.ignoreGlobalBlock('Contact', this.contact.ContactID, val).subscribe(response => {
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
    this.sharedService.ignoreGlobalAllow('Contact', this.contact.ContactID, val).subscribe(response => {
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

  checkValidation(value,type) {
    var pattern = new RegExp(/^[0-9()+\- ]+$/);
    var result = pattern.test(value);

    if (type == 'HomePhone') {
      if (value && !result)
        this.isHomePhoneError = true;
      else
        this.isHomePhoneError = false;
    }

    if (type == 'Cell') {
      if (value && !result)
        this.isCellError = true;
      else
        this.isCellError = false;
    }


    if (type == 'TechTel') {
      if (value &&!result)
        this.isTechTelError = true;
      else
        this.isTechTelError = false;
    }

  }

  onSiteChange(site) {
    if (site?.id && site?.name) {
      this.contact.SiteID = site.id;
      this.contact.SiteName = site.name;
    } else {
      this.contact.SiteID = null;
      this.contact.SiteName = null;
    }
  }
}
