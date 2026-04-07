import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { IpNetworksService } from '../ip-networks.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { timer, Subscription } from 'rxjs';
import { HttpParams, HttpClient } from '@angular/common/http';
import { AddEditIpNetworkModal } from '../edit-ip-netwrok/add-edit-ip-network.template';
import { CompanyDashboardService } from '../../../portal/company-dashboard/company-dashboard.service';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { TranslateService } from '@ngx-translate/core';
import { PortalAddBaseComponent } from '../../../portal/base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { Helpers } from '../../../core/helpers/customHelpers';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

@Component({
  selector: 'add-ip-network',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './add-ip-network.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddIpNetwork extends PortalAddBaseComponent implements OnInit, AfterViewChecked, OnDestroy {
  @ViewChild('networkNameRef', { static: true }) networkName: ElementRef;
  @ViewChild('addEditIpModal', { static: true }) addEditIpModal: AddEditIpNetworkModal;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  ipNetworkTypes: any[] = [];
  ipNetworkTypeId: number;
  ipVersionOptions: any[] = [];
  name: string = '';
  address: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  siteList: any[] = [];
  siteId: number = 0;
  SiteName: string = '';
  nameError: boolean = false;
  companyError: boolean = false;
  addressError: boolean = false;
  maskError: boolean = false;
  hideDescription: boolean = false;
  keyPressed = true;
  ipVersion: string = '';
  ipv6SubnetMask: string = '';
  Description: string = '';

  constructor(
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private http: HttpClient,
    private CompanyDashboardService: CompanyDashboardService,
    private router: Router,
    private sidebarService: SidebarService,
    private ipNetworkServices: IpNetworksService,
    private cdref: ChangeDetectorRef,
    public loader: LoaderService,
    private translate: TranslateService,
  ) {
    super();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };

    this.selectedRelation = {
      clientId: 0
    }


  }

  ngOnInit() {
    super.ngOnInit();
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    this.sharedService.setFocusOnMobile(this.networkName);
    this.getSubnetDropdowns();
    this.setCompany();
  }

  ngOnDestroy(): void {
    if (this.siteEntitySearch) {
      this.siteEntitySearch.resetSearch();
    }
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'IP Network' ? true : false;
    if (init) {
      this.getSubnetDropdowns();
      this.setCompany();
      localStorage.removeItem('init')
    }

    this.cdref.detectChanges();
  }

  getSubnetDropdowns() {
    this.ipNetworkTypes = [];
    this.ipNetworkServices.getSubnetDropdowns()
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            if (x.SubnetMask) {
              x.SubnetMask.filter(y => {
                this.ipNetworkTypes.push({ label: y.SubnetMask, value: +y.SubnetSize });
              });
            }
          });
          if (localStorage.getItem(KEYS.IP_NETWORK_TYPE_ID)) {
            this.ipNetworkTypeId = Number(localStorage.getItem(KEYS.IP_NETWORK_TYPE_ID));
          }

          this.ipVersionOptions = [
            { label: this.translate.instant('langIPv4'), value: 'IPv4', selected: true },
            { label: this.translate.instant('langIPv6'), value: 'IPv6' },
          ];

          // Fix to enable IP version selection
          this.ipVersion = 'IPv4';
          this.ipv6SubnetMask = '';
        }
      }, error => {
        console.log('error: ', error);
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

  search(val) {
    // setting value to undefined
    if (!this.keyPressed) {
      if (val.indexOf("Company-") >= 0)
        val = val.replace("Company-", "");
    }

    this.isSearchCompany = true;
    this.selectedRelation = undefined;
    this.sharedService.companySearch(val).subscribe(response => {
      if (response) {
        this.isSearchCompany = false;
        if (!this.keyPressed) {
          if (response.length == 0)
            this.toastr.error(this.translate.instant('langNoCompanyFound'));
          else
            this.selectcompany(response[0], "");
        }
        else
          this.searchResult = response;
      }
    }, error => {
      console.log('error', error);
    });
  }

  selectcompany(result, val) {
    if (result) {
      this.selectedRelation = result;
      this.relationshipAdd.relationshiptype = result.name;
      this.relationshipAdd.icon = result.icon;
    }
    this.onSiteChange(null);
    this.companyError = false;
    this.searchResult = [];
    this.isSearch = false;
    this.searchValue = '';
  }

  clearCompany() {
    this.selectedRelation = null;
    this.relationshipAdd.relationshiptype = '';
    this.relationshipAdd.icon = '';
    this.companyError = true;
    this.onSiteChange(null);
  }

  getSites() {
    this.siteList = [];
    this.loader.show();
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

  onSubmit(addMore) {
    this.submitting = true;
    //this.ipNetworkTypeId = 24;
    if (this.fieldValidation()) {
      this.nameError = false;
      this.companyError = false;
      this.addressError = false;
      this.maskError = false;
      this.loader.show();
      const body = new URLSearchParams();

      body.set('SubnetName', this.name);
      body.set('ClientID', this.selectedRelation.clientId);
      body.set('siteID', this.siteId ? `${this.siteId}` : '');
      body.set('Network', this.address);
      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'Subnet');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invSubnets');
      body.set('ID', '');
      body.set('TypeID', 'SubnetID');
      body.set('SubmitBy', Helpers.getUserID(this.current_user));
      body.set('IPVersion', this.ipVersion);

      if (this.ipVersion === 'IPv4') {
        body.set('SubnetSize', `${this.ipNetworkTypeId}`);
        body.set('SubnetMask', '');
      }
      else if (this.ipVersion === 'IPv6') {
        body.set('SubnetMask', this.ipv6SubnetMask);
        body.set('SubnetSize', '');
      }
      body.set('Description', this.Description ? this.Description : '');
      this.sharedService.addForm(this.selectedRelation.clientId, body)
        .subscribe(response => {
          if (response) {
            if (response['Login'] == 'Failed') {
              this.router.navigate(['/login']);
            }
            else if (response['Status'] == 'Failed') {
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
              localStorage.setItem(KEYS.IP_NETWORK_TYPE_ID, this.ipNetworkTypeId.toString());
              this.sidebarService.manualUpdate.next(true);
              if (addMore) {
                this.submitting = false;
                this.nameError = false;
                this.companyError = false;
                this.addressError = false;
                this.maskError = false;
                this.name = '';
                this.toastr.clear();
                this.toastr.success(this.translate.instant('langIPNetworkSavedSuccess'), '', {
                  positionClass: 'toast-top-left',
                  timeOut: 2000
                });
              } else {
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
   //else {
    //  this.submitting = false;
    //  //if ((this.ipNetworkTypeId == -1 || this.ipNetworkTypeId == undefined) && this.ipVersion == 'IPv4')
    //  //  this.maskError = true;
    //  //else
    //  //  this.maskError = false;
    //}
  }

  editModal(SubnetID, ClientID) {
    const record = {
      subnetID: SubnetID,
      clientID: ClientID,
      page: "add"
    };
    this.addEditIpModal.show(record);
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
                if (response && response.length > 0) {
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
  addEditCloseEvent() {
    this.submitting = false;
  }

  fieldValidation() {
    var isValid = true;

    if (!this.name) {
      this.nameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.name)) {
        this.addressError = true;
        isValid = false;
      }
    }

    if (!this.address) {
      this.addressError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.address)) {
        this.nameError = true;
        isValid = false;
      }
    }


    if (!this.selectedRelation.clientId) {
      this.companyError = true;
      isValid = false;
    }

    if (this.ipVersion === 'IPv6'
      && (!this.ipv6SubnetMask || !/^\/\d*?$/gm.test(this.ipv6SubnetMask))) {
      isValid = false;
      this.toastr.error(this.translate.instant('langIncorrectIpv6SubnetMask'));
    }

    if ((this.ipNetworkTypeId == -1 || this.ipNetworkTypeId == undefined) && this.ipVersion == 'IPv4') {
      this.maskError = true;
      isValid = false;
    }


    return isValid
  }


  checkFieldValid(value) {
    return /^\s*$/.test(value);
  }

  onSiteChange(site) {
    if (site?.id && site?.name) {
      this.siteId = site.id;
      this.SiteName = site.name;
    } else {
      this.siteId = null;
      this.SiteName = null;
    }
  }
}
