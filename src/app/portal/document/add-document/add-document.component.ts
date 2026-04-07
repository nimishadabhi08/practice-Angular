import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DocumentService } from '../document.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { timer, Subscription } from 'rxjs';
import { HttpParams, HttpClient } from '@angular/common/http';
import { AddEditDocumentModal } from '../edit-document/add-edit-document.component';
import { CompanyDashboardService } from '../../company-dashboard/company-dashboard.service'
import { TranslateService } from '@ngx-translate/core';
import { DateFormatService } from '../../../services/date-format.service';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalAddBaseComponent } from '../../base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { Helpers } from '../../../core/helpers/customHelpers';

@Component({
  selector: 'add-document',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-document.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddDocument extends PortalAddBaseComponent implements OnInit, AfterViewChecked {
  @ViewChild('documentNameRef', { static: true }) documentNameRef: ElementRef;
  @ViewChild('addEditDocumentModal', { static: true }) addEditDocumentModal: AddEditDocumentModal;
  relationshipAdd: any;
  current_user: any;
  searchResult: any[] = [];
  selectedRelation: any;
  isSearchCompany: boolean = false;
  isSearch: boolean = false;
  searchValue: any;
  loading: boolean = false;
  documentTypes: any[] = [];
  documentTypeId: number = 0;
  expireDate: Date = null;
  documentName: string = '';
  isRelationshipSearch: boolean = false;
  actionsByElement = new Map<HTMLElement, Subscription>();
  nameError: boolean = false;
  companyError: boolean = false;
  docEditor: boolean = false;
  typeError: boolean;
  clientID: any = null;
  private paramsSub: Subscription;
  hideDescription: boolean = false;
  keyPressed = true;
  isAddDeviceType: boolean = false;
  newType: string = '';
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  descriptionLength: boolean = false;
  Description: string = '';
  constructor(
    private translate: TranslateService,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private _sidebarService: SidebarService,
    private sharedService: SharedService,
    private http: HttpClient,
    private CompanyDashboardService: CompanyDashboardService,
    private router: Router,
    private cdref: ChangeDetectorRef,
    private _dateFormatService: DateFormatService,
    public loader: LoaderService,
  ) {
    super();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.paramsSub = this.route.queryParams
      .subscribe(params => {
        if (params.clientID) {
          this.clientID = params["clientID"];
          this.selectedRelation = {
            clientId: this.clientID
          }
        }
      });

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
    this.sharedService.setFocusOnMobile(this.documentNameRef);
    this.getDateTimeFormat();
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    const init = localStorage.getItem('init') && localStorage.getItem('init') == 'Document' ? true : false;
    if (init) {
      this.getTypes();
      this.setCompany();
      localStorage.removeItem('init')
    }

    this.cdref.detectChanges();
  }

  getTypes() {
    this.documentTypes = [];
    this.sharedService.getTypes('Document')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.documentTypes.push({ label: x.DocumentType, value: +x.DocumentTypeID });
          });
          this.documentTypes.unshift({ label: "Select Document Type", value: 0 })
        }
        this.documentTypeId = localStorage.getItem('objectId') ? +localStorage.getItem('objectId') : 0;
        if (localStorage.getItem(KEYS.DOCUMENT_TYPE_ID)) {
          this.documentTypeId = Number(localStorage.getItem(KEYS.DOCUMENT_TYPE_ID));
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
    if (this.fieldValidation()) {
      this.nameError = false;
      this.companyError = false;
      this.typeError = false;
      this.loader.show();
      const body: any = new URLSearchParams();

      body.set('Docname', this.documentName);
      body.set('ClientID', this.selectedRelation.clientId);

      //body.set('DocumentTypeID', this.documentTypeId ? `${this.documentTypeId}` : '');
      //body.set('Editor', this.docEditor ? 'on' : 'off');


      if (this.isAddDeviceType) {
        body.set('NewType', this.newType ? `${this.newType}` : '');
      } else {
        body.set('DocumentTypeID', this.documentTypeId ? `${this.documentTypeId}` : '');
      }
      body.set('Editor', this.docEditor ? 'on' : 'off');
      //body.set('editor', this.docEditor);

      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'Document');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invDocuments');
      body.set('ExpireDate', this.expireDate ? this.dateConversion(this.expireDate) : '');
      body.set('ID', '');
      body.set('TypeID', 'DocumentID');
      body.set('SubmitBy', this.current_user.Name);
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
              if (this.documentTypes) {
                var isdocid = this.documentTypes.find((type) => type.value == this.documentTypeId);
                if (isdocid) {
                  var newObjectAdd = { Type: 'Document', label: isdocid.label, TypeID: isdocid.value, newMenuType: 'Documents' }
                  localStorage.setItem(KEYS.NEW_OBJECT_ADDED, JSON.stringify(newObjectAdd));
                }
              }
              this._sidebarService.manualUpdate.next(true);
              localStorage.setItem(KEYS.DOCUMENT_TYPE_ID, this.documentTypeId.toString());
              if (addMore) {
                this.submitting = false;
                this.nameError = false;
                this.typeError = false;
                this.companyError = false;
                this.documentName = '';
                this.toastr.clear();
                this.toastr.success(this.translate.instant('langDocumentSavedSuccess'), '', {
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

  editModal(documentId, ClientID) {
    const record = {
      DocumentID: documentId,
      clientid: ClientID,
      page: 'add',
    };
    this.addEditDocumentModal.show(record);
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

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  onSearchKeyup(event: KeyboardEvent): void {
    if (event.keyCode)
      this.keyPressed = true;
    else
      this.keyPressed = false;
  }

  descriptionChange() {
    if (this.Description.length == 3000) {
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

    if (!this.documentName) {
      this.nameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.documentName)) {
        this.nameError = true;
        isValid = false;
      }
    }

    if (this.documentNameLength)
      isValid = false;

    if (!this.selectedRelation) {
      this.companyError = true;
      isValid = false;
    }

    if (!this.documentTypeId && !this.isAddDeviceType) {
      this.typeError = true;
      isValid = false;
    }

    if (this.isAddDeviceType && (!this.newType || this.checkFieldValid(this.newType))) {
      this.typeError = true;
      isValid = false;
    }

    return isValid
  }

  onDocumentTypeChange() {
    this.typeError = false;
    if (this.documentTypeId == 0 || (this.checkFieldValid(this.newType) || this.newType == undefined))
      this.typeError = true;
  }
}
