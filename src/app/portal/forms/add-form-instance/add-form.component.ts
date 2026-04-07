import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation, AfterViewChecked } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsService } from '../forms.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { timer, Subscription } from 'rxjs';
import { AddEditFormModal } from '../add-edit-form-instance/add-edit-forms.component';
import { HttpParams, HttpClient } from '@angular/common/http';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { FormsModule } from '@angular/forms';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { PortalAddBaseComponent } from '../../base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';

@Component({
  selector: 'add-form',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-form.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddForm extends PortalAddBaseComponent implements OnInit, AfterViewChecked {
  @ViewChild('formDesc', { static: true }) formDesc: ElementRef;
  @ViewChild('addEditFormModal', { static: true }) addEditFormModal: AddEditFormModal;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  formTypes: any[];
  subTypes: any[];
  formTypeId: any;
  subId: any;
  description: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  nameError: boolean = false;
  companyError: boolean = false;
  private paramsSub: Subscription;
  company: string = '';
  isCompanySelected: boolean = false;
  typeError: boolean = false;
  formError: boolean = false;
  currentFormType: { label: string, value: number };
  currentSubFormType: { label: string, value: number };

  canSelect: boolean = true;
  keyPressed = true;
  isAddFormType: boolean = false;
  newType: string = '';
  isSubDropdownShow: boolean = true;
  constructor(
    private storageManager: LocalStoreManager,
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private http: HttpClient,
    private formsServices: FormsService,
    private router: Router,
    private _sidebarService: SidebarService,
    private currentCompanyService: CurrentCompanyService,
    public loader: LoaderService,
    private translate: TranslateService
  ) {
    super();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.selectedRelation = {
      clientId: 0
    };

    this.paramsSub = route.params.subscribe(params => {
      this.formTypeId = params['typeid'] ? +params['typeid'] : 0;
      this.subId = params['id'] ? +params['id'] : 0;
      let clientId;

      if (this.formTypeId != 0 && this.subId != 0)
        this.canSelect = false;
      this.currentCompanyService.getCurrentCompany().subscribe(res => {
        clientId = res.clientId;
        this.company = res.companyName;
        this.relationshipAdd.relationshiptype = res.companyName;
        if (clientId) {
          this.isCompanySelected = true;
         this.selectedRelation.clientId = clientId;
        }
      });
    });

    this.loader.show();
    this.route.params
      .subscribe(params => {
        if (params.id) {
          this.getTypes();
        }
      });
  }

  ngOnInit() {
    super.ngOnInit();
    this.sharedService.setFocusOnMobile(this.formDesc);
    this.getTypes();
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'Form Instance' ? true : false;
    if (init) {
      this.getTypes();
      this.getSubTypes();
      localStorage.removeItem('init');
    }
  }

  getTypes() {
    this.formTypes = [];
    this.currentFormType = { label: '', value: 0 };
    this.sharedService.getTypes('Form')
      .subscribe(response => {
        if (response) {
          var formTypesArray = [];
            response.filter(x => {
              formTypesArray.push({ label: x.FormType, value: +x.FormTypeID });
            });
          }
          if (localStorage.getItem(KEYS.FORM_TYPE_ID)) 
            this.formTypeId = Number(localStorage.getItem(KEYS.FORM_TYPE_ID));

        if (formTypesArray && formTypesArray.length > 0) {
          this.formTypes.push({ label: 'Select', value: "0" });;
          this.formTypes = [...this.formTypes, ...formTypesArray];
            if (this.formTypeId == undefined || this.formTypeId == null || this.formTypeId == 0)
              this.formTypeId = this.formTypes[0].value;

            if (this.formTypeId) {
              const defaultFormType = this.formTypes.find(x => x.value === this.formTypeId);
              if (defaultFormType && defaultFormType.value) {
                this.currentFormType = defaultFormType.value;
                this.getSubTypes();
              }
            }
            else
              this.getSubTypes();
          }
          else {
            this.subTypes = [];
            this.formTypes.push({ label: 'Select', value: "0" });
            this.getSubTypes();
         }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  changeType($event) {
    this.formTypeId = $event.value;
    // Clear subtype id to ensure the user selects at least 1
    this.subId = 0;
    this.typeError = false;
    this.getSubTypes();
  }

  getSubTypes() {
    this.subTypes = [];
    this.isSubDropdownShow = false;
    this.currentSubFormType = { label: '', value: 0 };

    const clientId = (this.selectedRelation && this.selectedRelation.clientId) ? this.selectedRelation.clientId : 0;

    this.formsServices.formOfTypes(this.formTypeId, clientId)
      .subscribe(response => {
        if (response) {
          response.Dropdowns.filter(x => {
            if (x.FormsOfType) {
              x.FormsOfType.filter(y => {
                this.subTypes.push({ label: y.FormName, value: +y.FormID });
              });
            }
          });

          if ((localStorage.getItem(KEYS.FORM_TYPE_ID) && localStorage.getItem(KEYS.FORM_TYPE_ID) != '0') && localStorage.getItem(KEYS.SUB_FORM_TYPE_ID)) {
            this.subId = Number(localStorage.getItem(KEYS.SUB_FORM_TYPE_ID));
          }
          else
            this.subId = 0;

         
          this.currentSubFormType = this.subTypes.find(x => x.value === this.subId);
          if (!this.currentSubFormType)
            this.currentSubFormType = { label: '', value: 0 };

          if (this.subId == 0) {
            this.currentSubFormType = { label: '', value: 0 };
          }
          this.isSubDropdownShow = true;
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
      this.typeError = false;
      this.formError = false;
      this.loader.show();
      const body: any = new URLSearchParams();

      body.set('name', this.description);
      body.set('ClientID', this.selectedRelation ? this.selectedRelation.clientId : '');

      if (this.isAddFormType) {
        body.set('NewType', this.newType ? this.newType : '');
      } else {
        body.set('FormTypeid', this.formTypeId ? this.formTypeId : '');
      }

      body.set('FormID', this.subId ? this.subId : '');
      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'FormInstance');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invFormInstances');
      body.set('ID', '');
      body.set('TypeID', 'FormInstanceID');
      body.set('SubmitBy', Helpers.getUserID(this.current_user));

      this.sharedService.addViewForms('SubmitInfoFormInstance&Menu=NO', this.selectedRelation ? this.selectedRelation.clientId : '', body)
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
              
              localStorage.setItem(KEYS.FORM_TYPE_ID, this.formTypeId.toString());
              if (this.currentSubFormType.value) {
                localStorage.setItem(KEYS.SUB_FORM_TYPE_ID, this.currentSubFormType.value.toString());
              }
              if (addMore) {
                this.submitting = false;
                this.nameError = false;
                this.typeError = false;
                this.companyError = false;                
                this.description = '';
                this.toastr.clear();
                this.toastr.success(this.translate.instant('langFormFilledSuccess'), '', {
                  positionClass: 'toast-top-left',
                  timeOut: 2000
                });
              }else{
                this.editModal(response['id'], this.selectedRelation.clientId,this.subId);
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

  editModal(formId, ClientID, FormID) {
    const record = {
      formID: formId,
      clientID: ClientID,
      page: 'add',
      formTypeId: FormID
    };
    this.addEditFormModal.show(record);
  }

  dateConversion(dateValue) {
    const date = new Date(dateValue);
    return (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();
  }

  changeForm($event) {
    this.subId = $event.value;
    this.formError = false;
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

  onFormTypesChange() {
    if (this.currentSubFormType.value == 0 || this.currentSubFormType == null)
      this.formError = true;
    else
      this.formError = false;
  }

  fieldValidation() {
    var isValid = true;

    if (!this.description) {
      this.nameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.description)) {
        this.nameError = true;
        isValid = false;
      }
    }

    if (!this.subId) {
      this.formError = true;
      isValid = false;
    }

    return isValid
  }
}
