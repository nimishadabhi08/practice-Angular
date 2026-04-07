import { Component, HostBinding, OnInit, Inject, ViewChild, EventEmitter, Output, ViewEncapsulation, HostListener, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from '../../../forms/elements/elements.data';
import { IpNetworksService } from '../ip-networks.service';
import { EditIpnetworkRelationshipModalComponent } from './edit-ip-network-reationships/edit-ip-network-relationship.component';
import { KEYS } from '../../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { AppConfig } from './../../../app.config';
import { Utilities } from './../../../services/utilities';
import { HttpClient } from '@angular/common/http';
import { timer, Subscription } from 'rxjs';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalEditBase } from '../../../portal/base-classes/portal-edit-base';
import { finalize } from 'rxjs/operators';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../components/loader/loader.service';
import { Tab } from '../../../shared/models/tab.model';
import { ParsingUtils } from '../../../portal/utils/parsing.utils';
import { SidebarService } from '../../../../../src/app/layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../../../src/app/core/helpers/global-constants';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';
import { AccessDeniedComponent } from '../../../shared/access-denied/access-denied.component';

declare let moment: any;

@Component({
  selector: 'add-edit-ipnetwork',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './add-edit-ip-network.template.html',
  encapsulation: ViewEncapsulation.None
})
export class AddEditIpNetworkModal extends PortalEditBase implements OnInit, OnDestroy {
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
  @HostBinding('class') classes = 'agreement-edit';
  @ViewChild('addEditIpNetworkModal', { static: true }) public addEditIpNetworkModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditIpnetworkRelationshipModalComponent;
  @ViewChild('accessDeniedModal', { static: true }) accessDeniedModal: AccessDeniedComponent;
  @Output() modalClose: EventEmitter<any> = new EventEmitter<any>()
  @Output() _close: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() _emitterForPagination: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  moment = moment;
  ipNetwork: any;
  ipNetworkValue: any;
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
  folderValue: any;
  folderName: string = '';
  folderDescription: string = '';
  isAddFolder: boolean = false;
  credentialValue: any;
  isAddCredential: boolean = false;
  interactions: any[] = [];
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  relationshipAdd: any;
  current_user: any;
  modal: any;
  clientId: any;
  isEditUsernamePassword: boolean = false;
  accessLevel: number = 0;
  editModal: boolean = false;
  sites: any[] = [];
  secondarySites: any[] = [];
  DNSServers1: any[] = [];
  DHCPServers: any[] = [];
  defaultGateways: any[] = [];
  userList: any[] = [];
  subnetMask: any[] = [];
  ipVersion: any[] = [];
  templateTabs: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isCompanySearchAll: boolean = true;
  objectClientId: string = '';
  isSearch: boolean = false;
  searchValue: any;
  siteLink: any;
  objectList: any;
  typeSite: boolean = false;
  typeCompany: boolean = false;
  typeDocument: boolean = false;
  isRelationshipSearch: boolean = false;
  config: any;
  note: any;
  isTemplateTab: boolean = false;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  templates: any[] = [];
  templateTabId: number;

  assignDevicesIPNetworks: any[] = [];
  assignDevicesIPOperator: any[] = [];
  assignDevicesNameOperator: any[] = [];
  assignDevicesNameOperatorValue: number = 0;
  assignDevicesName: string = '';
  assignDevicesIPOperatorValue: number = 0;
  assignDevicesIP: string = '';
  showDevices: boolean = false;
  devices: any[] = [];
  numError: boolean = false;
  subnetMaskError: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  saving: boolean = false;
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;

  // Draft related variables
  draftTimeString: string = '';
  draftTime: number;
  notes: string;
  draftExists: boolean;
  discardDraftText: string;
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

  groupsList: any[] = [];
  usersList: any[] = [];

  page: string;
  clientIDChanged: boolean = false;
  accessDeniedResponse: any = null;


