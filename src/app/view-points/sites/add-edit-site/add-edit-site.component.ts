import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, HostListener, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from '../../../forms/elements/elements.data';
import { SitesService } from '../sites.service';
import { EditSiteRelationshipModalComponent } from './edit-site-reationships/edit-site-relationship.component';
import { KEYS } from '../../../services/keys';
import { AppConfig } from './../../../app.config';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { Utilities } from './../../../services/utilities';
import { AddFilesModalComponent } from '../../../shared/add-files/add-files.component';
import { ListFilesModalComponent } from '../../../shared/list-files/list-files.component';
import { HttpClient } from '@angular/common/http';
import { timer, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { AddAddressComponent } from '../../../shared/add-address/add-address.component';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../../portal/base-classes/portal-edit-base';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { Tab } from '../../../shared/models/tab.model';
import { ParsingUtils } from '../../../portal/utils/parsing.utils';
import { TranslateService } from '@ngx-translate/core';
import { GlobalConstants } from '../../../../../src/app/core/helpers/global-constants';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';


declare let moment: any;

@Component({
  selector: 'add-edit-site',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './add-edit-site.template.html',
  encapsulation: ViewEncapsulation.None
})
export class AddEditSiteModal extends PortalEditBase implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'agreement-edit';
  @ViewChild('addEditSiteModal', { static: true }) public addEditSiteModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @Output() removeAddress: EventEmitter<number> = new EventEmitter<number>();
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditSiteRelationshipModalComponent;
  @ViewChild('addSiteAddressModal', { static: true }) addSiteAddressModal: AddAddressComponent;
  @ViewChild('addFilesModal', { static: true }) addFilesModal: AddFilesModalComponent;
  @ViewChild('listFilesModal', { static: true }) listFilesModal: ListFilesModalComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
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

    this.searchResult = [];
  }

  moment = moment;
  site: any;
  siteValue: any;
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
  folderValue: any;
  folderName: string = '';
  folderDescription: string = '';
  isAddFolder: boolean = false;
  credentialValue: any;
  interactions: any[] = [];
  siteInfo: any;
  address: any[] = [];
  contact: any[] = [];
  diagram: any[] = [];
  userList: any[] = [];
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  relationshipAdd: any;
  company: any;
  current_user: any;
  modal: any;
  config: any;
  clientId: any;
  isEditUsernamePassword: boolean = false;
  accessLevel: number = 0;
  templateTabs: any;
  editModal: boolean = false;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isCompanySearchAll: boolean = true;
  objectClientId: string = '';
  isSearch: boolean = false;
  searchValue: any;
  isRelationshipSearch: boolean = false;
  siteLink: any;
  objectList: any;
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  note: string = '';
  isFolderShowDeleted: boolean = false;
  groupsList: any[] = [];
  usersList: any[] = [];
  deletedFolders: any;
  nonDeletedFolders: any;
  isFolderDeleteFiles: boolean = false;
  deletedFiles: any[] = [];
  uploadedFiles: any[] = [];
  credentialType: any[] = [];
  errorhtml: any = '';
  userid: any;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  devicesValue: any;
  uploadFile: boolean = false;
  newType: boolean = false;
  assignDevicesSites: any[] = [];
  assignDevicesIPOperator: any[] = [];
  assignDevicesNameOperator: any[] = [];
  assignDevicesNameOperatorValue: number = 0;
  assignDevicesName: string = '';
  assignDevicesIPOperatorValue: number = 0;
  assignDevicesIP: string = '';
  devices: any[] = [];
  showDevices: boolean = false;
  numError: boolean = false;
  nameLength: boolean = false;
  descriptionLength: boolean = false;
  siteNumberLength: boolean = false;
  siteNumberLimit: boolean = false;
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
  public selectedAddressId: any;
  accessDeniedResponse: any = null;
  public companySearchResult: any[] = [];
  public selectedRelationshipCompany: string;
  public selectedRelationshipCompanyName: string;

  securityInfo: any;
  userGroupGeneral: any[] = [];
  userGroupEdit: any[] = [];
  userGroupDelete: any[] = [];

  selectUserGeneral: any = undefined;
  selectGroupGeneral: any = undefined;
  selectUserEdit: any = undefined;
  selectGroupEdit: any = undefined;
  selectUserDelete: any = undefined;
  selectGroupDelete: any = undefined;

  isUserGeneral: boolean = false;
  isUserEdit: boolean = false;
  isUserDelete: boolean = false;
  isApplyAll: boolean = false;
  isApplySome: boolean = false;
  page: string;
  clientIDChanged: boolean = false;

  constructor(
    private cdref: ChangeDetectorRef,
    private route: ActivatedRoute,
    public router: Router,
    protected sitesService: SitesService,
    private storageManager: LocalStoreManager,
    private _config: AppConfig,
    private sharedService: SharedService,
    private toastr: ToastrService,
    private sidebarService: SidebarService,
    protected utilities: Utilities,
    private http: HttpClient,
    private _dateFormatService: DateFormatService,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService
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

    this.site = {
      Name: '',
      ClientID: 0,
      Description: '',
      Fax: 0,
    };

    this.siteValue = {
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

  getselectAllObjectsList(): SelectOptionData[] {
    return data.selectAllObjects;
  }

  selectObjectsChanged(event) {
    this.objectClientId = this.objectClientId == '' ? this.clientId : this.objectClientId;
    this.loader.show();
    this.siteLink = event.value;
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
    this.sharedService.ObjectList('Site', event.value, method, this.siteValue.siteID, this.objectClientId)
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
    this.addEditSiteModal.onHidden.subscribe(() => {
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

  select2Changed = (event) => { };

  show(site: any, paginationObject?): void {
    this.reset();
    this.loader.show();
    this.siteValue = site;
    this.clientId = site.clientID;
    this.page = site.page;
    this.isEditUsernamePassword = false;
    this.isAddFolder = false;
    this.getDateTimeFormat();
    this.paginationObject = paginationObject;
    this.template = site.template;

    if (this.template) {
      this.templateTab(this.template.TabID);
    }

    this.getSite(site.siteID, site.clientID);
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

  getSite(siteID, clientID) {
    this.loader.show();
    this.sitesService.getSite(siteID, clientID, 'Edit')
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
            this.site = response;
            this.loadDate = true;
            this.site.Description = this.usescapeHTML(this.site.Description);
            this.selectedRelationshipCompany = this.site.ClientName ? this.site.ClientName : '';
            this.selectedRelationshipCompanyName = this.site.ClientName ? this.site.ClientName : '';
            this.objectClientId = this.site.ClientID;
            this.selectedAddressId = this.site.AddressID;

            if (this.site.Notes == '' || this.site.Notes == 'null' || this.site.Notes == null)
              this.isNoteThere = false
            else
              this.isNoteThere = true

            if (this.site.NotesDraft) {
              this.draftExists = true;
              this.notes = this.site.NotesDraft.DraftNotes;
              this.discardDraftText = this.sharedService.getDiscardDraftText(this.site.NotesDraft.DraftUserName, this.site.NotesDraft.DraftDateTime);
            } else {
              this.draftExists = false;
              this.notes = this.site.Notes;
            }

            if (this.site.NoteBit == null) {
              this.site.NoteBit = false;
            }
            if (response.Error) {
              this.toastr.error(response.Error);
            } else {
              if (this.site.Description == null)
                this.site.Description = '';
              this.site.FollowUpDate = this.site.FollowUpDate ? new Date(this.site.FollowUpDate) : undefined;
              // if (this.site.FollowUpDate == undefined) {
              //   this.site.FollowUpDate = new Date();
              // }
              this.contact = [];

              this.address = [];
              this.userList = [];
              this.diagram = [];
              this.assignDevicesSites = [];
              this.assignDevicesIPOperator = [];
              this.assignDevicesNameOperator = [];

              if (response.hasOwnProperty("Warning") && response.Warning) {
                this.toastr.warning(response.Warning, '', {
                  timeOut: 4000,
                  enableHtml: true
                });
              }

              if (this.site.Dropdowns) {
                this.site.Dropdowns.filter(y => {
                  if (y.Contacts)
                    y.Contacts.filter(x => {
                      this.contact.push({ label: x.FullName, value: +x.ContactID });
                    });
                  if (y.Addresses)
                    y.Addresses.filter(x => {
                      this.address.push({ label: x.Address, value: +x.AddressID });
                    });
                  if (y.Users)
                    y.Users.filter(x => {
                      this.userList.push({ label: x.User, value: +x.UserID });
                    });
                  if (y.Diagrams) {
                    y.Diagrams.filter(x => {
                      this.diagram.push({ label: x.DocName, value: +x.DocumentID });
                    });
                    if (this.site.Diagram)
                      this.site.Diagram = Number(this.site.Diagram);
                    if (!this.site.Diagram && this.diagram.length > 0)
                      this.site.Diagram = this.diagram[0].value;
                  }
                  if (y.AssignDevicesSites)
                    y.AssignDevicesSites.filter(x => {
                      this.assignDevicesSites.push({ label: x.Name, value: +x.SiteID });
                    });
                  if (y.AssignDevicesIPOperator)
                    y.AssignDevicesIPOperator.filter(x => {
                      this.assignDevicesIPOperator.push({ label: x.Operator, value: +x.Value });
                    });
                  if (y.AssignDevicesNameOperator)
                    y.AssignDevicesNameOperator.filter(x => {
                      this.assignDevicesNameOperator.push({ label: x.Operator, value: +x.Value });
                    });
                });
              }

              this.updateAddressText(this.address);

              this.site.telephone = this.site.telephone == 'null' ? '' : this.site.telephone;
              this.site.fax = this.site.fax == 'null' ? '' : this.site.fax;
              this.site.Notes = this.site.Notes == 'null' ? '' : this.site.Notes;

              if (document.getElementById('tab-CustomTemplate'))
                document.getElementById('tab-CustomTemplate').className = 'tab-pane';

              if (this.site.Tabs) {
                this.ShowLessTabs(this.site.Tabs, 'Site', this.isNoteThere);

                this.site.Tabs.filter(x => {
                  this.utilities.setUpActiveTab(x);
                });
                this.templateTabs = this.site.Tabs.filter(x => x.TabType == 'Templates');
                this.site.Tabs = this.site.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields');

                this.preloadTabs(this.site.Tabs);
              }

              this.addEditSiteModal.show();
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

  change() {
    if (this.site.Name.length == 100) {
      this.nameLength = true;
    } else {
      this.nameLength = false;
    }
  }

  changeDescription() {
    if (this.site.Description.length == 500) {
      this.descriptionLength = true;
    } else {
      this.descriptionLength = false;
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

  expandCreds(i) {
    const creds = document.getElementById(`creds_${i}`);
    creds.style.display = (creds.style.display == 'block' || creds.style.display == '') ? 'none' : 'block';
  }

  getCredentials(tab: any) {
    this.loader.show();
    this.sharedService.getCredentials(
      this.siteValue.siteID, 'site', this.siteValue.clientID).subscribe(response => {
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

  getNotes() {
  }

  getInteractionsForSites(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(
      this.siteValue.siteID, 'site', this.siteValue.clientID).subscribe(response => {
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
    this.site.FollowUpDate = date;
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

  addAddress(val, addressId?) {
    this.addSiteAddressModal.show(val, addressId, this.siteValue.clientID, this.selectedRelationshipCompanyName);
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

        if (this.site.AddressID === id) {
          this.site.AddressID = null;
          this.removeAddress.emit(this.siteValue.siteID);
        } else {
          this.selectedAddressId = this.site.AddressID;
        }

        this.toastr.success(this.translate.instant('langAddressDeletedSuccess'));
      }

      this.closeConfirmation();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeletingAddress'));
      throw error;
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

  // close() {
  //   this.isSheetTab = false;
  //   this.templates = [];
  //   this.templateTabId = 0;
  //   Helpers.handleTemplateData(this.siteValue.siteID);
  //   this.editModal = false;
  //   this.addEditSiteModal.hide();
  //   this.sharedService.resetZoom();
  // }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.siteValue.siteID, this.siteValue.clientID, 'site').subscribe(response => {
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
    this.selectObjectsChanged({ value: this.siteLink });
  }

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
    }, error => {
      console.log('error', error);
    });
  }
  searchAllCompanyClicked(value) {
    this.selectedRelationshipCompany = '';
    this.objectClientId = '0';
    this.selectedRelationshipCompanyName = 'ALL';
    this.selectObjectsChanged({ value: this.siteLink });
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
      case 1:
        this.siteValue.clientID = result.clientId;
        this.onSiteChange(null);
        break;
      case 2: // this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        // this.relationshipAdd.icon = result.icon;
        this.site.ClientName = result.name;
        this.objectClientId = result.id;
        this.selectObjectsChanged({ value: this.siteLink })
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

  changeState(relation) {
    if (!relation.note || relation.note == '') {
      if (!relation.checked)
        relation.checked = false;
    } else {
      relation.checked = true;
    }

    const relationModal = {
      ClientID: +this.objectClientId,
      Link1ID: this.siteValue.siteID,
      Link2ID: +relation.id,
      Link2: this.siteLink,
      Link1: 'Site',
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

  editRelation(relation) {
    this.editRelationshipModal.show(relation, this.siteValue.siteID);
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
      AccountsType: 'Site',
      Accounts_id: this.siteValue.siteID,
      Notes: relationshipAdd.relationshipNote

    };
    this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {
      if (response && response.Save == "Success") {
        this.toastr.success(this.translate.instant('langRelationshipAdded'));
        this.isAddRelationShip = false;
        const link = {
          Notes: relationshipAdd.relationshipNote,
          link: 'Site',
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
      var options = this.utilities.options(this.config, this.siteValue.siteID, 'Site');
      return options;
  }

  notebit(event) {
    this.site.NoteBit = !this.site.NoteBit;
  }

  getFolders(tab: any) {
    this.loader.show();
    this.sharedService.getFolders(this.siteValue.siteID, this.siteValue.clientID, 'Site').subscribe(response => {
      if (response) {
        this.usersList = [];
        this.groupsList = [];
        this.deletedFolders = response.Folders.filter(x => x.Deleted === true);
        this.nonDeletedFolders = response.Folders.filter(x => x.Deleted === false);
        response.Folders.filter(x => {
          x.Files.filter(y => {
            if (y.Deleted === true) {
              this.deletedFiles.push({
                FolderFileID: y.FolderFileID,
                FileName: y.FileName,
                Description: y.Description,
                SubmitBy: y.SubmitBy,
                mod_date: y.mod_date,
                FolderName: x.Name,
                FolderDescription: x.Description,
                FolderID: x.FolderID,
                Deleted: y.Deleted,
                InOut: y.InOut,
                InOutNotes: y.InOutNotes,
                SubmitDate: y.SubmitDate,
                SubmitTime: y.SubmitTime
              });
            }
          });
        });
        this.folderValue = this.nonDeletedFolders;
        if (this.deletedFolders.length > 0 || this.deletedFiles.length > 0) {
          this.isFolderShowDeleted = true;  
        } else
          this.isFolderShowDeleted = undefined;
        if (this.deletedFiles.length > 0)
          this.isFolderDeleteFiles = true;
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  trashDeleted() {
    this.loader.show();
    this.sharedService.trashDeleted('Site', this.siteValue.siteID, this.siteValue.clientID).subscribe(response => {
      if (response) {
        if (response.Delete == 'Success') {
          this.toastr.success(this.translate.instant('langFileRestoredFailed'));
          this.deletedFolders = [];
          this.deletedFiles = [];
          this.isFolderShowDeleted = undefined;
          this.isFolderDeleteFiles = false;
          this.folderValue = this.nonDeletedFolders;
        } else {
          this.toastr.error(this.translate.instant('langFolderFilesDeletedFailed'));
        }
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  restoreFile(file) {
    this.loader.show();
    const id = file.FolderFileID;
    this.sharedService.restoreFile(file.FolderFileID).subscribe(response => {
      if (response) {
        if (response.Restore == 'Success') {
          const newfile = this.deletedFiles.filter(x => x.FolderFileID == id)[0];
          newfile.Deleted = false;
          this.nonDeletedFolders.filter(x => x.FolderID == newfile.FolderID)[0].Files.push({
            FolderFileID: newfile.FolderFileID,
            FileName: newfile.FileName,
            Description: newfile.Description,
            SubmitBy: newfile.SubmitBy,
            mod_date: newfile.mod_date,
            InOut: newfile.InOut,
            InOutNotes: newfile.InOutNotes,
            Deleted: false
          });
          this.folderValue = this.nonDeletedFolders;
          this.deletedFiles = this.deletedFiles.filter(x => x.FolderFileID != newfile.FolderFileID);
          this.isFolderShowDeleted = true;
          this.isFolderDeleteFiles = false;
          if (this.deletedFolders.length == 0 && this.deletedFiles.length == 0) {
            this.isFolderShowDeleted = undefined;
          }
          this.toastr.success(this.translate.instant('langFolderFilesDeletedSuccess'));
        } else if (response.Restore == 'Failed') {
          this.toastr.error(this.translate.instant('langFileRestoredFailed'));
        }
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langFileRestoredFailed'), error);
      this.loader.hide();
    });
  }

  addNewFolder() {
    this.loader.show();
    this.sharedService
      .addFolder('Site', this.folderName, this.folderDescription, this.overwriteExistingFiles, this.siteValue.siteID,
        this.siteValue.clientID)
      .subscribe(response => {
        this.deletedFolders = response.Folders.filter(x => x.Deleted === true);
        this.nonDeletedFolders = response.Folders.filter(x => x.Deleted === false);
        this.folderValue = this.nonDeletedFolders;
        if (this.deletedFolders.length > 0) {
          this.isFolderShowDeleted = true;
        } else
          this.isFolderShowDeleted = undefined;
        this.isAddFolder = false;
        this.folderName = '';
        this.folderDescription = '';
        this.toastr.success(this.translate.instant('langFolderAddedSuccess'));
        this._emitter.emit();
        this.loader.hide();
        this.cdref.detectChanges();
      }, error => {
        this.loader.hide();
        this.toastr.error(error);
      });

  }

  updateFolder(field, folder) {
    let value = '';
    if (field == 'Name')
      value = folder.Name;
    else if (field == 'OverwriteExistingFiles')
      value = folder.OverwriteExistingFiles;
    else
      value = folder.Description;
    this.sharedService.updateFolder(folder.FolderID, field, value).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langFolderUpdated'));
        } else if (response.Save == 'Failed') {
          this.toastr.error(this.translate.instant('langFolderUpdatedFailed'));
        }
      }
    }, error => {
      console.log('error', error);
    });

  }

  restoreFolder(folder) {
    this.loader.show();
    const id = folder.FolderID;
    this.sharedService.restoreFolder(folder.FolderID).subscribe(response => {
      if (response) {
        if (response.Restore == 'Success') {
          const newfolder = this.deletedFolders.filter(x => x.FolderID == id)[0];
          newfolder.Deleted = false;
          this.nonDeletedFolders.push(newfolder);
          this.folderValue = this.nonDeletedFolders;
          this.deletedFolders = this.deletedFolders.filter(x => x.FolderID != id);
          this.isFolderShowDeleted = true;
          this.isFolderDeleteFiles = false;
          if (this.deletedFolders.length == 0 && this.deletedFiles.length == 0) {
            this.isFolderShowDeleted = undefined;
          }
          this.toastr.success(this.translate.instant('langFolderRestoredSuccess'));
        } else if (response.Restore == 'Failed') {
          this.toastr.error(this.translate.instant('langFolderRestoredFailed'));
        }
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langFolderRestoredFailed'), error);
      this.loader.hide();
    });
  }

  deleteFolder(folderId) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete folder ?';
    this.confirmationMessageHeader = 'Delete Folder';
    this.confirmationId = folderId;
    this.confirmationType = 'Folder';
  }

  confirmDeleteFolder(val: number) {
    if (val) {
      this.sharedService.deleteFolder(val,this.clientId).subscribe(response => {
        if (response) {
          if (response.Delete == 'Success') {
            const newfolder = this.nonDeletedFolders.filter(x => x.FolderID == val)[0];
            this.nonDeletedFolders = this.nonDeletedFolders.filter(x => x.FolderID != val);
            this.folderValue = this.nonDeletedFolders;
            newfolder.Deleted = true;
            this.deletedFolders.push(newfolder);
            this.isFolderShowDeleted = true;
            this.toastr.success(this.translate.instant('langFolderDeleteSuccess'));
          } else if (response.Delete == 'Failed') {
            this.toastr.error(this.translate.instant('langFolderDeleteFailed'));
          }
        }
        this.closeConfirmation();
      }, error => {
        this.toastr.error(error);
      });
    } else {
      this.closeConfirmation();
    }
  }

  uploadFiles(folder, fileList: any) {
    this.addFilesModal.addFiles(folder, this.clientId, fileList);
    this._emitter.emit();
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

  fileList(folder) {
    this.listFilesModal.show(folder, this.clientId);
  }

  showDeleted(val) {
    if (val) {
      this.folderValue = this.deletedFolders.concat(this.nonDeletedFolders);
      if (this.deletedFolders.length > 0 || this.deletedFiles.length > 0) {
        this.isFolderShowDeleted = false;
        this.isFolderDeleteFiles = true;
      }
    } else {
      this.folderValue = this.nonDeletedFolders;
      this.isFolderShowDeleted = true;
      this.isFolderDeleteFiles = false;
    }
  }

  onUpload(event) {
    for (const file of event.files) {
      this.uploadedFiles.push(file);
    }
  }

  addFilesConfirmationModal(val) {
    if (val) {
      this.folderValue.map(x => {
        if (x.FolderID == val.FolderID) {
          x.Files.push(val);
        }
      });
    }
  }

  deleteFileConfirmation(val) {
    this.folderValue.map(x => {
      if (x.FolderID == val[0].FolderID) {
        x.Files = val;
        x.Files.filter(y => {
          if (y.Deleted === true) {
            this.deletedFiles.push({
              FolderFileID: y.FolderFileID,
              FileName: y.FileName,
              Description: y.Description,
              SubmitBy: y.SubmitBy,
              mod_date: y.mod_date,
              FolderName: x.Name,
              FolderDescription: x.Description,
              FolderID: x.FolderID,
              Deleted: y.Deleted,
              InOut: y.InOut,
              InOutNotes: y.InOutNotes,
            });
          }
        });
      }
    });

    if (this.deletedFolders.length > 0 || this.deletedFiles.length > 0) {
      this.isFolderShowDeleted = true;
    } else
      this.isFolderShowDeleted = undefined;
    if (this.deletedFiles.length > 0)
      this.isFolderDeleteFiles = true;

    this._emitter.emit();
  }

  updateDevice(device) {
    this.loader.show();
    this.sitesService.updateDevice(device.DeviceID, this.siteValue.siteID)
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

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  saveAndClose() {
    this.onSubmit(true);
  }

  getPreview(val?) {
    this.loader.show();
    this.showDevices = true;

    let query = "";
    let obj = {
      ItemType: 'Site',
      ItemID: this.siteValue.siteID,
      ClientID: this.clientId,
    }
    if (this.assignDevicesName) {
      obj['Name'] = this.assignDevicesName;
      obj['NameOperator'] = this.assignDevicesNameOperatorValue;
    }
    if (this.assignDevicesIP) {
      obj['IPOperator'] = this.assignDevicesIPOperatorValue;
      obj['IPAddress'] = this.assignDevicesIP;
    }

    if (val) {
      obj['Move'] = true;
    } else {
      obj['Move'] = false;
    }

    this.sharedService.getPreview(obj, this.clientId)
      .subscribe(response => {
        if (response.Status == "Error") {
          this.devices = []
        } else {
          this.devices = Helpers.handleAssignDeviceResponse(response);
          if (val)
            this.toastr.success(this.translate.instant('langDeviceMoved'));
        }

        this.loader.hide();
      }, error => {
        this.loader.hide();
        this.showDevices = false;
        throw error;
      });
  }

  changeRepersentative() {
    if (!(/^-?(0|[1-9]\d*)?$/.test(this.site.SiteNumberOfPCs)) && this.site.SiteNumberOfPCs && this.site.SiteNumberOfPCs != '') {
      this.numError = true;
    } else {
      this.numError = false;
      if (this.site.SiteNumberOfPCs < 2147483647) {
        this.siteNumberLimit = false;
      } else {
        this.siteNumberLimit = true;
      }
    }


    if (this.site.SiteNumberOfPCs.length == 10) {
      this.siteNumberLength = true;
    } else {
      this.siteNumberLength = false;
    }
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
      this.router.navigate(['app/sites/' + this.siteValue.clientID + '/' + this.siteValue.siteID]);
    } else {
      this.router.navigate(['app/sites/' + this.siteValue.clientID + '/0']);
    }
  }
  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/sites/' + this.siteValue.clientID + '/' + this.siteValue.siteID]);
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    this.isSheetTab = false;
    this.isDrawTab = false;
    Helpers.handleTemplateData(this.siteValue.siteID);
    this.editModal = false;
    this.addEditSiteModal.hide();
    this._emitter.emit();
    this._emitterForPagination.emit(this.paginationObject);
  }

  async onSubmit(val?) {

    var checkRelationValue = this.checkRelationAdded(this.relationshipInfo, this.selectedRelation);
    if (checkRelationValue) {
      this.toastr.error(this.translate.instant('langAddRelationshipSaveOrNot'));
      return;
    }

    if (!this.site.Name) {
      this.toastr.error(this.translate.instant('langProvideSiteName'));
      return;
    }

    if (this.nameLength) {
      this.toastr.error(this.translate.instant('langSiteName100Char'));
      return;
    }

    if (this.descriptionLength) {
      this.toastr.error(this.translate.instant('langDescription100Char'));
      return;
    }

    if (this.numError) {
      this.toastr.error(this.translate.instant('langUsersMustBeNo'));
      return;
    }

    if (this.siteNumberLength) {
      this.toastr.error(this.translate.instant('langUsersLess10Char'));
      return;
    }

    if (this.siteNumberLimit) {
      this.toastr.error(this.translate.instant('langUserMustBeBtnSpecficDigit'));
      return;
    }



    localStorage.setItem('isError', 'true');
    const templateTabData: any = this.getTemplatesData();
    if (templateTabData) {

      var resNote = null;
      await this.confirmNotesDraft(this.draftExists, this.notes, this.site.Notes).then((res) => {
        resNote = res;
        if (resNote.save_draft == false) {
          this.saveNoteDraft(false);
        }
      });
      this.saving = true;
      this.loader.show();

      let FollowUpDate = this.site.FollowUpDate ? new Date(this.site.FollowUpDate) : '';
      if (FollowUpDate)
        FollowUpDate = this.sharedService.convertDate(FollowUpDate);

      const siteKeys = Object.keys(this.site);
      for (const key of siteKeys) {
        if (this.site[key] === null || this.site[key] == 'null') {
          this.site[key] = '';
        }
      }

      const body: any = new URLSearchParams();
      const saveid = 1;
      body.set('siteid', this.siteValue.siteID);
      body.set('ClientID', this.site.ClientID);
      body.set('notesTrigger', 'Site');
      body.set('FollowUpBy', this.site.FollowUpBy ? this.site.FollowUpBy : '');
      body.set('FollowUpDate', FollowUpDate == null ? '' : FollowUpDate);
      body.set('workhistorynote', this.note ? this.note : '');
      body.set('addressid', this.selectedAddressId ? this.selectedAddressId : 0);
      body.set('SiteNumberOfPCs', this.site.SiteNumberOfPCs ? this.site.SiteNumberOfPCs : '');
      body.set('diagram', this.site.Diagram ? this.site.Diagram : '');
      body.set('LinkClientID', this.clientId);
      body.set('FolderTypeIDNew', 1);
      body.set('Notes', resNote.notes);
      body.set('save_draft', resNote.save_draft);
      body.set('Name', this.site.Name ? this.site.Name : '');
      body.set('Description', this.site.Description ? this.site.Description : '');
      body.set('CONTACTID', this.site.ContactID ? this.site.ContactID : 0);
      body.set('NoteBit', this.site.NoteBit == null || this.site.NoteBit == undefined ? false : this.site.NoteBit);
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

      this.sitesService.save(saveid, this.site.ClientID, body).subscribe(response => {
        this.loader.hide();
        this.saving = false;

        if (response) {
          if (response.Save == 'Success') {
            this.modalClose.emit();
            this.toastr.success(this.translate.instant('langSiteSaveSuccessfully'), null, { positionClass: 'toast-top-left' });
            if (this.site && this.site.NoteBit || this.site.noteBitc)
              this.clearNoteBitLocalStorage('site', this.site.SiteID, this.newNotes)
            if (GlobalConstants.clientId) {
              if (Number(GlobalConstants.clientId) != this.site.ClientID) {
                this.clientIDChanged = true;
                this.sidebarService.getLeftMenu(this.site.ClientID);
              }
            }
            this._emitter.emit();

            if (val) {
              // this.router.navigate(['app/sites/' + this.siteValue.clientID + '/' + this.siteValue.siteID]);              
              this.close(val);
            }

          } else {
            this.toastr.error(this.translate.instant('langSiteSavingError'), null, { positionClass: 'toast-top-left' });
          }
        }
      }, error => {
        this.loader.hide();
        this.saving = false;
        this.toastr.error(this.translate.instant('langSiteSavingError'), null, { positionClass: 'toast-top-left' });
        throw error;
      });
    } else {
      this.loader.hide();
      this.saving = false;
    }
  }

  getTemplatesData() {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.site.SiteID);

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

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Folder': this.confirmDeleteFolder(val); break;
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
      case 'Address': this.confirmDeleteAddress(val); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  reset() {
    // this.clearMessage = false;
    this.isSearch = false;
    this.isEditUsernamePassword = false;
    this.isAddRelationShip = false;
    // this.isAddAccountType = false;
    this.note = '';
    // this.newAccountType = '';
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    // this.showpassword = false;
    // this.clearUsername = false;
    this.isFolderShowDeleted = undefined;
    this.isFolderDeleteFiles = false;
    this.objectList = undefined;
    // this.referenceIds = [];
    this.deletedFiles = [];
    this.credentialType = [];
    this.devices = [];
    this.showDevices = false;
    // this.isApplyAll = false;

    // this.selectUserGrpGeneral = undefined;
    // this.selectUserGrpEdit = undefined;
    // this.selectUserGrpDelete = undefined;

    this.nameLength = false;
    this.descriptionLength = false;
    this.siteNumberLength = false;
    this.siteNumberLimit = false;


    localStorage.removeItem('isError');
    this.activeTabId = null;
    this.templateFieldsUpdates = [];

    this.selectUserGeneral = undefined;
    this.selectGroupGeneral = undefined;
    this.selectUserEdit = undefined;
    this.selectGroupEdit = undefined;
    this.selectUserDelete = undefined;
    this.selectGroupDelete = undefined;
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

    this.sharedService.saveNoteDraft(this.site.ItemType, this.site.SiteID, body).pipe(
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
    this.confirmationId = this.site.SiteID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.site.ItemType, this.site.SiteID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.site.Notes;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
    });
  }

  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    this.setCurrentTab(tab.TabName);
    if (tab.TabName == 'Folders' && this.shouldLoadTab(tab.TabName))
      this.getFolders(tab);
    else if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractionsForSites(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Sheets')
      this.isSheetTab = true;
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
  }


  getSecurity(tab: any) {
    this.loader.show();
    this.sharedService.getSecurity(this.siteValue.siteID, this.clientId, "Site").subscribe(response => {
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

      this.cdref.detectChanges();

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
            this.toastr.error(this.translate.instant('Please select User'));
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
    this.sharedService.addUser(this.siteValue.siteID, section, userId, "Site").subscribe(response => {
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
    this.sharedService.addGroup(this.siteValue.siteID, section, groupId, "Site").subscribe(response => {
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
      this.confirmationMessage = 'The above will replace existing ACLs for all Sites. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all sites';
      this.confirmationId = this.siteValue.siteID;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  confirmApplyToAll(val) {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('Site', this.siteValue.siteID, this.clientId).subscribe(response => {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langSettingAppliedToAllSites'));
        } else
          this.toastr.error(this.translate.instant('langSettingAppliedToAllSitesError'));
        this.loader.hide();
        this.closeConfirmation();
      }, error => {
        this.toastr.error(this.translate.instant('langSettingAppliedToAllSitesError'));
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
    this.sharedService.blockUsers('Site', this.siteValue.siteID, val).subscribe(response => {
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
    this.sharedService.blockClient('Site', this.siteValue.siteID, val).subscribe(response => {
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
    this.sharedService.deleteACL('Site', this.siteValue.siteID, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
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
    this.sharedService.changeACL('Site', this.siteValue.siteID, ACLID, allow).subscribe(response => {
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
  /**
   * Preloads all the tabs data without confirmation.
   * 
   * @param tabs is the tabs structure for the object
   */
  preloadTabs(tabs: Tab[]) {
    for (const tab of tabs) {
      if (tab.TabName == 'Folders')
        this.getFolders(tab);
      else if (tab.TabName == 'Interaction')
        this.getInteractionsForSites(tab);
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
    this.sharedService.ignoreGlobalBlock('Site', this.siteValue.siteID, val).subscribe(response => {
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
    this.sharedService.ignoreGlobalAllow('Site', this.siteValue.siteID, val).subscribe(response => {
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
       this.site.SiteID = site.id;
       this.site.SiteName = site.name;
/*        this.siteValue.SiteID = site.id;
       this.siteValue.SiteName = site.name; */
     } else {
       this.site.SiteID = null;
       this.site.SiteName = null;
       /* this.siteValue.SiteID = null;
       this.siteValue.SiteName = null; */
     }
   }

   onContactChange(contact) {
    if (contact?.id && contact?.name) {
      this.site.ContactID = contact.id;
      this.site.ContactName = contact.name;
    } else {
      this.site.ContactID = null;
      this.site.ContactName = null;
    }
  }
}
