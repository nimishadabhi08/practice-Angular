import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ContactsService } from '../contacts.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { timer, Subscription } from 'rxjs';
import { HttpParams, HttpClient } from '@angular/common/http';
import { AddEditContactModal } from '../add-edit-contact/add-edit-contact.component';
import { CompanyDashboardService } from '../../company-dashboard/company-dashboard.service';
import { UntypedFormBuilder, FormGroup, Validators,FormControl } from '@angular/forms';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalAddBaseComponent } from '../../base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';
import { EntitySearchBarComponent } from '../../../shared/entity-search-bar/entity-search-bar.component';

@Component({
  selector: 'add-contact',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-contact.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddContact extends PortalAddBaseComponent implements OnInit, AfterViewChecked, OnDestroy {
  @ViewChild('contactFirstName', { static: true }) contactFirstName: ElementRef;
  @ViewChild('addEditContactModal', { static: true }) addEditContactModal: AddEditContactModal;
  @ViewChild('siteEntitySearch') siteEntitySearch: EntitySearchBarComponent;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  contactTypes: any[] = [];
  contactTypeId: number = 0;
  firstName: string = '';
  middleName: string = '';
  lastName: string = '';
  email: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  siteList: any[] = [];
  siteID: number = 0;
  SiteName: string = '';
  nameError: boolean = false;
  companyError: boolean = false;
  typeError: boolean;
  hideDescription: boolean = false;
  keyPressed = true;
  isAddContactType: boolean = false;
  newType: string = '';
  emailAddressLength: boolean = false;
  emailError: boolean = false;
  descriptionLength: boolean = false;
  Description: string = '';
  firstnameLength: boolean = false;

  constructor(
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private http: HttpClient,
    private CompanyDashboardService: CompanyDashboardService,
    private router: Router,
    private _sidebarService: SidebarService,
    private cdref: ChangeDetectorRef,
    private formBuilder: UntypedFormBuilder,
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
    this.sharedService.setFocusOnMobile(this.contactFirstName);
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'Contact' ? true : false;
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
    this.contactTypes = [];
    this.sharedService.getTypes('Contact')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.contactTypes.push({ label: x.ContactType, value: +x.ContactTypeID });
          });
          this.contactTypes.unshift({ label: "Select Contact Type", value: 0 })
        }
        this.contactTypeId = localStorage.getItem('objectId') ? +localStorage.getItem('objectId') : 0;
        if (localStorage.getItem(KEYS.CONTACT_TYPE_ID)) {
          this.contactTypeId = Number(localStorage.getItem(KEYS.CONTACT_TYPE_ID));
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
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  changeFirstName(){
    if (this.firstName.length < 1) {
      this.nameError = true;
    } else {
      this.nameError = false;
    }
    if (this.firstName.length == 100) {
      this.firstnameLength = true;
    } else {
      this.firstnameLength = false;
    }
  }
  changeEmail() {
    this.emailError = false;
    this.emailAddressLength = false;
    if (this.email.length == 250) {
      this.emailAddressLength = true;
    } else {
      this.emailAddressLength = false;
    }

    if(this.email.length > 0){
      var res = this.validateEmail(this.email);
      this.emailError = !res;
    }
  }

  validateEmail(email) {
    if (email) {
      const regularExpression = /^([a-zA-Z0-9_\.\-])+\@(([a-zA-Z0-9\-])+\.)+([a-zA-Z0-9]{2,4})+$/;
      if (regularExpression.test(email)) {
        return true;
      }
      else { return false; }
    }
    else
      return true;
   }

  onSubmit(addMore) {
    this.submitting = true;
    if (this.fieldValidation()) {
      this.nameError = false;
      this.companyError = false;
      this.typeError = false;
      this.loader.show();
      const body: any = new URLSearchParams();

      body.set('FirstName', this.firstName);
      body.set('MiddleInitial', this.middleName);
      body.set('LastName', this.lastName);
      body.set('Email', this.email);
      body.set('ClientID', this.selectedRelation.clientId);
      body.set('siteID', this.siteID ? `${this.siteID}` : '');

      if (this.isAddContactType) {
        body.set('NewType', this.newType ? this.newType : '');
      } else {
        body.set('ContactTypeID', this.contactTypeId ? this.contactTypeId : '');
      }

      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'Contact');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invContacts');
      body.set('ID', '');
      body.set('TypeID', 'ContactID');
      body.set('Description', this.Description);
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
              if (this.contactTypes) {
                var iscontid = this.contactTypes.find((type) => type.value == this.contactTypeId);
                if (iscontid) {
                  var newObjectAdd = { Type: 'Contact', label: iscontid.label, TypeID: iscontid.value, newMenuType: 'Contacts' }
                  localStorage.setItem(KEYS.NEW_OBJECT_ADDED, JSON.stringify(newObjectAdd));
                }
              }
              this._sidebarService.manualUpdate.next(true);
              localStorage.setItem(KEYS.CONTACT_TYPE_ID, this.contactTypeId.toString());
              if (addMore) {
                this.submitting = false;
                this.firstName = this.middleName = this.lastName = this.email = '';
                this.nameError = false;
                this.emailError = false;
                this.companyError = false;                
                this.toastr.clear();
                this.toastr.success(this.translate.instant('langContactSaveSuccess'), '', {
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

  editModal(ContactID, ClientID) {
    const record = {
      ContactID: ContactID,
      clientid: ClientID,
      page:'add'
    };
    this.addEditContactModal.show(record);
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

  checkLength() {
    if (this.Description.length == 100) {
      this.descriptionLength = true;
    } else {
      this.descriptionLength = false;
    }
}
  addEditCloseEvent() {
    this.submitting = false;
  }

  onContactTypeChange() {
    if (this.contactTypeId == 0 || ( this.checkFieldValid(this.newType) || this.newType == undefined) )
      this.typeError = true;
    else
      this.typeError = false;
  }

  fieldValidation() {
    var isValid = true;

    if (!this.firstName) {
      this.nameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.firstName)) {
        this.nameError = true;
        isValid = false;
      }
    }

    if (this.firstnameLength) 
      isValid = false;

    if (!this.selectedRelation) {
      this.companyError = true;
      isValid = false;
    }

    if (!this.contactTypeId && !this.isAddContactType) {
      this.typeError = true;
      isValid = false;
    }

    if (this.isAddContactType && (!this.newType || this.checkFieldValid(this.newType))) {
      this.typeError = true;
      isValid = false;
    }

    if (!this.validateEmail(this.email)) {
      this.emailError = true;
      isValid = false;
    }

    return isValid
  }

  onSiteChange(site) {
    if (site?.id && site?.name) {
      this.siteID = site.id;
      this.SiteName = site.name;
    } else {
      this.siteID = 0;
      this.SiteName = '';
    }
  }

}
