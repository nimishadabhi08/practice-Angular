import { Component, ViewChild, OnInit, ElementRef, ViewEncapsulation, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CompanyDashboardService } from '../company-dashboard.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { AddEditCompanyModal } from '../add-edit-company/add-edit-company.component';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { finalize, take } from 'rxjs/operators';
import { PortalAddBaseComponent } from '../../base-classes/portal-add-base/portal-add-base.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { PrimeOption } from '../../../shared/models/prime-option.model';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';

@Component({
  selector: 'add-company',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './add-company.template.html',
  encapsulation: ViewEncapsulation.None
})

export class AddCompany extends PortalAddBaseComponent implements OnInit, AfterViewChecked {
  @ViewChild('companyName') companyName: ElementRef;
  @ViewChild('addEditCompanyModal', { static: true }) addEditCompanyModal: AddEditCompanyModal;
  public companyGroupList: PrimeOption[] = [];
  relationshipAdd: any;
  current_user: any;
  loading: boolean = false;
  name: string = '';
  contactTypes: any[] = [];
  contactTypeId: number = 0;
  title: string = '';
  email: string = '';
  phone: string = '';
  ext: string = '';
  cell: string = '';
  firstName: string = '';
  middleName: string = '';
  lastName: string = '';
  userList: any[] = [];
  engineerId: number = 0;
  managerId: number = 0;
  teamList: any[] = [];
  teamId: number = 0;
  companyNameError: boolean = false;
  contactTypeError: boolean = false;
  firstnameError: boolean = false;

  companyTypes: any[] = [];
  companyTypeId: number;
  companyTypeError: boolean;
  hideDescription: boolean = false;
  isAddCompanyType: boolean = false;
  clientType: string = '';
  mainContacts: any[] = [];

  companyType: 'CW' | 'AT' = null;
  selectedCompany: any;
  validCompany: any;
  companyGroupID: any[] = [];
  companyGroupSelected: string = '';
  constructor(
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private companyServices: CompanyDashboardService,
    private router: Router,
    private _sidebarService: SidebarService,
    private cdref: ChangeDetectorRef,
    private route: ActivatedRoute,
    public loader: LoaderService,
    private translate: TranslateService
  ) {
    super();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.loader.show();
    this.getTypes();
    this.getCompanyTypes();
    this.getUsers();
    this.getUserGroups();
    this.getMainContacts();
    this.getCompanyGroupList();
    this.route.params
      .subscribe(params => {
        if (params.id) {
          this.companyTypeId = Number(params.id);
          this.getTypes();
        }
        else
          localStorage.removeItem(KEYS.COMPANY_TYPE_ID);
      });
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false

    this.cdref.detectChanges();
  }

  ngOnInit() {
    super.ngOnInit();
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    this.sharedService.setFocusOnMobile(this.companyName);

    // If it is a CW/AT company, add dedicated functionality
    const queryParams = this.route.snapshot.queryParams;
    if (queryParams && (queryParams.Type === 'CW' || queryParams.Type === 'AT')) {
      this.companyType = queryParams.Type;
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
          var SelectContactType = [{ label: 'Select Contact', value: 0 }];

          const exists = this.contactTypes.find(contactType => contactType.label === 'Select Contact');
          if (!exists)
            this.contactTypes = [...SelectContactType, ...this.contactTypes];

          this.contactTypeId = this.contactTypes.length > 0 ? this.contactTypes[0].value : 0;
          //if (localStorage.getItem(KEYS.COMPANY_CONTACT_TYPE_ID)) {
          //  this.contactTypeId = Number(localStorage.getItem(KEYS.COMPANY_CONTACT_TYPE_ID));
          //}
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  getCompanyTypes() {
    this.sharedService.getTypes('Company')
      .subscribe(response => {
        if (response) {
          this.companyTypes = [];
          this.companyTypes.push({ label: "Please Select Company Type", value: 0 });

          var companyTypeID = 0;

          if (localStorage.getItem(KEYS.COMPANY_TYPE_ID)) {
            companyTypeID = Number(localStorage.getItem(KEYS.COMPANY_TYPE_ID));
          }

          response.filter(x => {
            this.companyTypes.push({ label: x.ClientType, value: +x.ClientTypeID });
            if (Number(x.ClientTypeID) == companyTypeID) {
              this.companyTypeId = companyTypeID;
            }
          });
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  getUserGroups() {
    this.teamList = [];
    this.sharedService.getLists('UserGroups')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            if (x.SecondaryUserID)
              x.SecondaryUserID.filter(y => {
                this.teamList.push({ label: y.GroupName, value: +y.GroupID });
                this.teamId = this.teamList.length > 0 ? this.teamList[0].value : 0;
              });
          });
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  getUsers() {
    this.userList = [];
    this.sharedService.getLists('UserList')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.userList.push({ label: x.fullname, value: +x.userid });
          });
          this.engineerId = this.userList.length > 0 ? this.userList[0].value : 0;
          this.managerId = this.userList.length > 0 ? this.userList[0].value : 0;
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  checkCompany(companyName) {
    if (!this.checkFieldValid(this.name)) {
    this.loader.show();
      this.companyServices.checkCompany(companyName)
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(response.Error);
            } else {
              this.toastr.success(response.Message);
            }
          }
          this.loader.hide();
        }, error => {
          console.log(error);
          this.loader.hide();
        });
    }
  }

