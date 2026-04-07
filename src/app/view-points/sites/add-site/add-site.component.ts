import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { SitesService } from '../sites.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { timer, Subscription } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import { AddEditSiteModal } from '../add-edit-site/add-edit-site.component';
import { CompanyDashboardService } from '../../../portal/company-dashboard/company-dashboard.service';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-site',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './add-site.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddSite implements OnInit, AfterViewChecked {
  @ViewChild('siteName', { static: true }) siteName: ElementRef;
  @ViewChild('addEditSiteModal', { static: true }) addEditSiteModal: AddEditSiteModal;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  name: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  nameError: boolean = false;
  companyError: boolean = false;
  hideDescription: boolean = false;
  keyPressed = true;
  descriptionLength: boolean = false;
  Description: string = '';
  submitting: boolean = false;
  nameLength: boolean = false;

  constructor(
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private CompanyDashboardService: CompanyDashboardService,
    private router: Router,
    private _sidebarService: SidebarService,
    private cdref: ChangeDetectorRef,
    public loader: LoaderService,
    private translate: TranslateService
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
  }

  ngOnInit() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    this.sharedService.setFocusOnMobile(this.siteName);
    this.setCompany();
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'Site' ? true : false;
    if (init) {
      this.setCompany();
      localStorage.removeItem('init')
    }

    this.cdref.detectChanges();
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
  }

  clearCompany() {
    this.selectedRelation = null;
    this.relationshipAdd.relationshiptype = '';
    this.relationshipAdd.icon = '';
    this.companyError = true;
  }

  onSubmit(addMore) {
    this.submitting = true;

    if (this.fieldValidation())
    {
      this.nameError = false;
      this.companyError = false;
      this.nameLength = false;
      this.loader.show();

      const body: any = new URLSearchParams();
      body.set('Name', this.name);
      body.set('ClientID', this.selectedRelation.clientId);
      body.set('Description', this.Description ? this.Description : '');
      this.sharedService.addViewForms('AddSite', this.selectedRelation.clientId, body)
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
              if (addMore) {
                this.submitting = false;
                this.nameError = false;
                this.companyError = false;
                this.name = '';
                this.toastr.clear();
                this.toastr.success(this.translate.instant('langSiteSaveSuccessfully'), '', {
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
  }

  editModal(SiteID, ClientID) {
    const record = {
      siteID: SiteID,
      clientID: ClientID,
      page: 'add'
    };
    this.addEditSiteModal.show(record);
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
    if (this.Description.length == 500) {
      this.descriptionLength = true;
    } else {
      this.descriptionLength = false;
    }
  }
  addEditCloseEvent() {
    this.submitting = false;
  }

  checkNameLength() {
    if (this.name.length > 0)
      this.nameError = false;
    if (this.name.length == 100) {
      this.nameLength = true;
    } else {
      this.nameLength = false;
    }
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

    return isValid
  }


  checkFieldValid(value) {
    return /^\s*$/.test(value);
  }
}
