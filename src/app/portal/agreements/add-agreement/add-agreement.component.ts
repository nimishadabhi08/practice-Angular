import { Component, ViewChild, OnInit, ElementRef, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AgreementsService } from '../agreements.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription, timer } from 'rxjs';
import { AddEditAgreementModal } from '../add-edit-agreement/add-edit-agreement.component';
import { HttpClient } from '@angular/common/http';
import { CompanyDashboardService } from '../../company-dashboard/company-dashboard.service';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalAddBaseComponent } from '../../base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

@Component({
  selector: 'add-agreement',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-agreement.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddAgreement extends PortalAddBaseComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('agreementName', { static: true }) agreementName: ElementRef;
  @ViewChild('addEditAgreementModal', { static: true }) addEditAgreementModal: AddEditAgreementModal;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  agreementTypes: any[] = [];
  agreementSubTypes: any[] = [];
  agreementTypeId: number = 0;
  agreementSubTypeId: number = 0;
  agreementname: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  nameError: boolean = false;
  companyError: boolean = false;
  typeError: boolean;
  hideDescription: boolean = false;
  keyPressed = true;
  isAddAgreementType: boolean = false;
  newType: string = '';

  isAddSubAgreementType: boolean = false;
  newSubType: string = '';
  siteList: any[] = [];
  siteId: number = 0;
  SiteName: string = '';
  Description: string = '';
  descLength: boolean = false;

  constructor(
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private CompanyDashboardService: CompanyDashboardService,
    private http: HttpClient,
    private router: Router,
    private sidebarService: SidebarService,
    protected agreementsService: AgreementsService,
    private cdref: ChangeDetectorRef,
    private _sidebarService: SidebarService,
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

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'Agreement' ? true : false;
    if (init) {
      this.getTypes();
      this.setCompany();
      localStorage.removeItem('init')
    }

    this.cdref.detectChanges();
  }

  ngOnInit() {
    super.ngOnInit();
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    this.sharedService.setFocusOnMobile(this.agreementName);
  }

  ngOnDestroy(): void {
    if (this.siteEntitySearch) {
      this.siteEntitySearch.resetSearch();
    }
  }

  getTypes() {
    this.agreementTypes = [];
    this.sharedService.getTypes('Agreement')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.agreementTypes.push({ label: x.AgreementType, value: +x.AgreementTypeID });
          });
          this.agreementTypes.unshift({ label: "Select Agreement Type", value: 0 })
        }
        this.agreementTypeId = localStorage.getItem('objectId') ? +localStorage.getItem('objectId') : 0;
        if (localStorage.getItem(KEYS.AGREEMENT_TYPE_ID)) {
          this.agreementTypeId = Number(localStorage.getItem(KEYS.AGREEMENT_TYPE_ID));
        }
        this.agreementType();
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
    this.companyError = false;
    this.searchResult = [];
    this.isSearch = false;
    this.searchValue = '';
    this.onSiteChange(null);
  }

  clearCompany() {
    this.selectedRelation = null;
    this.relationshipAdd.relationshiptype = '';
    this.relationshipAdd.icon = '';
    this.companyError = true;
  }

  agreementType() {
    this.loader.show();
    this.agreementSubTypes = [{ label: 'Select Agreement Sub Type', value: 0 }];
    setTimeout(() => {
      const query = `&AgreementTypeID=${this.agreementTypeId}`;
      this.sharedService.getTypes('Agreement', query)
        .subscribe(response => {
          if (response) {

            //var agreementSubTypeId = 0;
            //if (localStorage.getItem(KEYS.AGREEMENT_SUB_TYPE_ID)) {
            //  agreementSubTypeId = Number(localStorage.getItem(KEYS.AGREEMENT_SUB_TYPE_ID));
            //}

            response.filter(x => {
              this.agreementSubTypes.push({ label: x.AgreementSubTypeName, value: +x.AgreementSubTypeID });
              //if (x.AgreementSubTypeID == agreementSubTypeId)
              //  this.agreementSubTypeId = agreementSubTypeId;
            });
          }

          this.typeError = false;
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }, 0);
  }

  onSubmit(addMore) {
    this.submitting = true;
    if (this.fieldValidation()) {
      this.nameError = false;
      this.companyError = false;
      this.typeError = false;
      this.loader.show();
      const body: any = new URLSearchParams();

      body.set('name', this.agreementname);
      body.set('ClientID', this.selectedRelation.clientId);
      body.set('Description', this.Description ? this.Description : '');
      if (this.siteId && this.siteId != 0)
        body.set('siteID', this.siteId ? this.siteId : '');
      if (this.isAddAgreementType) {
        body.set('NewType', this.newType ? `${this.newType}` : '');
      } else {
        body.set('AgreementTypeID', this.agreementTypeId ? `${this.agreementTypeId}` : '');
      }

      if (this.isAddSubAgreementType) {
        body.set('newsubType', this.newSubType ? `${this.newSubType}` : '');
      } else {
        body.set('AgreementSubTypeID', this.agreementSubTypeId ? `${this.agreementSubTypeId}` : '');
      }

      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'Agreement');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invAgreements');
      body.set('ID', '');
      body.set('TypeID', 'AgreementID');
      body.set('SubmitBy', Helpers.getUserID(this.current_user));

      this.agreementsService.save(null, this.selectedRelation.clientId, body)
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
              if (response && response['Status'] == false) {
                this.toastr.error(response['Message'],
                  '', {
                  enableHtml: true
                });
              } else {
                if (this.agreementTypes) {
                  var isagreeid = this.agreementTypes.find((type) => type.value == this.agreementTypeId);
                  if (isagreeid) {
                    var newObjectAdd = { Type: 'Agreement', label: isagreeid.label, TypeID: isagreeid.value, newMenuType: 'Agreements' }
                    localStorage.setItem(KEYS.NEW_OBJECT_ADDED, JSON.stringify(newObjectAdd));
                  }
                }
                this._sidebarService.manualUpdate.next(true);

                localStorage.setItem(KEYS.AGREEMENT_TYPE_ID, this.agreementTypeId.toString());
                if (this.agreementSubTypeId) {
                  localStorage.setItem(KEYS.AGREEMENT_SUB_TYPE_ID, this.agreementSubTypeId.toString());
                }
                if (addMore) {
                  this.submitting = false;
                  this.agreementname = '';
                  this.toastr.clear();
                  this.toastr.success(this.translate.instant('langAgreementSavedSuccess'), '', {
                    positionClass: 'toast-top-left',
                    timeOut: 2000
                  });
                }
                else {
                  this.editModal(response['id'], this.selectedRelation.clientId);
                }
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

  editModal(AggrementID, ClientID) {
    const record = {
      AgreementID: AggrementID,
      clientid: ClientID,
      page: 'add'
    };
    this.addEditAgreementModal.show(record);
  }

  dateConversion(dateValue) {
    const date = new Date(dateValue);
    return (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();
  }

  setCompany() {
    const clientID = GlobalConstants.clientId;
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
    this.siteList = [];
    this.sharedService.getLists('SiteList', this.selectedRelation.clientId)
      .subscribe(response => {
        if (response) {
          this.siteList.push({ label: 'select', value: "0" });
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

  onAgreementTypeChange() {
    if (this.agreementTypeId == 0 || (this.newType == undefined || this.checkFieldValid(this.newType)))
      this.typeError = true;
    else
      this.typeError = false;
  }

  fieldValidation() {
    var isValid = true;

    if (!this.agreementname) {
      this.nameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.agreementname)) {
        this.nameError = true;
        isValid = false;
      }
    }

    if (this.agreementNameLength) 
      isValid = false;

    if (!this.selectedRelation) {
      this.companyError = true;
      isValid = false;
    }

    if (!this.agreementTypeId && !this.isAddAgreementType) {
      this.typeError = true;
      isValid = false;
    }

    if (this.isAddAgreementType && (!this.newType || this.checkFieldValid(this.newType))) {
      this.typeError = true;
      isValid = false;
    }

    return isValid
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

}