  onSubmit(addMore) {
    if (this.fieldValidation()) {
      this.submitting = true;
      this.companyNameError = false;
      this.firstnameError = false;
      this.contactTypeError = false;
      this.companyTypeError = false;
      this.loader.show();

      const body = new URLSearchParams();

      if (this.companyType) {
        body.set('ClientName', this.validCompany.clientName);
      }
      else {
        body.set('ClientName', this.name);
      }

      body.set('FirstName', this.firstName);
      body.set('MiddleInitial', this.middleName ? this.middleName : '');
      body.set('LastName', this.lastName);

      if (this.isAddCompanyType) {
        body.set('ClientType', this.clientType ? `${this.clientType}` : '');
      } else {
        body.set('ContactTypeID', this.contactTypeId ? `${this.contactTypeId}` : '');
      }

      body.set('ClientTypeID', this.companyTypeId ? `${this.companyTypeId}` : '');
      body.set('Title', this.title ? this.title : '');
      body.set('EmailAddress', this.email ? this.email : '');
      body.set('Phone', this.phone);
      body.set('Extension', this.ext);
      body.set('Cell', this.cell);
      if (this.companyGroupID.length > 0) {
        this.companyGroupID.forEach((item, index) => {
          if (this.companyGroupID.length - 1 != index) {
            this.companyGroupSelected += item.value + ',';
          } else {
            this.companyGroupSelected += item.value;
          }
        });
        body.set('CompanyGroupID', this.companyGroupSelected);
      }
      else
        body.set('CompanyGroupID', "0");
      //body.set('UserID', '');
      //body.set('SecondaryUserID', '');
      //body.set('AccountManagerID', '');

      this.mainContacts.forEach((contact) => {
        if (contact.selectedContactId && (contact.Options && contact.Options.length > 0))
          body.set(contact.FormName, contact.selectedContactId);
      });

      let params = null;
      if (this.companyType) {
        body.set('ForeignClientID', this.validCompany.clientId);
        params = `&${this.companyType}=1`;
      }

      this.sharedService.addViewForms('AddClient2', '', body, params)
        .subscribe((response: any) => {
          this.submitting = false;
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
              if (response['Status'] == 'Failed' || response.Status === false) {
                this.toastr.error(response['Error'] || response.Message);
              } else {
                this._sidebarService.manualUpdate.next(true);

                if (this.companyTypeId)
                  localStorage.setItem(KEYS.COMPANY_TYPE_ID, this.companyTypeId.toString());

                localStorage.setItem(KEYS.COMPANY_CONTACT_TYPE_ID, this.contactTypeId.toString());
                if (addMore) {
                  this.submitting = false;
                  this.name = '';
                  this.lastName = '';
                  this.firstName = '';
                  this.middleName = '';
                  this.firstnameError = false;
                  this.companyNameError = false;
                  this.companyTypeError = false;
                  this.contactTypeError = false;
                  this.title = '';
                  this.email = '';
                  this.phone = '';
                  this.cell = '';
                  this.toastr.clear();
                  this.toastr.success(this.translate.instant('langCompanySaveSuccess'), '', {
                    positionClass: 'toast-top-left',
                    timeOut: 2000
                  });
                } else {
                  this.editModal(response['id']);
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
    else {
      this.submitting = false;
    }
  }

  editModal(clientID) {
    const record = {
      clientID: clientID,
      page: 'add'
    };
    this.addEditCompanyModal.show(record);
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

  /**
   * Callback when company has been selected from the dropdown.
   * 
   * @param event is the event associated with the company change
   */
  onCompanyChange(event: any) {
    if (this.companyType === 'CW' || this.companyType === 'AT') {
      this.companyServices.checkCompanyByType(this.companyType, event.clientName).pipe(
        take(1),
      ).subscribe(response => {
        if (response.Success && response.Success === true && response.ForeignClientID) {
          this.validCompany = event;
          this.toastr.success(response.Message);
        }
        else {
          this.toastr.error(response.Message);
          this.validCompany = event;
        }
      },
        (err) => {
          console.error(err);
        });
    }
  }

  /**
   * Callback for verifying a company by its name and by type.
   */
  verifyCompany() {
    if (this.companyType === 'CW' || this.companyType === 'AT') {
      this.loader.show();
      this.companyServices.checkCompanyByType(this.companyType, this.name).pipe(
        take(1),
        finalize(() => this.loader.hide()),
      ).subscribe(response => {
        this.validCompany = {
          clientName: this.name,
          clientId: ""
        };
        if (response.Success && response.Success === true && response.ForeignClientID) {
          this.validCompany = {
            clientName: this.name,
            clientId: response.ForeignClientID
          };
          this.toastr.success(response.Message, '', { enableHtml: true });
        }
        else {
          this.toastr.error(response.Message, '', { enableHtml: true });
        }
      },
        (err) => {
          console.error(err);
          this.loader.hide();
        });
    }
  }

  getMainContacts() {
    this.sharedService.getMainContacts()
      .subscribe(response => {
        if (response) {
          response.forEach((mainContact) => {
            mainContact.contacts = [];

            mainContact.contacts.push({ label: "Select " + mainContact.Name, value: "" });

            mainContact.Options.forEach((contact) => {
              mainContact.contacts.push({ label: contact.Name, value: +contact.ID });
            })

            if (mainContact.IsItGroup) {
              mainContact.selectedContactId = '';
            }
            else {
              if (mainContact.contacts.length > 0)
                mainContact.selectedContactId = +Helpers.getUserID(this.current_user);
              else
                mainContact.selectedContactId = '';
            }
          });

          this.mainContacts = response;
        }
      })
  }

  validateContact() {
    var flag = true;
    this.mainContacts.forEach((contact) => {
      var selectedContactId = contact.selectedContactId;
      if (contact.IsDefaultContact && (selectedContactId == "" || selectedContactId == null)) {
        this.toastr.error(this.translate.instant('langPleaseSelect') + contact.Name);
        flag = false;
      }
      else if (contact.IsDefaultEngineer && (selectedContactId == "" || selectedContactId == null)) {
        this.toastr.error(this.translate.instant('langPleaseSelect') + contact.Name);
        flag = false;
      }
      else if (contact.IsDefaultManager && (selectedContactId == "" || selectedContactId == null)) {
        this.toastr.error(this.translate.instant('langPleaseSelect') + contact.Name);
        flag = false;
      }

    });

    return flag;
  }

  getCompanyGroupList() {
    this.companyGroupList = [];
    this.companyGroupID = [];
    this.companyServices.getCompanyGroupList('').subscribe((res) => {
      res.forEach((item) => {
        this.companyGroupList.push({
          label: item.CompanyGroupName,
          value: item.CompanyGroupID
        });
        if (item.Selected) {
          this.companyGroupID.push({
            label: item.CompanyGroupName,
            value: item.CompanyGroupID
          });
        }
      });
    });
  }

  addEditCloseEvent() {
    this.submitting = false;
  }

  onContactTypeChange() {
    if (this.contactTypeId == 0)
      this.contactTypeError = true;
    else
      this.contactTypeError = false;
  }

  onCompanyTypeChange() {
    if ((this.companyTypeId == 0 || this.companyTypeId == undefined) || (this.clientType == null  || this.checkFieldValid(this.clientType)))
      this.companyTypeError = true;
    else
      this.companyTypeError = false;
  }

  fieldValidation() {
    var isValid = true;

    if (!this.name) {
      this.companyNameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.name)) {
        this.companyNameError = true;
        isValid = false;
      }
    }

    if (!this.firstName) {
      this.firstnameError = true;
      isValid = false;
    }
    else {
      if (this.checkFieldValid(this.firstName)) {
        this.firstnameError = true;
        isValid = false;
      }
    }

    if (!this.contactTypeId) {
      this.contactTypeError = true;
      isValid = false;
    }

    if (this.companyNameLength)
      isValid = false;

    if (!this.companyTypeId && !this.isAddCompanyType) {
      this.companyTypeError = true;
      isValid = false;
    }

    if (this.isAddCompanyType && (!this.clientType || this.checkFieldValid(this.clientType))) {
      this.companyTypeError = true;
      isValid = false;
    }

    return isValid
  }

  checkFieldValid(value) {
    return /^\s*$/.test(value);
  }

  nameValidation() {
    if (this.name && !this.checkFieldValid(this.name))
      this.companyNameError = false;
  }
}
