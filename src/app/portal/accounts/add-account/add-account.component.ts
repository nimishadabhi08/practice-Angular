import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountsService } from '../accounts.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription, timer } from 'rxjs';
import { HttpParams, HttpClient } from '@angular/common/http';
import { AddEditAccountModal } from '../add-edit-account/add-edit-account.component';
import { CompanyDashboardService } from '../../company-dashboard/company-dashboard.service';
import { ColumnChangesService } from '@swimlane/ngx-datatable';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalAddBaseComponent } from '../../base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

@Component({
  selector: 'add-account',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-account.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddAccount extends PortalAddBaseComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('accountName', { static: true }) accountName: ElementRef;
  @ViewChild('addEditAccountModal', { static: true }) addEditAccountModal: AddEditAccountModal;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  @ViewChild('devicesEntitySearch') devicesEntitySearch: EntitySearchBarComponent;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  accountTypes: any[] = [];
  accountTypeId: number = 0;
  accountname: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  nameError: boolean = false;
  companyError: boolean = false;
  hideDescription: boolean = false;
  typeError: boolean;
  keyPressed = true;
  isAddAccountType: boolean = false;
  newType: string = '';
  siteList: any[] = [];
  siteId: number = 0;
  SiteName: string;
  Description: string = '';
  descLength: boolean = false;
  deviceList: any[] = [];
  deviceID: any;
  DeviceName: string;
  constructor(
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private CompanyDashboardService: CompanyDashboardService,
    private http: HttpClient,
    private router: Router,
    private _sidebarService: SidebarService,
    private cdref: ChangeDetectorRef,
    public loader: LoaderService,
    private translate: TranslateService,
    private route: ActivatedRoute
  ) {
    super();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.loader.show();

    this.getTypes();
    this.setCompany();
    this.route.params
      .subscribe(params => {
        if (params.id) {
          this.getTypes();
        }
      });
  }

  ngOnInit() {
    super.ngOnInit();
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    this.sharedService.setFocusOnMobile(this.accountName);
  }

  ngOnDestroy(): void {
    if (this.siteEntitySearch) {
      this.siteEntitySearch.resetSearch();
    }
    if (this.devicesEntitySearch) {
      this.devicesEntitySearch.resetSearch();
    }
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'Account' ? true : false;
    if (init) {
      this.getTypes();
      this.setCompany();
      localStorage.removeItem('init');
    }

    this.cdref.detectChanges();
  }

  getTypes() {
    this.accountTypes = [];
    this.sharedService.getTypes('Account')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.accountTypes.push({ label: x.AccountType, value: +x.AccountTypeID });
          });
          this.accountTypes.unshift({ label: "Select Account Type", value: 0 })
          this.accountTypeId = localStorage.getItem('objectId') ? +localStorage.getItem('objectId') : 0;
          if (localStorage.getItem(KEYS.ACCOUNT_TYPE_ID)) {
            this.accountTypeId = Number(localStorage.getItem(KEYS.ACCOUNT_TYPE_ID));
          }
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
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
    this.relationshipAdd.relationshiptype = result.name;
    this.relationshipAdd.icon = result.icon;
    this.companyError = false;
    this.searchResult = [];
    this.isSearch = false;
    this.searchValue = '';
    this.onSiteChange(null);
    this.onDevicesChange(null);
  }

  clearCompany() {
    this.selectedRelation = null;
    this.relationshipAdd.relationshiptype = '';
    this.relationshipAdd.icon = '';
    this.companyError = true;
  }

  onSubmit(addMore) {
    this.submitting = true;
    if (this.fieldValidation()) {
      this.nameError = false;
      this.companyError = false;
      this.typeError = false;
      this.loader.show();
      const body: any = new URLSearchParams();

      if (this.siteId)
        body.set('siteID', this.siteId.toString())
      body.set('Name', this.accountname);
      body.set('ClientID', this.selectedRelation.clientId);
      if (this.isAddAccountType) {
        body.set('NewType', this.newType ? `${this.newType}` : '');
      } else {
        body.set('accounttypeid', this.accountTypeId ? `${this.accountTypeId}` : '');
      }
      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'Account');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invAccounts');
      body.set('ID', '');
      body.set('TypeID', 'AccountID');
      body.set('Description', this.Description);
      if (this.deviceID)
        body.set('DeviceID', this.deviceID ? this.deviceID : '');
      this.sharedService.addForm(this.selectedRelation.clientId, body)
        .subscribe(response => {
          if (response) {
            if (response['Login'] == 'Failed') {
              this.router.navigate(['/login']);
            } else if (response['Status'] == 'Failed') {
              this.toastr.error(this.translate.instant(response['Error']), '',
                {
                  disableTimeOut: true,
                  enableHtml: true,
                });
              this.submitting = false;
              this.loader.hide();
              return;
            }
            else {
              if (this.accountTypes) {
                var isaccid = this.accountTypes.find((type) => type.value == this.accountTypeId);
                if (isaccid) {
                  var newObjectAdd = { Type: 'Account', label: isaccid.label, TypeID: isaccid.value, newMenuType: 'Accounts' }
                  localStorage.setItem(KEYS.NEW_OBJECT_ADDED, JSON.stringify(newObjectAdd));
                }
              }
              this._sidebarService.manualUpdate.next(true);
              localStorage.setItem(KEYS.ACCOUNT_TYPE_ID, this.accountTypeId.toString());
              if (addMore) {
                this.submitting = false;
                this.accountname = '';
                this.toastr.clear();
                this.toastr.success(this.translate.instant('langAccountSaveSuccessfully'), '', {
                  positionClass: 'toast-top-left',
                  timeOut: 2000
                });
              }
              else {
                this.editModal(response['id'], this.selectedRelation.clientId);
              }
            }
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.submitting = false;
          this.loader.hide();
        });

    } 

    this.submitting = false;

  }

  editModal(AccountID, ClientID) {
    const record = {
      accountID: AccountID,
      clientID: ClientID,
      page: 'add'
    };
    this.addEditAccountModal.show(record);
  }

  dateConversion(dateValue) {
    const date = new Date(dateValue);
    return (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();
  }

  setCompany() {
    var clientID = GlobalConstants.clientId;
    if (clientID != "" && clientID != "0" && clientID != null) {
      this.CompanyDashboardService.getCompany(clientID, 'view')
        .subscribe(response => {
          if (response) {
            if (response['Login'] == 'Failed') {
              this.router.navigate(['/login']);
            } else {
              this.sharedService.companySearch(response.clientname).subscribe(response => {
                if (response) {
                  response.forEach((item) => {
                    if (item.id == clientID)
                      this.selectcompany(item, 3);
                  });
                }
              }, error => {
                console.log('error', error);
              });
            }
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }
  }

  hideHelp() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideDescription = true
            localStorage.setItem('hideHelp', 'true')
            this.toastr.clear();
            this.toastr.success(this.translate.instant('langEnableHelp'), '', {
              positionClass: 'toast-top-left',
              timeOut: 5000
            })
          } else {
            this.hideDescription = false;
            localStorage.removeItem('hideHelp')
          }
        }
      })
  }

  onSearchKeyup(event: KeyboardEvent): void {
    if (event.keyCode)
      this.keyPressed = true;
    else
      this.keyPressed = false;
  }

  getSites() {
    this.siteList = [{ label: 'Select Site', value: ''}];
    this.sharedService.getLists('SiteList', this.selectedRelation.clientId)
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.siteList.push({ label: x.Name, value: +x.SiteID });
          });
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  changeDesc() {
    if (this.Description.length == 250) {
      this.descLength = true;
    } else {
      this.descLength = false;
    }
  }
  addEditCloseEvent() {
    this.submitting = false;
  }

  getDevices() {
    this.deviceList = [];
    this.loader.show();
    this.sharedService.getLists('DeviceList', this.selectedRelation.clientId)
      .subscribe(response => {
        if (response) {
          this.deviceList = [{ label: 'Select Device', value: null }]
          response.filter(x => {
            this.deviceList.push({ label: x.hostname, value: +x.deviceid });
          });
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  fieldValidation() {
    var isValid = true;

    if (!this.accountname){
      this.nameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.accountname)) {
        this.nameError = true;
        isValid = false;
      }
    }

    if (this.accountNameLength) 
      isValid = false;

    if (!this.selectedRelation) {
      this.companyError = true;
      isValid = false;
    }

    if (!this.accountTypeId && !this.isAddAccountType) {
      this.typeError = true;
      isValid = false;
    }

    if (this.isAddAccountType && (!this.newType || this.checkFieldValid(this.newType))) {
      this.typeError = true;
      isValid = false;
    }

    return isValid
  }

   onAccountChange() {
     if (this.accountTypeId == 0 || ( this.newType == undefined || this.checkFieldValid(this.newType)))
       this.typeError = true;
    else
      this.typeError = false;
  }

  onSiteChange(site) {
    if (site?.id && site?.name) {
      this.siteId = site.id;
      this.SiteName = site.name;
    } else {
      this.siteId = 0;
      this.SiteName = '';
    }
  }

  onDevicesChange(device) {
    if (device?.id && device?.name) {
      this.deviceID = device.id;
      this.DeviceName = device.name;
    } else {
      this.deviceID = null;
      this.DeviceName = null;
    }
  }
}

