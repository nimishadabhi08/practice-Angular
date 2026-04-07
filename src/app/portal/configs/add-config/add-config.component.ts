import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfigsService } from '../configs.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription, timer } from 'rxjs';
import { HttpParams, HttpClient } from '@angular/common/http';
import { AddEditConfigModal } from '../add-edit-config/add-edit-config.component';
import { CompanyDashboardService } from '../../company-dashboard/company-dashboard.service';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalAddBaseComponent } from '../../base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

@Component({
  selector: 'add-config',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-config.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddConfig extends PortalAddBaseComponent implements OnInit, AfterViewChecked, OnDestroy {
  @ViewChild('configurationName', { static: true }) configurationName: ElementRef;
  @ViewChild('addEditConfigModal', { static: true }) addEditConfigModal: AddEditConfigModal;
  @ViewChild('devicesEntitySearch') devicesEntitySearch: EntitySearchBarComponent;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  configTypes: any[] = [];
  configTypeId: number = 0;
  configName: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  deviceList: any[] = [];
  deviceID: number = 0;
  DeviceName: string = '';
  nameError: boolean = false;
  companyError: boolean = false;
  typeError: boolean;
  hideDescription: boolean = false;
  keyPressed = true;
  isAddConfigType: boolean = false;
  newType: string = '';
  ciDescription: string = '';
  descriptionLength: boolean = false;

  constructor(private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private http: HttpClient,
    private CompanyDashboardService: CompanyDashboardService,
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
    this.sharedService.setFocusOnMobile(this.configurationName);
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'Configuration' ? true : false;
    if (init) {
      this.getTypes();
      this.setCompany();
      localStorage.removeItem('init')
    }

    this.cdref.detectChanges();
  }

  ngOnDestroy(): void {
    if (this.devicesEntitySearch) {
      this.devicesEntitySearch.resetSearch();
    }
  }

  getTypes() {
    this.configTypes = [];
    this.sharedService.getTypes('Configuration')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.configTypes.push({ label: x.ConfigObjectType, value: +x.ConfigObjectTypeID });
          });
          this.configTypes.unshift({ label: "Select Config Type", value: 0 })
        }
        this.configTypeId = localStorage.getItem('objectId') ? +localStorage.getItem('objectId') : 0;
        if (localStorage.getItem(KEYS.CONFIG_TYPE_ID)) {
          this.configTypeId = Number(localStorage.getItem(KEYS.CONFIG_TYPE_ID));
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

  search(val) {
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
    this.selectedRelation = result;
    this.relationshipAdd.relationshiptype = result.name;
    this.relationshipAdd.icon = result.icon;
    this.onDevicesChange(null);
    this.companyError = false;
    this.searchResult = [];
    this.isSearch = false;
    this.searchValue = '';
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

  onSubmit(addMore) {
    this.submitting = true;
    if (this.fieldValidation()) {
      this.nameError = false;
      this.companyError = false;
      this.typeError = false;
      this.loader.show();
      const body: any = new URLSearchParams();

      body.set('CIname', this.configName);
      body.set('ClientID', this.selectedRelation.clientId);
      if (this.isAddConfigType) {
        body.set('NewType', this.newType ? this.newType : '');
      } else {
        body.set('ConfigObjectTypeID', this.configTypeId ? this.configTypeId : '');
      }
      body.set('DeviceID', this.deviceID ? this.deviceID : '');
      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'ConfigObject');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invConfigObjects');
      body.set('ID', '');
      body.set('TypeID', 'ConfigObjectID');
      body.set('SubmitBy', this.current_user.UserID);
      body.set('CIDescription', this.ciDescription == null ? '' : this.ciDescription);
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
              if (this.configTypes) {
                var isConfid = this.configTypes.find((type) => type.value == this.configTypeId);
                if (isConfid) {
                  var newObjectAdd = { Type: 'ConfigObject', label: isConfid.label, TypeID: isConfid.value, newMenuType: 'Configurations' }
                  localStorage.setItem(KEYS.NEW_OBJECT_ADDED, JSON.stringify(newObjectAdd));
                }
              }
              this._sidebarService.manualUpdate.next(true);
              localStorage.setItem(KEYS.CONFIG_TYPE_ID, this.configTypeId.toString());
              if (addMore) {
                this.submitting = false;
                this.configName = '';
                this.toastr.clear();
                this.toastr.success(this.translate.instant('langConfigSavedSuccess'), '', {
                  positionClass: 'toast-top-left',
                  timeOut: 2000
                }); 
              }
              else{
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

  editModal(configID, clientID) {
    const record = {
      configID: configID,
      clientID: clientID,
      page:'add'
    };
    this.addEditConfigModal.show(record);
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

  clearCompany() {
    this.companyError = true;
    this.selectedRelation = null;
    this.relationshipAdd.relationshiptype = '';
    this.relationshipAdd.icon = '';
    this.onDevicesChange(null);
  }

  descriptionChange() {
    if (this.ciDescription.length == 250) {
      this.descriptionLength = true;
    } else {
      this.descriptionLength = false;
    }
  }

  addEditCloseEvent() {
    this.submitting = false;
  }

  fieldValidation() {
    var isValid = true;

    if (!this.configName) {
      this.nameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.configName)) {
        this.nameError = true;
        isValid = false;
      }
    }

    if (this.configNameLength) 
      isValid = false;

    if (!this.selectedRelation) {
      this.companyError = true;
      isValid = false;
    }

    if (!this.configTypeId && !this.isAddConfigType) {
      this.typeError = true;
      isValid = false;
    }

    if (this.isAddConfigType && (!this.newType || this.checkFieldValid(this.newType))) {
      this.typeError = true;
      isValid = false;
    }

    return isValid
  }

  onConfigTypeChange() {
    this.typeError = false;
    if (this.configTypeId == 0 || (this.checkFieldValid(this.newType) || this.newType == undefined))
      this.typeError = true;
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
