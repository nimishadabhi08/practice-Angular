import { Component, ViewChild, OnInit, ElementRef, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { timer, Subscription } from 'rxjs';
import { AddEditKbListModal } from '../add-edit-kbList/add-edit-kbList.component';
import { CompanyDashboardService } from '../../company-dashboard/company-dashboard.service';
import { concatMap, finalize } from 'rxjs/operators';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalAddBaseComponent } from '../../base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';

@Component({
  selector: 'add-kb',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-kb.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddKb extends PortalAddBaseComponent implements OnInit, AfterViewChecked {
  @ViewChild('kbName', { static: true }) kbName: ElementRef;
  @ViewChild('addEditKbListModal', { static: true }) addEditKbListModal: AddEditKbListModal;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  kbTypes: any[] = [];
  kbTypeId: number = 0;
  name: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  kbSubTypes: any[] = [];
  kbSubTypeId: number = 0;
  nameError: boolean = false;
  kbTypeError: boolean = false;
  kbSubTypeError: boolean = false;
  public isAddSubCategoryType: boolean = false;
  public isAddCategoryType: boolean = false;
  public newSubCategoryType: string;
  public newCategoryType: string;
  hideDescription: boolean = false;
  keyPressed = true;
  Description: string = '';
  descLength: boolean = false;

  constructor(
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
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
    this.sharedService.setFocusOnMobile(this.kbName);


  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'KB' ? true : false;
    if (init) {
      this.getTypes();
      this.setCompany();
      localStorage.removeItem('init')
    }

    this.cdref.detectChanges();
  }

  getTypes() {
    this.kbTypes = [];
    this.sharedService.getTypes('KB')
      .subscribe(response => {
        if (response) {
          this.kbTypes = [{ label: this.translate.instant('langSelectKB'), value: 0 }]
          response.filter(x => {
            this.kbTypes.push({ label: x.KBCategoryName, value: +x.KBCategoryID });
          });
          const categoryTypeIdStr = localStorage.getItem(KEYS.KB_CATEGORY_TYPE_ID);
          if (categoryTypeIdStr) {
            const categoryTypeId = parseInt(categoryTypeIdStr);
            if (isNaN(categoryTypeId) || categoryTypeId === 0) {
              this.kbTypeId = 0;
            }
            else {
              this.kbTypeId = categoryTypeId;
              this.getCategory();
            }
          }
          else {
            this.kbTypeId = 0;
          }
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  getCategory() {
    setTimeout(() => {
      this.getSubCategory();
    }, 0);
  }

  getSubCategory() {
    this.loader.show();
    this.kbSubTypes = [];
    const query = `&KBCategoryId=${this.kbTypeId}`;
    this.sharedService.getTypes('KB', query)
      .subscribe(response => {
        if (response) {
          this.kbSubTypes = [{ label: this.translate.instant('langPleaseSelectSubCategory'), value: 0 }]

          const subcategoryTypeIdStr = localStorage.getItem(KEYS.KB_SUB_CATEGORY_TYPE_ID);

          var canSet = false;

          response.filter(x => {
            if (subcategoryTypeIdStr) {
              if (x.KBSubCategoryID == subcategoryTypeIdStr) {
                canSet = true;
              }
            }
            this.kbSubTypes.push({ label: x.KBSubCategoryName, value: +x.KBSubCategoryID });
          });


          if (subcategoryTypeIdStr) {
            const subcategoryTypeId = parseInt(subcategoryTypeIdStr);
            if (isNaN(subcategoryTypeId) || subcategoryTypeId === 0 || canSet == false) {
              this.kbSubTypeId = 0;
            }
            else {
              this.kbSubTypeId = subcategoryTypeId;
            }
          }
          else {
            this.kbSubTypeId = 0;
          }
        }
        this.loader.hide();
      }, error => {
        console.log('Erorr: ', error);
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

    this.searchResult = [];
    this.isSearch = false;
    this.searchValue = '';
  }

  clearCompany() {
    this.selectedRelation = null;
    this.relationshipAdd.relationshiptype = '';
    this.relationshipAdd.icon = '';
  }

  onSubmit(addMore) {
    this.submitting = true;
    if (this.fieldValidation()) {
      this.nameError = false;
      this.kbTypeError = false;
      this.kbSubTypeError = false;
      this.loader.show();

      const body = new URLSearchParams();
      body.set('KBname', this.name);
      body.set('ClientID', this.selectedRelation ? this.selectedRelation.clientId : '');

      if (this.kbTypeId && !this.isAddCategoryType) {
        body.set('KBCategoryID', this.kbTypeId ? `${this.kbTypeId}` : '');
      } else if (this.isAddCategoryType) {
        body.set('newCategory', this.newCategoryType);
      }

      if (this.kbSubTypeId && !this.isAddSubCategoryType) {
        body.set('KBSubcategoryID', this.kbSubTypeId ? `${this.kbSubTypeId}` : '');
      } else if (this.isAddSubCategoryType) {
        body.set('newsubCategory', this.newSubCategoryType);
      }

      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'KB');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invKBs');
      body.set('ID', '');
      body.set('TypeID', 'KBID');
      body.set('SubmitBy', this.current_user.Name);
      body.set('Description', this.Description);

      this.sharedService.addForm(this.selectedRelation ? this.selectedRelation.clientId : '', body)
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
              if (this.kbTypes) {
                var iskbid = this.kbTypes.find((type) => type.value == this.kbTypeId);
                if (iskbid) {
                  var newObjectAdd = { Type: 'KB', label: iskbid.label, TypeID: iskbid.value, newMenuType: 'KBs' }
                  localStorage.setItem(KEYS.NEW_OBJECT_ADDED, JSON.stringify(newObjectAdd));
                }
              }
              this._sidebarService.manualUpdate.next(true);
              localStorage.setItem(KEYS.KB_CATEGORY_TYPE_ID, this.kbTypeId.toString());
              if (this.kbSubTypeId && !this.isAddSubCategoryType) {
                localStorage.setItem(KEYS.KB_SUB_CATEGORY_TYPE_ID, this.kbSubTypeId.toString());
              }
              if (addMore) {
                this.submitting = false;
                this.nameError = false;
                this.name = '';
                this.kbTypeError = false;
                this.kbSubTypeError = false;
                this.toastr.clear();
                this.toastr.success(this.translate.instant('langKbsSavedSuccess'), '', {
                  positionClass: 'toast-top-left',
                  timeOut: 2000
                });
              } else {
                this.editModal(response['id'], this.selectedRelation ? this.selectedRelation.clientId : '');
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

  editModal(KBID, ClientID) {
    const record = {
      kbID: KBID,
      clientID: ClientID,
      page: 'add',
    };
    this.addEditKbListModal.show(record);
  }

  setCompany() {
    const clientID = GlobalConstants.clientId;

    if (clientID != "" && clientID != "0" && clientID != null) {
      this.CompanyDashboardService.getCompany(clientID, 'view').pipe(
        concatMap(response => this.sharedService.companySearch(response.clientname)),
        finalize(() => this.loader.hide())
      ).subscribe(response => {
        response.forEach((item) => {
          if (item.id == clientID) {
            this.selectcompany(item, 3);
          }
        });
      }, error => {
        this.toastr.error(this.translate.instant('langSettingCompanyError'));
        this.loader.hide();
        throw error;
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

  public displayCategoryToUsers(): boolean {
    if (this.current_user.AccessLevel === 100) {
      return true;
    }

    if (this.current_user.AccessLevel !== 100) {
      if (!this.current_user.GeneralDisabledFeatures)
        return true;
      else if (this.current_user.GeneralDisabledFeatures && !this.current_user.GeneralDisabledFeatures.includes('HideKBCategories'))
        return true;
    }

    return false;
  }

  changeDesc() {
    if (this.Description.length == 3000) {
      this.descLength = true;
    } else {
      this.descLength = false;
    }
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
        this.nameError = true;
        isValid = false;
      }
    }

    if (this.kbNameLength) {
      this.toastr.error(this.translate.instant('langKBNameLessThan500Char'), null);
      isValid = false;
    }

    if (!this.kbTypeId && !this.isAddCategoryType) {
      this.kbTypeError = true;
      isValid = false;
    }

    if (this.isAddCategoryType && (!this.newCategoryType || this.checkFieldValid(this.newCategoryType))) {
      this.kbTypeError = true;
      isValid = false;
    }

    if (!this.kbSubTypeId && !this.isAddSubCategoryType) {
      this.kbSubTypeError = true;
      isValid = false;
    }

    if (this.isAddSubCategoryType && (!this.newSubCategoryType || this.checkFieldValid(this.newSubCategoryType))) {
      this.kbSubTypeError = true;
      isValid = false;
    }

    return isValid
  }

  onkbType() {
    if (this.kbTypeId == 0 || (this.checkFieldValid(this.newCategoryType) || this.newCategoryType == undefined))
      this.kbTypeError = true;
    else
      this.kbTypeError = false;
  }

  onkbsubType() {
    if (this.kbSubTypeId == 0 || (this.checkFieldValid(this.newSubCategoryType) || this.newSubCategoryType == undefined))
      this.kbSubTypeError = true;
    else
      this.kbSubTypeError = false;
  }
}