  constructor(
    private cdref: ChangeDetectorRef,
    private route: ActivatedRoute,
    public router: Router,
    protected ipNetworksService: IpNetworksService,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private _config: AppConfig,
    protected utilities: Utilities,
    private http: HttpClient,
    private _dateFormatService: DateFormatService,
    private modals: ModalsService,
    private translate: TranslateService,
    private loader: LoaderService,
    private sidebarService: SidebarService,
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

    this.ipNetwork = {
      SiteName: '',
      ClientID: 0,
      Description: '',
      Fax: 0,
    };

    this.ipNetworkValue = {};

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

  ngOnInit(): void {
    this.handleDraftInterval();
    this.addEditIpNetworkModal.onHidden.subscribe(() => {
      if (this.siteEntitySearch) {
        this.siteEntitySearch.resetSearch();
      }
    });

  }

  ngOnDestroy() {
    this.disconnectObserver();
  }

  select2Changed = (event) => { };

  show(ipNetwork: any, paginationObject?): void {
    this.reset();
    this.loader.show();
    this.ipNetworkValue = ipNetwork;
    this.clientId = ipNetwork.clientID;
    this.page = ipNetwork.page;
    this.isEditUsernamePassword = false;
    this.isAddCredential = false;
    this.isAddFolder = false;
    this.getDateTimeFormat();
    this.template = ipNetwork.template;
    this.paginationObject = paginationObject;
    if (this.template) {
      this.templateTab(this.template.TabID);
    }

    this.getNetwork(ipNetwork.subnetID, ipNetwork.clientID);
    if (localStorage.getItem('DisplayAllTabs') != '' || localStorage.getItem('DisplayAllTabs') != null)
      this.isTab = localStorage.getItem('DisplayAllTabs') == 'true' ? true : false;

    this.accessLevel = this.current_user.AccessLevel;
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
      this.router.navigate(['app/ipnetworks/' + this.ipNetworkValue.clientID + '/' + this.ipNetworkValue.subnetID]);
    } else {
      this.router.navigate(['app/ipnetworks/' + this.ipNetworkValue.clientID + '/0']);
    }
  }
  navigateToDetail() {
    this.closeModal();
    this.router.navigate(['app/ipnetworks/' + this.ipNetworkValue.clientID + '/' + this.ipNetworkValue.subnetID]);
  }
  closeModal() {
    this.templates = [];
    this.templateTabId = 0;
    this.isSheetTab = false;
    this.isDrawTab = false;
    Helpers.handleTemplateData(this.ipNetworkValue.siteID);
    this.editModal = false;
    this._emitter.emit();
    this._emitterForPagination.emit(this.paginationObject);
    this.addEditIpNetworkModal.hide();
    
  }

