import { Component, ViewChild, OnInit, ElementRef, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DevicesService } from '../devices.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { timer, Subscription } from 'rxjs';
import { AddEditDeviceModal } from '../add-edit-device/add-edit-device.component';
import { CompanyDashboardService } from '../../company-dashboard/company-dashboard.service';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs/operators';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalAddBaseComponent } from '../../base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { Store } from '@ngrx/store';
import { setActiveDeviceType } from '../../../core/store/actions/devices.actions';
import { TranslateService } from '@ngx-translate/core';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

@Component({
  selector: 'add-device',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-device.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddDevice extends PortalAddBaseComponent implements OnInit, AfterViewChecked, OnDestroy {
  @ViewChild('deviceName', { static: true }) deviceName: ElementRef;
  @ViewChild('addEditDeviceModal', { static: true }) addEditDeviceModal: AddEditDeviceModal;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  deviceTypes: any[] = [];
  siteList: any[] = [];
  serviceList: any[] = [];
  deviceTypeId: number = 0;
  siteId: number = 0;
  SiteName: string = '';
  serviceId: number = 0;
  name: string = '';
  isRelationshipSearch: boolean = false;
  description: string = '';
  actionsByElement = new Map<HTMLElement, Subscription>();
  nameError: boolean = false;
  companyError: boolean;
  siteError: boolean;
  typeError: boolean;

  // Confirmation (when a same deviceName exists at the related company)
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';

  // Using this to prevent multiple form submissions
  hideDescription: boolean = false;
  keyPressed = true;
  isAddDeviceType: boolean = false;
  newType: string = '';
  addMore: boolean = false;

  subscriptions = new Subscription();

  constructor(
    private storageManager: LocalStoreManager,
    private sharedService: SharedService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private _sidebarService: SidebarService,
    private CompanyDashboardService: CompanyDashboardService,
    private devicesService: DevicesService,
    private _toastr: ToastrService,
    private cdref: ChangeDetectorRef,
    public loader: LoaderService,
    private store: Store,
    private translate: TranslateService,
  ) {
    super();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };

    this.loader.show();
    this.getTypes();
    this.getServiceList();
    this.setCompany();
    this.activatedRoute.params
      .subscribe(params => {
        if (params.id) {
          if (localStorage.getItem(KEYS.DEVICE_TYPE_ID)) {
         this.deviceTypeId = Number(localStorage.getItem(KEYS.DEVICE_TYPE_ID));
         }
        }
      });
  }

  ngOnInit() {
    super.ngOnInit();
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    this.sharedService.setFocusOnMobile(this.deviceName);

    const sub = this.store.select((s: any) => s.devices.activeDevice).subscribe(activeDevice => {
      // Update the query parameters of this route if an active device has been detected
      if (activeDevice) {
        this.router.navigate([], {
          relativeTo: this.activatedRoute,
          queryParams: { DeviceTypeID: activeDevice },
          queryParamsHandling: 'merge',
        });

        // Update the deviceTypeId properly
        this.deviceTypeId = parseInt(activeDevice);
      }
    });
    this.subscriptions.add(sub);

    // Update DeviceTypeID in case we don't have it selected yet
    this.activatedRoute.queryParams.subscribe(queryParams => {
      if (queryParams && queryParams.DeviceTypeID) {
        this.store.dispatch(setActiveDeviceType({ activeDevice: queryParams.DeviceTypeID }));
      }
    });
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'Device' ? true : false;
    if (init) {
      this.getTypes();
      this.setCompany();
      localStorage.removeItem('init')
    }

    this.cdref.detectChanges();
  }

  ngOnDestroy(): void {
    if (this.siteEntitySearch) {
      this.siteEntitySearch.resetSearch();
    }
  }

  getTypes() {
    this.deviceTypes = [];
    this.sharedService.getTypes('Device')
      .subscribe(response => {
        if (response) {
          this.deviceTypes = response.map(x => ({ label: x.DeviceType, value: +x.DeviceTypeID }));
          this.deviceTypes.unshift({ label: "Select Device Type", value: 0 })
        }
        // Note: this code obtains the state from localStorage. In different tabs scenario, it would cause the one overrides another if the
        // user tries to add a new device.
        // this.deviceTypeId = localStorage.getItem('objectId') ? +localStorage.getItem('objectId') : 0;
        // if (localStorage.getItem(KEYS.DEVICE_TYPE_ID)) {
        //   this.deviceTypeId = Number(localStorage.getItem(KEYS.DEVICE_TYPE_ID));
        // }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  getSites() {
    var cliendID = this.selectedRelation.clientId;
    this.sharedService.getLists('SiteList', cliendID)
      .subscribe(response => {
        if (response) {
            this.siteList = [];
            response.filter(x => {
              this.siteList.push({ label: x.Name, value: +x.SiteID });
            });
              this.siteId = this.siteList[0].value;
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  getServiceList() {
    this.serviceList = [];
    this.sharedService.getLists('ServiceList')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.serviceList.push({ label: x.servicename, value: +x.servicenameid, description: x.servicenamedescription });
          });
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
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

  search(val) {
    //setting value to undefined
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
            this._toastr.error("No Company Found.");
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
    this.selectedRelation = result;
    this.relationshipAdd.relationshiptype = result.name;
    this.relationshipAdd.icon = result.icon;
    this.onSiteChange(null);
    this.searchResult = [];
    this.isSearch = false;
    this.searchValue = '';
    this.companyError = false;
  }
 
 
  clearCompany() {
    this.selectedRelation = null;
    this.relationshipAdd.relationshiptype = '';
    this.relationshipAdd.icon = '';
    this.siteId = 0;
    this.siteList = [];
    this.companyError = true;
    this.onSiteChange(null);
  }

  onSubmit(addMore) {
    this.addMore = addMore;
    if (!this.name || !this.selectedRelation || !this.siteId || ((!this.isAddDeviceType && !this.deviceTypeId) || (this.isAddDeviceType && !this.newType))) {
      this.nameError = !this.name ? true : false;
      this.companyError = !this.selectedRelation ? true : false;
      this.typeError = (!this.deviceTypeId || (this.isAddDeviceType && !this.newType)) ? true : false;
      this.siteError = !this.siteId ? true : false;
    } else if (this.submitting === false) {
      if (this.fieldValidation()) {
        this.submitting = true;
        this.nameError = false;
        this.companyError = false;
        this.typeError = false;
        this.siteError = false;
        this.checkExistingDeviceNames();
      }
    }
  }

  checkExistingDeviceNames() {
    let deviceNameExists: boolean = false;
    const deviceName = this.name;
    // Check if device name exists at the related clientId
    this.loader.show();
    this.sharedService.getDevicesList(0, null, this.selectedRelation.clientId, null, false).pipe(
      finalize(() => this.loader.hide()))
      .subscribe(res => {        
        if(res.dataGrid.find(function (x) { return x.hostname === deviceName }) == undefined)
        {
          this.addDevice();
        }else{
          this.confirmAddWithExistingName();
        }        
      }, error => {
        this._toastr.error('Error while checking duplicate device, try again later.');
        throw error;
      });
  }

  /**
   * Opens up the confirmation modal.
   */
  confirmAddWithExistingName() {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to add ' + this.name + '?';
    this.confirmationMessage = `There is already an existing device with the name of ${this.name} at ${this.selectedRelation.clientName}.`;
    this.confirmationMessageHeader = 'Add device';
    this.confirmationId = `0`;
    this.confirmationType = 'Device';
  }

  /**
   * Closes the confirmation modal.
   */
  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  //  this.submitting = false;
  }

  confirmationEvent(val?) {
    switch (this.confirmationType) {
      case 'Device':
        this.addDevice();
        break;
    }
  }

  addDevice() {
    if (this.fieldValidation()) {
      this.loader.show();
      const body: any = new URLSearchParams();
      
      body.set('Hostname', this.name)
      body.set('siteID', this.siteId.toString())
      body.set('ClientID', this.selectedRelation.clientId)
     
      if (this.isAddDeviceType) {
        body.set('NewType', this.newType ? this.newType : '');
        body.set('NewTypePlural', this.newType ? this.newType : '');
      } else {
        body.set('DeviceTypeID', this.deviceTypeId.toString())
      }

      body.set('Method', 'Add')
      body.set('Description', this.description);

      this.serviceList.forEach((x) => {
        if (x.selected)
          body.set(`Service${x.value}`, 'on')
      });

      this.sharedService.addDevice(this.selectedRelation.clientId, body).pipe(
        finalize(() => this.loader.hide())
      ).subscribe((response: any) => {
        this.loader.hide();
        if (response) {
          if (response.hasOwnProperty('id')) {
            if (this.deviceTypes) {
              var isdeviceid = this.deviceTypes.find((type) => type.value == this.deviceTypeId);
              if (isdeviceid) {
                var newObjectAdd = { Type: 'Device', label: isdeviceid.label, TypeID: isdeviceid.value, newMenuType: 'Devices' }
                localStorage.setItem(KEYS.NEW_OBJECT_ADDED, JSON.stringify(newObjectAdd));
              }
            }
            this._sidebarService.manualUpdate.next(true);
            localStorage.setItem(KEYS.DEVICE_TYPE_ID, this.deviceTypeId.toString());
            this.closeConfirmation();
           // this.submitting = false;
            if (this.addMore) {
              this.submitting = false;
              this.nameError = false;
              this.siteError = false;
              this.typeError = false;
              this.companyError = false;
              this.name = '';
              this.description = '';
              this.name = '';
              this._toastr.clear();
              this._toastr.success('Device saved successfully', '', {
                positionClass: 'toast-top-left',
                timeOut: 2000
              });
            } else {
              this.editModal(response.id, this.selectedRelation.clientId);
            }
          }
          else if (response['Status'] == 'Failed') {
            this._toastr.error(this.translate.instant(response['Error']), '',
              {
                disableTimeOut: true,
                enableHtml: true,
              });
            this.submitting = false;
            this.loader.hide();
            return;
          }
          else if (response.hasOwnProperty('Save') && response.Save == false) {
            this._toastr.error(response.Error);
          }
          else {
            this.submitting = false;
            this._toastr.error('Error while adding Device');
          }
        } else {
          this.submitting = false;       
          this._toastr.error('Error while adding Device');
        }
      }, error => {
        this.loader.hide();
        this.submitting = false;
        this._toastr.error('Error while adding Device');
        throw error;
      });
    }
    this.submitting = false;
  }

  editModal(DeviceID, ClientID) {
    const record = {
      deviceID: DeviceID,
      clientID: ClientID,
      page:'add'
    };
    this.addEditDeviceModal.show(record);
  }

  setCompany() {
    var clientID = GlobalConstants.clientId;
    if (clientID != "" && clientID != "0" && clientID != null) {
      this.CompanyDashboardService.getCompany(clientID, 'view')
        .subscribe(response => {
          if (response) {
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
            this._toastr.clear();
            this._toastr.success('To enable the help click your name on the top right corner and select "Unhide Help"', '', {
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

  onDeviceTypeChange() {
    if (this.deviceTypeId == 0 || (this.checkFieldValid(this.newType) || this.newType == undefined))
      this.typeError = true;
    else
      this.typeError = false;
  }

  onDeviceSiteChange() {
    if (this.siteId == 0)
      this.siteError = true;
    else
      this.siteError = false;
  }

  fieldValidation() {
    var isValid = true;

    if (!this.name) {
      this.nameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.name)) {
        this.nameError = true;
        isValid = false;
      }
    }

    if (this.deviceNameLength) 
      isValid = false;

    if (!this.selectedRelation) {
      this.companyError = true;
      isValid = false;
    }

    if (!this.siteId) {
      this.siteError = true;
      isValid = false;
    }

    if (!this.deviceTypeId && !this.isAddDeviceType) {
      this.typeError = true;
      isValid = false;
    }

    if (this.isAddDeviceType && (!this.newType || this.checkFieldValid(this.newType))) {
      this.typeError = true;
      isValid = false;
    }

    return isValid
  }

  onSiteChange(site) {
    if (site?.id && site?.name) {
      this.siteId = site.id;
      this.SiteName = site.name;
      this.siteError = false;
    } else {
      this.siteId = null;
      this.SiteName = null;
      this.siteError = true;
    }
  }

}
