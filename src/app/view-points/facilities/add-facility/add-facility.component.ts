import { Component, ViewChild, OnInit, ElementRef, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { ActivatedRoute,Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { timer, Subscription } from 'rxjs';
import { AddEditFacilitiesModal } from '../add-edit-facilites/add-edit-facilities.template';
import { CompanyDashboardService } from '../../../portal/company-dashboard/company-dashboard.service';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalAddBaseComponent } from '../../../portal/base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

@Component({
  selector: 'add-facility',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './add-facility.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddFacility extends PortalAddBaseComponent implements OnInit, AfterViewChecked, OnDestroy {
  @ViewChild('facilityName', { static: true }) facilityName: ElementRef;
  @ViewChild('addEditFacilityModal', { static: true }) addEditFacilityModal: AddEditFacilitiesModal;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  facilityTypes: any[] = [];
  facilityTypeId: number = 0;
  name: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  siteList: any[] = [];
  siteId: number = 0;
  SiteName: string = '';
  selectedSiteID: any;
  
  nameError: boolean = false;
  companyError: boolean = false;
  facilityError: boolean = false;
  siteError: boolean = false;
  hideDescription: boolean = false;
  keyPressed = true;
  isAddFacilityType: boolean = false;
  newType: string = '';    
  clientID: number=0;
  Description: string = '';
  descriptionLength: boolean = false;
  nameLength: boolean = false;

  constructor(
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private CompanyDashboardService: CompanyDashboardService,
    private router: Router,
    private _sidebarService: SidebarService,
    private route: ActivatedRoute,
    private cdref: ChangeDetectorRef,
    public loader: LoaderService,
    private translate: TranslateService
  ) {
    super();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.route.queryParams.subscribe(params => {      
      this.siteId = params['siteID'];      
      this.clientID =  params['clientID'];      
    });
    
    this.loader.show();
    this.getTypes();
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
    this.sharedService.setFocusOnMobile(this.facilityName);        
    this.setCompany();    
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'Facility' ? true : false;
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
    this.facilityTypes = [];
    this.sharedService.getTypes('Facility')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.facilityTypes.push({ label: x.FacilityType, value: +x.FacilityTypeID });
          });
          this.facilityTypes.unshift({ label: "Select Facility Type", value: 0 })
        }
        this.facilityTypeId = localStorage.getItem('objectId') ? +localStorage.getItem('objectId') : 0;
        if (localStorage.getItem(KEYS.FACILITY_TYPE_ID)) {
          this.facilityTypeId = Number(localStorage.getItem(KEYS.FACILITY_TYPE_ID));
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
    this.selectedRelation = result;
    this.relationshipAdd.relationshiptype = result.name;
    this.relationshipAdd.icon = result.icon;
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

  getSiteList() {
    this.siteList = [];
    this.loader.show();
    this.sharedService.getLists('SiteList', this.selectedRelation.clientId)
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.siteList.push({ label: x.Name, value: +x.SiteID });            
          });
          if(this.siteId){
            this.selectedSiteID = +this.siteId;
          }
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
      this.facilityError = false;
      this.siteError = false;
      this.loader.show();
      const body: any = new URLSearchParams();

      body.set('Name', this.name);
      body.set('ClientID', this.selectedRelation.clientId);
      body.set('siteID', this.siteId ? this.siteId : '');
      if (this.isAddFacilityType) {
        body.set('NewType', this.newType ? this.newType : '');
      } else {
        body.set('FacilityTypeID', this.facilityTypeId ? this.facilityTypeId : '');
      }
      body.set('Description', this.Description ? this.Description : '');

      this.sharedService.addViewForms('AddFacility', this.selectedRelation.clientId, body)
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
              this._sidebarService.manualUpdate.next(true);
              localStorage.setItem(KEYS.FACILITY_TYPE_ID, this.facilityTypeId.toString());
              if (addMore) {
                this.submitting = false;
                this.name = '';             
                this.nameError = false;
                this.siteError = false;
                this.companyError = false;
                this.facilityError = false;
                
                this.toastr.clear();
                this.toastr.success(this.translate.instant('langAccountSaveSuccessfully'), '', {
                  positionClass: 'toast-top-left',
                  timeOut: 2000
                });  
              }else{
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

  editModal(facilityId, ClientID) {
    const record = {
      facilityID: facilityId,
      clientID: ClientID,
      page: 'add'
    };
    this.addEditFacilityModal.show(record);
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

  changeDescription() {
    if (this.Description.length == 250) {
      this.descriptionLength = true;
    } else {
      this.descriptionLength = false;
    }
  }
  addEditCloseEvent() {
    this.submitting = false;
  }
  checkNameLength() {
    if (this.name.length == 100) {
      this.nameLength = true;
    } else {
      this.nameLength = false;
    }
  }

  onFacilityTypeChange() {
    if (this.facilityTypeId == 0 || (this.newType == '' || this.newType == undefined))
      this.facilityError = true;
    else
      this.facilityError = false;
  }

  onSiteTypeChange() {
    if (this.siteId == 0 || this.selectedSiteID == undefined)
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
   
    if (this.nameLength)
      isValid = false;

    if (!this.selectedRelation) {
      this.companyError = true;
      isValid = false;
    }

    if (!this.siteId) {
      this.siteError = true;
      isValid = false;
    }

    if (!this.facilityTypeId && !this.isAddFacilityType) {
      this.facilityError = true;
      isValid = false;
    }

    if (this.isAddFacilityType && (!this.newType || this.checkFieldValid(this.newType))) {
      this.facilityError = true;
      isValid = false;
    }

    return isValid
  }
}