  saveTab() {
    this.isTab = !this.isTab;
    localStorage.setItem('DisplayAllTabs', this.isTab.toString());
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  getNetwork(subnetID, clientID) {
    this.loader.show();
    this.ipNetworksService.getIpnetwork(subnetID, clientID, 'Edit')
      .subscribe(response => {
        if (response) {

          if (response.AccessDenied) {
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
            this.ipNetwork = response;

            this.ipNetwork.Description = this.usescapeHTML(this.ipNetwork.Description);
            this.selectedRelationshipCompany = this.ipNetwork.ClientName ? this.ipNetwork.ClientName : '';
            this.selectedRelationshipCompanyName = this.ipNetwork.ClientName ? this.ipNetwork.ClientName : '';
            this.objectClientId = this.ipNetwork.ClientID;

            if (this.ipNetwork.Notes == '' || this.ipNetwork.Notes == 'null' || this.ipNetwork.Notes == null)
              this.isNoteThere = false
            else
              this.isNoteThere = true

            if (this.ipNetwork.NotesDraft) {
              this.draftExists = true;
              this.notes = this.ipNetwork.NotesDraft.DraftNotes;
              this.discardDraftText = this.sharedService.getDiscardDraftText(this.ipNetwork.NotesDraft.DraftUserName, this.ipNetwork.NotesDraft.DraftDateTime);
            } else {
              this.draftExists = false;
              this.notes = this.ipNetwork.Notes;
            }

            if (this.ipNetwork.SiteName == null)
              this.ipNetwork.SiteName = '';
            if (this.ipNetwork.Description == null)
              this.ipNetwork.Description = '';
            this.ipNetwork.FollowUpDate = this.ipNetwork.FollowUpDate ? new Date(this.ipNetwork.FollowUpDate) : undefined;
            // if (this.ipNetwork.FollowUpDate == undefined) {
            //   this.ipNetwork.FollowUpDate = new Date();
            // }

            this.sites = [];
            this.secondarySites = [];
            this.DNSServers1 = [];
            this.DHCPServers = [];
            this.defaultGateways = [];
            this.userList = [];
            this.subnetMask = [];
            this.ipVersion = [
              { label: this.translate.instant('langIPv4'), value: 'IPv4' },
              { label: this.translate.instant('langIPv6'), value: 'IPv6' },
            ];

            // Fix to enable IP version selection
            this.ipNetwork.ipv6SubnetMask = this.ipNetwork.SubnetMask;
            // Enable IPv6 in dropdown if subnet mask is comply with this version
            if (/^\/\d*?$/gm.test(this.ipNetwork.SubnetMask)) {
              this.ipNetwork.ipVersion = 'IPv6';
            }
            else {
              this.ipNetwork.ipVersion = 'IPv4';
            }

            if (this.ipNetwork.Dropdowns) {
              this.ipNetwork.Dropdowns.filter(y => {
                if (y.Sites) {
                  var sitesArray = JSON.parse(y.Sites);
                  sitesArray.filter(x => {
                    if (x.Name || x.SiteID)
                      this.sites.push({ label: x.Name, value: +x.SiteID });
                    else
                      this.sites.push({ label: x.name, value: +x.siteID });
                  });

                  sitesArray.filter(x => {
                    if (x.Name || x.SiteID)
                      this.secondarySites.push({ label: x.Name, value: +x.SiteID });
                    else
                      this.secondarySites.push({ label: x.name, value: +x.siteID });
                  });
                }
                if (y.SubnetMask) {
                  var subnetMaskArray: any;
                  subnetMaskArray = JSON.parse(y.SubnetMask);
                  subnetMaskArray.filter(x => {
                    if (x.SubnetMask || x.SubnetSize)
                      this.subnetMask.push({ label: x.SubnetMask, value: +x.SubnetSize });
                    else
                      this.subnetMask.push({ label: x.subnetMask, value: +x.subnetSize });
                  });
                }
                //if (y.SecondarySites)
                //  y.SecondarySites.filter(x => {
                //    this.secondarySites.push({ label: x.Name, value: +x.SiteID });
                //  });
                if (y.DeviceServerIPs) {
                  var deviceServerIPsArray = JSON.parse(y.DeviceServerIPs);
                  deviceServerIPsArray.filter(x => {
                    if (x.Server || x.IpID)
                      this.DNSServers1.push({ label: x.Server, value: +x.IpID });
                    else
                      this.DNSServers1.push({ label: x.server, value: +x.ipid });
                  });

                  deviceServerIPsArray.filter(x => {
                    if (x.Server || x.IpID)
                      this.DHCPServers.push({ label: x.Server, value: +x.IpID });
                    else
                      this.DHCPServers.push({ label: x.server, value: +x.ipid });
                  });

                  deviceServerIPsArray.filter(x => {
                    if (x.Server || x.IpID)
                      this.defaultGateways.push({ label: x.Server, value: +x.IpID });
                    else
                      this.defaultGateways.push({ label: x.server, value: +x.ipid });
                  });
                }
                if (y.Users) {
                  var usersArray = JSON.parse(y.Users);
                  usersArray.filter(x => {
                    if (x.User || x.UserID)
                      this.userList.push({ label: x.User, value: +x.UserID });
                    else
                      this.userList.push({ label: x.user, value: +x.userID });
                  });
                }

                if (y.AssignDevicesIPNetworks) {
                  var assignDevicesIPNetworksArray = JSON.parse(y.AssignDevicesIPNetworks);
                  assignDevicesIPNetworksArray.filter(x => {
                    if (x.SubnetName || x.SubnetID)
                      this.assignDevicesIPNetworks.push({ label: x.SubnetName, value: +x.SubnetID });
                    else
                      this.assignDevicesIPNetworks.push({ label: x.subnetName, value: +x.subnetID });
                  });
                }
                if (y.DevicesOperators) {
                  var devicesOperatorsArray = JSON.parse(y.DevicesOperators);
                  devicesOperatorsArray.filter(x => {
                    if (x.Operator || x.Value)
                      this.assignDevicesIPOperator.push({ label: x.Operator, value: +x.Value });
                    else
                      this.assignDevicesIPOperator.push({ label: x.operator, value: +x.value });
                  });

                  devicesOperatorsArray.filter(x => {
                    if (x.Operator || x.Value)
                      this.assignDevicesNameOperator.push({ label: x.Operator, value: +x.Value });
                    else
                      this.assignDevicesNameOperator.push({ label: x.operator, value: +x.value });
                  });
                }
              });
            }

            if (document.getElementById('tab-CustomTemplate'))
              document.getElementById('tab-CustomTemplate').className = 'tab-pane';

            if (this.ipNetwork.Tabs) {
              this.ShowLessTabs(this.ipNetwork.Tabs, 'IP', this.isNoteThere);
              this.ipNetwork.Tabs.filter(x => {
                this.utilities.setUpActiveTab(x);
              });
              this.templateTabs = this.ipNetwork.Tabs.filter(x => x.TabType == 'Templates');
              this.ipNetwork.Tabs = this.ipNetwork.Tabs.filter(x => x.TabType !== 'Templates' && x.TabType !== 'CustomFields' && x.TabName !== 'Devices');
              this.preloadTabs(this.ipNetwork.Tabs);
            }

            this.addEditIpNetworkModal.show();
            if (this.template) {
              this.templateTabActive();
            }

            //this.sharedService.toogleZoom(false);
          }
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.toastr.error(error.error.Error.split('.')[0]);
        this.loader.hide();
      });
  }

  getFolders() {
  }

  getCredentials() {

  }

  getInteractionsForIpNetwork(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.ipNetworkValue.subnetID, 'Ipnetwork', this.ipNetworkValue.clientID)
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

  delete(interaction, index) {

  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.ipNetworkValue.subnetID, this.ipNetworkValue.clientID, 'Ipnetwork').subscribe(response => {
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
        this.ipNetworkValue.clientID = result.clientId;
        break;
      case 2: // this.relationshipAdd.relationshiptype = result.itemType + '-' + result.name;
        // this.relationshipAdd.icon = result.icon;
        this.ipNetwork.ClientName = result.name;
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
      AccountsType: 'Ipnetwork',
      Accounts_id: this.ipNetworkValue.subnetID,
      Notes: relationshipAdd.relationshipNote

    };
    this.sharedService.saveRelationship(relationshipApiInfo).subscribe(response => {
      if (response && response.Save == "Success") {
        this.toastr.success(this.translate.instant('langRelationshipAdded'));
        this.isAddRelationShip = false;
        const link = {
          Notes: relationshipAdd.relationshipNote,
          link: 'Ipnetwork',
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
    this.sharedService.ObjectList('Ipnetwork', event.value, method, this.ipNetworkValue.subnetID, this.objectClientId)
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
      Link1ID: this.ipNetworkValue.subnetID,
      Link2ID: +relation.id,
      Link2: this.siteLink,
      Link1: 'Ipnetwork',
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
    this.editRelationshipModal.show(relation, this.ipNetworkValue.subnetID);
  }

  editRelationConfirm(val) {
    this.relationshipInfo.filter(x => x.LinkID == val.LinkID)[0].Notes = val.Notes;
  }

  
  options() {
      var options = this.utilities.options(this.config, this.ipNetworkValue.subnetID, 'Ipnetwork');
      return options;
  }


  notebit(event) {
    this.ipNetwork.NoteBit = !this.ipNetwork.NoteBit;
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
      ItemType: 'IPNetwork',
      ItemID: this.ipNetworkValue.subnetID,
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
        if (response.Status === 'Error') {
          console.log('Error: server error');
          this.devices = [];
        } else {
          this.devices = Helpers.handleAssignDeviceResponse(response);
          if (val)
            this.toastr.success(this.translate.instant('langDevicesMovedToSelectedIPNet'));
        }

        this.loader.hide();
      }, error => {
        this.loader.hide();
        this.showDevices = false;
        throw error;
      });
  }

  async onSubmit(val?) {
    this.toastr.clear();

    var checkRelationValue = this.checkRelationAdded(this.relationshipInfo, this.selectedRelation);
    if (checkRelationValue) {
      this.toastr.error(this.translate.instant('langAddRelationshipSaveOrNot'));
      return;
    }

    if (!this.ipNetwork.SubnetName) {
      this.toastr.error(this.translate.instant('langNetworkNameMustProvide'));
      return;
    }


    if (this.numError) {
      this.toastr.error(this.translate.instant('langVLANIDMustBeNumber'));
      return;
    }

    if (!this.ipNetwork.Network) {
      this.toastr.error(this.translate.instant('langNetworkAddresMustProvide'));
      return;
    }

    if (this.subnetMaskError) {
      this.toastr.error(this.translate.instant('langPleaseChooseSubnetMask'));
      return;
    }

    if (this.ipNetwork.ipVersion === 'IPv6'
      && (!this.ipNetwork.ipv6SubnetMask || !/^\/\d*?$/gm.test(this.ipNetwork.ipv6SubnetMask))) {
      this.toastr.error(this.translate.instant('langIncorrectIpv6SubnetMask'));
      return;
    }

    localStorage.setItem('isError', 'true');
    if (this.ipNetwork.SubnetSize != -1) {
      this.subnetMaskError = false;
      const templateTabData: any = this.getTemplatesData();
      if (templateTabData) {

        var resNote = null;
        await this.confirmNotesDraft(this.draftExists, this.notes, this.ipNetwork.Notes).then((res) => {
          resNote = res;
          if (resNote.save_draft == false) {
            this.saveNoteDraft(false);
          }
        });
        this.saving = true;
        this.loader.show();


        let FollowUpDate = this.ipNetwork.FollowUpDate ? new Date(this.ipNetwork.FollowUpDate) : '';
        if (FollowUpDate)
          FollowUpDate = this.sharedService.convertDate(FollowUpDate);

        const ipNetworkKeys = Object.keys(this.ipNetwork);
        for (const key of ipNetworkKeys) {
          if (this.ipNetwork[key] === null || this.ipNetwork[key] == 'null') {
            this.ipNetwork[key] = '';
          }
        }

        const body: any = new URLSearchParams();
        const saveid = 1;

        body.set('SiteID', this.ipNetwork.SiteID ? this.ipNetwork.SiteID : '');
        body.set('SiteTwoID', this.ipNetwork.SiteTwoID ? this.ipNetwork.SiteTwoID : '');
        body.set('SubnetName', this.ipNetwork.SubnetName == null ? '' : this.ipNetwork.SubnetName);
        body.set('vlanid', this.ipNetwork.VLANID == null ? '' : this.ipNetwork.VLANID);
        body.set('Network', this.ipNetwork.Network ? this.ipNetwork.Network : '');
        body.set('DNSServer1', this.ipNetwork.DNSServer1 ? this.ipNetwork.DNSServer1 : '');
        body.set('DNSServer1Value', this.ipNetwork.DNSServer1Value == null ? '' : this.ipNetwork.DNSServer1Value);
        body.set('DNSServer2', this.ipNetwork.DNSServer2 ? this.ipNetwork.DNSServer2 : '');
        body.set('DNSServer2Value', this.ipNetwork.DNSServer2Value == null ? '' : this.ipNetwork.DNSServer2Value);
        body.set('DHCPServer', this.ipNetwork.DHCPServer ? this.ipNetwork.DHCPServer : '');
        body.set('DHCPServerValue', this.ipNetwork.DHCPServerValue == null ? '' : this.ipNetwork.DHCPServerValue);
        body.set('DefaultGW', this.ipNetwork.DefaultGW ? this.ipNetwork.DefaultGW : '');
        body.set('DefaultGWValue', this.ipNetwork.DefaultGWValue == null ? '' : this.ipNetwork.DefaultGWValue);
        body.set('Description', this.ipNetwork.Description ? this.ipNetwork.Description : '');
        body.set('LinkClientID', this.ipNetworkValue.clientID);
        body.set('FollowUpBy', this.ipNetwork.FollowUpBy == null ? '' : this.ipNetwork.FollowUpBy);
        body.set('FollowUpDate', FollowUpDate == null ? '' : FollowUpDate);
        body.set('workhistorynote', this.note == null ? '' : this.note);
        body.set('Deleted', 'False');
        body.set('METHOD', 'Edit');
        body.set('Type', 'Subnet');
        body.set('UserID', Helpers.getUserID(this.current_user));
        body.set('Table', 'invSubnets');
        body.set('ID', this.ipNetworkValue.subnetID);
        body.set('TypeID', 'SubnetID');
        body.set('SubnetID', this.ipNetworkValue.subnetID);
        body.set('Notes', resNote.notes);
        body.set('save_draft', resNote.save_draft);
        body.set('NoteBit', this.ipNetwork.NoteBit == null || this.ipNetwork.NoteBit == undefined ? false : this.ipNetwork.NoteBit);
        body.set('IPVersion', this.ipNetwork.ipVersion);

        if (this.ipNetwork.ipVersion === 'IPv4') {
          body.set('SubnetSize', `${this.ipNetwork.SubnetSize}`);
          body.set('SubnetMask', '');
        }
        else if (this.ipNetwork.ipVersion === 'IPv6') {
          body.set('SubnetMask', this.ipNetwork.ipv6SubnetMask);
          body.set('SubnetSize', '');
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

        this.ipNetworksService.save(saveid, this.ipNetworkValue.clientID, body).subscribe(response => {
          this.loader.hide();
          this.saving = false;
          if (response) {
            if (response.Save == 'Success') {
              this.toastr.clear();
              this.toastr.success(this.translate.instant('langIPSaveSuccess'), null, { positionClass: 'toast-top-left' });

              if (this.ipNetwork && this.ipNetwork.NoteBit || this.ipNetwork.noteBitc)
                this.clearNoteBitLocalStorage('networkValue', this.ipNetwork.ObjectID, this.newNotes)

              this._emitter.emit();

              if (val) {
                this.loader.hide();
                this.saving = false;
                //this.router.navigate(['app/ipnetworks/' + this.ipNetworkValue.clientID + '/' + this.ipNetworkValue.subnetID]);
                this.close(val);
              }

            } else {
              this.toastr.error(this.translate.instant('langSavingIpError'));
            }
          }
        }, error => {
          this.loader.hide();
          this.saving = false;
          this.toastr.error(this.translate.instant('langSavingIpError'), null, { positionClass: 'toast-top-left' });
          throw error;
        });
      } else {
        this.loader.hide();
        this.saving = false;
      }
    } else {
      this.loader.hide();
      this.subnetMaskError = true;
      this.toastr.error(this.translate.instant('langPleaseChooseSubnetMask'), null, { positionClass: 'toast-top-left' });
    }
  }

  getTemplatesData() {
    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    const data = this.sharedService.processTemplatesData(templatesData, this.ipNetworkValue.subnetID);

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
      case 'Relation': this.confirmDeleteRelation(val); break;
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
      case 'Interaction': this.confirmDeleteInteraction(val); break;
      case 'SecurityApplyAll': this.confirmApplyToAll(val); break;
    }
  }

  private confirmDeleteInteraction(val) {
    if (val) {
      this.sharedService.deleteInteraction(val).subscribe(response => {
        if (response.Delete == 'Success') {
          this.toastr.success(this.translate.instant('langDeleteInteractionSucccess'));
          this.interactions = this.interactions.filter(x => x.whID != val);
        } else if (response.Delete == 'Failed') {
          this.toastr.error(this.translate.instant('langDeleteInteractionFailed'));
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

  changeRepersentative() {
    if (!(/^-?(0|[1-9]\d*)?$/.test(this.ipNetwork.VLANID)) && this.ipNetwork.VLANID && this.ipNetwork.VLANID != '') {
      this.numError = true;
    } else {
      this.numError = false;
    }
  }

  reset() {
    // this.clearMessage = false;
    this.isSearch = false;
    this.isEditUsernamePassword = false;
    this.isAddCredential = false;
    this.isAddRelationShip = false;
    // this.isAddAccountType = false;
    this.isAddCredential = false;
    this.note = '';
    // this.newAccountType = '';
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    // this.showpassword = false;
    // this.clearUsername = false;
    this.objectList = undefined;
    // this.referenceIds = [];
    // this.isApplyAll = false;

    // this.selectUserGrpGeneral = undefined;
    // this.selectUserGrpEdit = undefined;
    // this.selectUserGrpDelete = undefined;
    this.subnetMaskError = false;
    this.numError = false;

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

    this.sharedService.saveNoteDraft(this.ipNetwork.ItemType, this.ipNetwork.SubnetID, body).pipe(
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
    this.confirmationId = this.ipNetwork.SubnetID;
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    this.sharedService.discardDraft(this.ipNetwork.ItemType, this.ipNetwork.SubnetID).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;
        this.notes = this.ipNetwork.Notes;
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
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
    this.ipNetwork.FollowUpDate = date;
  }

  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    this.setCurrentTab(tab.TabName);
    if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractionsForIpNetwork(tab);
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
      if (tab.TabName == 'Interaction')
        this.getInteractionsForIpNetwork(tab);
      else if (tab.TabName == 'Relationships')
        this.getRelationShips(tab);
      else if (tab.TabName == 'Security')
        this.getSecurity(tab);
      else if (tab.TabName == 'Credentials')
        this.getCredentials();
    }
  }

  getSecurity(tab: any) {
    this.loader.show();
    this.sharedService.getSecurity(this.ipNetworkValue.subnetID, this.clientId, "IPNetwork").subscribe(response => {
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
    this.sharedService.addUser(this.ipNetworkValue.subnetID, section, userId, "IPNetwork").subscribe(response => {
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
    this.sharedService.addGroup(this.ipNetworkValue.subnetID, section, groupId, "IPNetwork").subscribe(response => {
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
      this.confirmationMessage = 'The above will replace existing ACLs for all IPNetworks. Are you Sure?';
      this.confirmationMessageHeader = 'Apply to all IPNetworks';
      this.confirmationId = this.ipNetworkValue.subnetID;
      this.confirmationType = 'SecurityApplyAll';
    }
  }

  confirmApplyToAll(val) {
    this.loader.show();
    if (val) {
      this.sharedService.applyToAll('IPNetwork', this.ipNetworkValue.subnetID, this.clientId).subscribe(response => {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langSettingAppliedTofacilitiesSuccess'));
        } else
          this.toastr.error(this.translate.instant('langSettingAppliedTofacilitiesError'));
        this.loader.hide();
        this.closeConfirmation();
      }, error => {
        this.toastr.error(this.translate.instant('langSettingAppliedTofacilitiesError'));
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
    this.sharedService.blockUsers('IPNetwork', this.ipNetworkValue.subnetID, val).subscribe(response => {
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
    this.sharedService.blockClient('IPNetwork', this.ipNetworkValue.subnetID, val).subscribe(response => {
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
    this.sharedService.deleteACL('IPNetwork', this.ipNetworkValue.subnetID, ACLID, ACLEditID, ACLDeleteID).subscribe(response => {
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
    this.sharedService.changeACL('IPNetwork', this.ipNetworkValue.subnetID, ACLID, allow).subscribe(response => {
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

  ignoreInheritedCompanyGlobalBlockACLs(val) {
    this.loader.show();
    val = val == true ? 1 : 0;
    this.sharedService.ignoreGlobalBlock('IPNetwork', this.ipNetworkValue.subnetID, val).subscribe(response => {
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
    this.sharedService.ignoreGlobalAllow('IPNetwork', this.ipNetworkValue.subnetID, val).subscribe(response => {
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
       this.ipNetwork.SiteID = site.id;
       this.ipNetwork.SiteName = site.name;
     } else {
       this.ipNetwork.SiteID = null;
       this.ipNetwork.SiteName = null;
     }
   }
}
