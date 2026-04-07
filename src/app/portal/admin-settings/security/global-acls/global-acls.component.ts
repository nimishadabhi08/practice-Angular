import { Component, OnInit, ViewEncapsulation, ViewChild, ElementRef } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { GlobalAclsService } from './service/global-acls.service';
import { Router } from '@angular/router';
import { SharedService } from '../../../../shared/shared.service';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { Utilities } from '../../../../services/utilities';
import { Table } from 'primeng/table';

import {
  GlobalACLModel,
  GlobalACLObjectType,
  Client,
  ApplyTo,
  ACLList,
  User,
  Group
} from './models/response/global-acls-model';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { Paginator } from 'primeng/paginator';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { DatePipe } from '@angular/common';
import { DateFormatService } from '../../../../services/date-format.service';
declare let moment: any;
@Component({
  selector: 'app-global-acls',
  templateUrl: './global-acls.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class GlobalAclsComponent implements OnInit {
  @ViewChild('addACLModal', { static: true }) public addACLModal: ModalDirective;
  @ViewChild('ABEModal', { static: true }) public ABEModal: ModalDirective;
  @ViewChild('filter') filter: ElementRef;
  globalACLModel: GlobalACLModel;
  globalACLForm: UntypedFormGroup;

  clientOptions: any[] = [];
  objectTypeOptions: any[] = [];
  applyToOptions: any[] = [];
  objectNameList: any[] = [];
  permissionToList: any[] = [];
  user_and_group_list: any[] = [];
  neverExpires: boolean = true;
  current_user: any;
  selectedCompany: any;
  editingGlobalAcl: any;

  moment = moment;
  get objectName(): AbstractControl { return this.globalACLForm.get('objectName'); }
  get company(): AbstractControl { return this.globalACLForm.get('company'); }
  get applyTo(): AbstractControl { return this.globalACLForm.get('applyTo'); }
  get objectType(): AbstractControl { return this.globalACLForm.get('objectType'); }
  get user_or_group(): AbstractControl { return this.globalACLForm.get('user_or_group'); }
  get allow(): AbstractControl { return this.globalACLForm.get('allow'); }

  applyToNotes: string = "";
  showObjectNameDropdown: boolean = false;
  selectedGroupOrUser: string = "";

  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;

  // Table related variables
  selectedColumns: any[];
  columns: Array<any> = [
    { field: 'ClientName', header: 'Company Name', name: 'ClientName', sort: 'asc', selected: true },
    { field: 'ObjectType', header: 'Object Type', name: 'ObjectType', selected: true },
    { field: 'ObjectName', header: 'Object Name', name: 'ObjectName', selected: true },
    { field: 'PermissionTo', header: 'Permission To', name: 'PermissionTo', selected: true },
    { field: 'GroupName', header: 'Group Name', name: 'GroupName', selected: true },
    { field: 'options', header: 'Options', name: 'options', selected: true }
  ];

  objectList: ACLList[];
  objectEditList: ACLList[];
  objectDeleteList: ACLList[];
  objectAddList: ACLList[];
  paginatedObjectList: any;
  paginatedObjectEditList: any;
  paginatedObjectDeleteList: any;
  paginatedObjectAddList: any;
  itemsPerPage: number = 10;
  selectedObjects: any[];
  filteredObjectList: any;
  filteredObjectEditList: any;
  filteredObjectDeleteList: any;
  filteredObjectAddList: any;
  page: number = 1;
  startPage: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['account-table', 'table-striped', 'table-bordered']
  };
  numPages: number = 1;
  length: number = 0;
  perPageList: any = [10, 25, 50, 100];

  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  confirmationACLType: string = '';
  isEditing: boolean = false;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('dataEditTable', { static: true }) dataEditTable: Table;
  @ViewChild('dataDeleteTable', { static: true }) dataDeleteTable: Table;
  @ViewChild('dataAddTable', { static: true }) dataAddTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  sortField: string = '';
  globalACLType: string = '';
  constructor(
    private service: GlobalAclsService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private sharedService: SharedService,
    private storageManager: LocalStoreManager,
    private utilities: Utilities,
    private loader: LoaderService,
    private translate: TranslateService,
    private datePipe: DatePipe,
    private _dateFormatService: DateFormatService

  ) {
    //this.getSettings();
    this.getDateTimeFormat();
  }

  ngOnInit() {
    var date = new Date();
    this.globalACLForm = this.fb.group({
      objectName: [''],
      company: [''],
      applyTo: ['', Validators.required],
      objectType: ['', Validators.required],
      user_or_group: ['', Validators.required],
      allow: [],
      ExpireDate: [date]
    });

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.getACLList();
  }

  public async getACLList() {
    this.globalACLType = '';
    if (this.dataTable) {
      if (!this.dataTable.sortField) {
        try {

          this.loader.show();

          const response = await this.service.getSettings().toPromise();

          this.sharedService.setAdminSettingsTitle(null, this.translate.instant('langGlobalACLs'));

          this.objectList = response.ACLList;
          this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
          this.filteredObjectList = this.objectList;
          this.length = this.objectList.length;
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          this.globalACLModel = response;
          if (this.globalACLModel && this.sortField) {
            this.dataTable.sortField = this.sortField;
            this.changeSort(this.sortField);
          }
          this.clientOptions = [];
          this.objectTypeOptions = [];
          this.user_and_group_list = [];

          this.clientOptions.push({
            label: "All Companies",
            value: ""
          });

          this.user_and_group_list.push({
            label: "Select User Or Group",
            value: ""
          });

          this.globalACLModel.Dropdowns[0].Clients.forEach((item: Client) => {
            this.clientOptions.push({
              label: item.ClientName,
              value: item.ClientID
            });
          });

          this.globalACLModel.Dropdowns[1].GlobalACLObjectTypes.forEach((item: GlobalACLObjectType) => {
            if (item.Text == 'Facility' || item.Value == 'Facility') {
              this.objectTypeOptions.push({
                label: this.translate.instant('langFacilities'),
                value: this.translate.instant('langFacilities')
              });
            }
            else {
              this.objectTypeOptions.push({
                label: item.Text,
                value: item.Value
              });
            }
          });

          this.globalACLModel.Users.forEach((item: User) => {
            this.user_and_group_list.push({
              label: "User : " + item.UserFullName,
              value: "User-" + item.UserID
            });
          });

          this.globalACLModel.Groups.forEach((item: Group) => {
            this.user_and_group_list.push({
              label: "Group : " + item.GroupName,
              value: "Group-" + item.GroupID
            });
          });

          if (this.config.filtering.filterString) {
            this.filter.nativeElement.value = this.config.filtering.filterString;
            this.changeFilter(this.config,"ACL");
          }

        } catch (error) {
          this.toastr.error(this.translate.instant('langGetACLListError'));
          throw error;
        } finally {
          this.loader.hide();
        }
      }
    }
  }

  public changeFilter(config: any,type:any): void {
    this.config = config;
    try {
      if (type == 'ACL') {
        this.filteredObjectList = this.utilities.searchCombined(config, this.objectList);
        this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
        this.length = this.filteredObjectList.length;
      }
      else if (type == 'EditACL') {
        this.filteredObjectEditList = this.utilities.searchCombined(config, this.objectEditList);
        this.paginatedObjectEditList = this.filteredObjectEditList.slice(0, this.itemsPerPage);
        this.length = this.filteredObjectEditList.length;
      }
      else {
        this.filteredObjectDeleteList = this.utilities.searchCombined(config, this.objectDeleteList);
        this.paginatedObjectDeleteList = this.filteredObjectDeleteList.slice(0, this.itemsPerPage);
        this.length = this.filteredObjectDeleteList.length;
      }
      this.page = 1;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      this.toastr.error(this.translate.instant('langErrorWhileChangeFilter'));
      throw err;
    }
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortField == "ExpireDate") {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort(this.compareExpireDateAsc));
      }
      if (this.dataTable.sortOrder === 1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredObjectList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }


  public changePage(event, Type?): void {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);

    if (this.globalACLType == 'Edit')
      this.paginatedObjectEditList = this.filteredObjectEditList.slice(event.first, end);
    else if (this.globalACLType == 'Delete')
      this.paginatedObjectDeleteList = this.filteredObjectDeleteList.slice(event.first, end);
    else if (this.globalACLType == 'Add')
      this.paginatedObjectDeleteList = this.filteredObjectAddList.slice(event.first, end);
    else
      this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }

  public onPageLengthChange(event,Type?): void {
    this.itemsPerPage = event.currentTarget.value;

    if (this.globalACLType == 'Edit')
      this.paginatedObjectEditList = this.filteredObjectEditList.slice(0, this.itemsPerPage);
    else if (this.globalACLType == 'Delete')
      this.paginatedObjectDeleteList = this.filteredObjectDeleteList.slice(0, this.itemsPerPage);
    else if (this.globalACLType == 'Add')
      this.paginatedObjectDeleteList = this.filteredObjectAddList.slice(0, this.itemsPerPage);
    else
      this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);

    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  public getApplyToOptions($event) {
    this.applyToOptions = [];
    var value = ($event.value == 'Facilities') ? 'Facilitie' : $event.value;
    this.applyToOptions.push({
      label: "All " + value + "s",
      value: 0
    });

    if ($event.value != "KB" && $event.value != "Site" && $event.value != "Cabinet" && $event.value != "IPNetwork") {
      this.applyToOptions.push({
        label: $event.value + " Types",
        value: 1
      });
    }

    if ($event.value == "KB") {
      this.applyToOptions.push({
        label: $event.value + " Category",
        value: 1
      });

      this.applyToOptions.push({
        label: "All Global KBs",
        value: -1
      });

      this.applyToOptions.push({
        label: "All Company specific KBs",
        value: -2
      });
    }

    this.applyToNotes = this.globalACLModel.NoteApplyTo.replace(/--applyto_selection--/g, $event.value);

    if ($event.value == "KB")
      this.applyToNotes = this.applyToNotes.replace(/KB Type--/g, "KB Category");

    this.globalACLForm.patchValue({
      applyTo: 0
    });
    this.objectNameList = [];
    this.showObjectNameDropdown = false;
  }

  public openAddACLModal(type) {
    this.globalACLForm.reset();
    this.neverExpires = true;
    this.globalACLType = type;
    this.addACLModal.show();
  }

  public openAclItemizedReport() {
    const reportUrl = '/portal3/?HideMenu=1#ajax/?rID=SecurityReport2';
    window.open(reportUrl, '_blank');
  }

  public close() {
    this.addACLModal.hide();
  }

  public async changeApplyTo($event) {
    if ($event.value == 1) {
      try {

        this.loader.show();
        var objectType = this.globalACLForm.value.objectType;

        if (this.globalACLForm.value.objectType == 'Config')
          objectType = 'Configuration'
        else if (this.globalACLForm.value.objectType == 'Facilities')
          objectType = 'Facility'

        const response = await this.sharedService.getTypes(objectType).toPromise();

        if (this.globalACLForm.value.objectType == 'Config')
          this.globalACLForm.controls.objectType.setValue('Configuration');

        this.objectNameList = [];

        this.objectNameList.push({
          label: "All",
          value: "0"
        });

        let labelField = "";
        let valueField = "";

        switch (this.globalACLForm.value.objectType) {
          case "Account":
          case "Agreement":
          case "Client":
          case "Contact":
          case "Device":
          case "Document":
          case "Form":
            labelField = this.globalACLForm.value.objectType + "Type";
            valueField = this.globalACLForm.value.objectType + "TypeID";
            break;
          case "Configuration":
            labelField = "ConfigObjectType";
            valueField = "ConfigObjectTypeID";
            break;
          case "KB":
            labelField = "KBCategoryName";
            valueField = "KBCategoryID";
            break;
          case "List":
            labelField = "ListType";
            valueField = "ListTypeID";
            break;
          case "Facilities":
          case "Facility":
            labelField = "FacilityType";
            valueField = "FacilityTypeID";
            break;
        }

        response.filter(x => {
          this.objectNameList.push({
            label: x[labelField],
            value: x[valueField],
          });
        });

        this.showObjectNameDropdown = true;

      } catch (error) {
        this.toastr.error(this.translate.instant('langGetObjectTypeError'));
        throw error;
      } finally {
        this.loader.hide();
      }
    }
    else {
      this.objectNameList = [];
      this.showObjectNameDropdown = false;
    }
  }

  public async onSubmit() {
    
    if (this.globalACLForm.invalid) {
      this.globalACLForm.markAllAsTouched();
      this.toastr.error(this.translate.instant('langReviewFormErrorsBelow'));
      return;
    }

    try {
      this.loader.show();
      let GroupID = "";
      let UserID = "";

      if (!this.globalACLForm.value.user_or_group) {
        this.toastr.error(this.translate.instant('langSelectUserOrGroup'));
        return;
      }

      if (this.selectedGroupOrUser.indexOf("User :") >= 0)
        UserID = this.globalACLForm.value.user_or_group ? this.globalACLForm.value.user_or_group.replace("User-", "") : '';
      else
        GroupID = this.globalACLForm.value.user_or_group ? this.globalACLForm.value.user_or_group.replace("Group-", "") : '';

      let ItemType = this.globalACLForm.value.objectType;

      if (this.globalACLForm.value.applyTo == 1 &&
        (this.globalACLForm.value.objectName != null
          && this.globalACLForm.value.objectName != "0")
      ) {
        ItemType = ItemType + "Type";
      }

      let Allow = false;
      if (this.globalACLForm.value.allow != null)
        Allow = this.globalACLForm.value.allow;

      var ItemID = this.globalACLForm.value.objectName ? this.globalACLForm.value.objectName : '';

      if (ItemType == "KB") {
        if (this.globalACLForm.value.applyTo == -1 || this.globalACLForm.value.applyTo == -2)
          ItemID = this.globalACLForm.value.applyTo;
      }

      // Event when recreating the global ACL
      // We will delete it first after its creation
      if (this.isEditing === true && this.editingGlobalAcl) {
        if (this.editingGlobalAcl.ACLID || this.editingGlobalAcl.ACLEditID || this.editingGlobalAcl.ACLDeleteID || this.editingGlobalAcl.ACLAddID) {
          this.confirmationType = 'ACL';

          if (this.globalACLType == 'Edit')
            this.confirmationId = this.editingGlobalAcl.ACLEditID;
          else if (this.globalACLType == 'Delete')
            this.confirmationId = this.editingGlobalAcl.ACLDeleteID;
          else if (this.globalACLType == 'Add')
            this.confirmationId = this.editingGlobalAcl.ACLAddID;
          else
            this.confirmationId = this.editingGlobalAcl.ACLID;

        }
        else {
          this.confirmationType = "ACLRULE";

          if (this.globalACLType == 'Edit')
            this.confirmationId = this.editingGlobalAcl.ACLRuleEditID;
          else if (this.globalACLType == 'Delete')
            this.confirmationId = this.editingGlobalAcl.ACLRuleDeleteID;
          else if (this.globalACLType == 'Add')
            this.confirmationId = this.editingGlobalAcl.ACLRuleAddID;
          else
            this.confirmationId = this.editingGlobalAcl.ACLRulesID;

        }
        this.confirmationACLType = this.globalACLType;

        const result = await this.confirmationEvent(this.confirmationId, false);
        if (!result) {
          // In case the deletion has failed, it won't continue with its creation.
          // We assume here that the Global ACL was not deleted and shouldn't be created.
          return;
        }
      }


      const data = {
        ItemType: ItemType,
        ItemID: ItemID,
        Data: {
          ClientID: this.selectedCompany ? this.selectedCompany.clientId : '',
          UserID: UserID,
          GroupID: GroupID,
          Allow: Allow.toString(),
          ExpireDate: !this.neverExpires ? this.datePipe.transform(this.globalACLForm.controls.ExpireDate.value, 'yyyy-MM-dd') : ''
        }
      };
      const response = await this.service.save(data,this.globalACLType).toPromise();

      if (response.Status === true) {
        this.close();
        if (this.dataTable.sortField) {
          this.sortField = this.dataTable.sortField;
        this.dataTable.sortField = null;
      }

        if (this.globalACLType == 'Edit')
          this.getEditACLList();
        else if (this.globalACLType == 'Delete')
          this.getDeleteACLList();
        else if (this.globalACLType == 'Add')
          this.getAddACLList();
        else
          this.getACLList();

        
        // Show edit message when it is editing.
        if (this.isEditing === true) {
          this.toastr.success(this.translate.instant('langGlobalAclSaved'));
        }
        else {
          this.toastr.success(response.Message);
        }
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langAddingACLError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langAddingACLError'));
      throw error;
    } finally {
      this.loader.hide();
      this.clearForm();
    }
  }

  setUserOrGroup($event) {
    this.selectedGroupOrUser = $event.originalEvent.target.innerText;
  }

  deleteACL(record,type) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete selected ACL ?';
    this.confirmationMessageHeader = 'Delete ACL';
    this.confirmationACLType = type;
    if (record.ACLID || record.ACLEditID || record.ACLDeleteID || record.ACLAddID) {
      this.confirmationType = 'ACL';

      if (this.confirmationACLType == 'Edit')
        this.confirmationId = record.ACLEditID;
      else if (this.confirmationACLType == 'Delete')
        this.confirmationId = record.ACLDeleteID;
      else if (this.confirmationACLType == 'Add')
        this.confirmationId = record.ACLAddID;
      else
        this.confirmationId = record.ACLID;

    }

    else {
      this.confirmationType = "ACLRULE";

      if (this.confirmationACLType == 'Edit')
        this.confirmationId = record.ACLRuleEditID;
      else if (this.confirmationACLType == 'Delete')
        this.confirmationId = record.ACLRuleDeleteID;
      else if (this.confirmationACLType == 'Add')
        this.confirmationId = record.ACLRulesAddID;
      else
        this.confirmationId = record.ACLRulesID;

    }
  }

  /**
   * Callback for editing a global ACL. Loads all the default values according to the edited row.
   * 
   * @param record is the record related to the global ACL
   */
  async editACL(record, ACLType?) {
    this.globalACLType = ACLType;
    this.editingGlobalAcl = record;
    

    if (record.ExpireDate != '') {

      this.neverExpires = false;

      this.globalACLForm.patchValue({
        ExpireDate: record.ExpireDate ? new Date(record.ExpireDate) : undefined,
      });

    }
    else
      this.neverExpires = true;

    let object = '';
    let isType = false;

    // Remove type from the object type property
    // This is in case we are not working with KB (never should enter this condition)
    if (record.ObjectType.includes('Type')) {
      object = record.ObjectType.replace('Type', '');
      isType = true;
    }
    else {
      object = record.ObjectType;
    }
    if (object == 'Config')
      object = 'Configuration';
    else if (object == 'IP Network')
      object = 'IPNetwork';

    this.getApplyToOptions({ value: object });

    this.globalACLForm.patchValue({
      objectType: object,
      allow: record.Allow,
    });

    if (this.globalACLForm.value.objectType == 'Config')
      this.globalACLForm.controls.objectType.setValue('Configuration');

    // Sets user id or group id according to what property is not null
    if (record.UserID) {
      this.globalACLForm.patchValue({
        user_or_group: "User-" + record.UserID,
      });
      this.selectedGroupOrUser = this.user_and_group_list.find(obj => obj.value == "User-" + record.UserID).label;
    }
    else if (record.GroupID) {
      this.globalACLForm.patchValue({
        user_or_group: "Group-" + record.GroupID,
      });
      this.selectedGroupOrUser = this.user_and_group_list.find(obj => obj.value == "Group-" + record.GroupID).label;
    }

    if (!isType) {
      // In case we are working with KBs, we should set the value properly according to user selection
      if (record.ObjectType === 'KB') {
        let value = 0;

        switch (record.ObjectName) {
          case 'KB Category':
            value = 1;
            break;
          case 'All Global KBs':
            value = -1;
            break;
          case 'All Company specific KBs':
            value = -2;
            break;
          default:
            value = 0;
            break;
        }

        // Set the value to applyTo form field
        this.globalACLForm.patchValue({
          applyTo: value,
        });
      }
      // If not, consider this as an All option (applyTo: 0)
      else {
        this.globalACLForm.patchValue({
          applyTo: 0,
        });
      }
    }
    // This means it has been selected a type. In this case we should select value: 1
    else {
      this.globalACLForm.patchValue({
        applyTo: 1,
      });

      await this.changeApplyTo({ value: 1 });

      if (isType) {
        // Select the object ID after it has been loaded
        this.globalACLForm.patchValue({
          objectName: record.ObjectTypeID,
        });
      }
    }

    // Only selects a company when user has choosen one
    if (record.ClientID !== 27112005 && record.ClientID !== 0) {
      this.selectedCompany = {
        name: record.ClientName,
        clientId: record.ClientID,
      };
    }
    else {
      this.selectedCompany = null;
    }

    this.isEditing = true;
    this.addACLModal.show();
  }

  clearForm() {
    this.globalACLForm.reset();
    this.editingGlobalAcl = null;
    this.selectedCompany = null;
    this.isEditing = false;
  }

  /**
   * Confirms a deletion event and calls the method to perform the deletion.
   * It will return the status of this operation.
   * 
   * @param val is the ACL/ACLRuleID to be deleted
   * @param showSuccessMessage indicates if the success message will be shown or not
   * @returns true if deletion has succeeded, otherwise false.
   */
  async confirmationEvent(val, showSuccessMessage: boolean = true) {
    let result = false;

    switch (this.confirmationType) {
      case 'ACL':
      case 'ACLRULE':
        result = await this.confirmDeleteACL(val, showSuccessMessage);
        break;
    }

    return result;
  }

  /**
   * Confirms the deletion of the ACL.
   * 
   * @param val is the ACLID/ACLRulesID to be passed to the deletion endpoint
   * @param showSuccessMessage indicates if the success message will be shown or not
   * @returns true if deletion has succeeded, otherwise false.
   */
  async confirmDeleteACL(val: number, showSuccessMessage: boolean = true) {
    let deletionSucceeded = false;

    if (val) {
      let query = "";

      if (this.confirmationACLType == 'Edit') {
        if (this.confirmationType == "ACL")
          query = "ACLEditID=" + val;
        else
          query = "ACLRuleEditID=" + val;
      }
      else if (this.confirmationACLType == 'Delete') {
        if (this.confirmationType == "ACL")
          query = "ACLDeleteID=" + val;
        else
          query = "ACLRuleDeleteID=" + val;
      }
      else if (this.confirmationACLType == 'Add') {
        if (this.confirmationType == "ACL")
          query = "ACLAddID=" + val;
        else
          query = "ACLRuleAddID=" + val;
      }
      else {
        if (this.confirmationType == "ACL")
          query = "ACLID=" + val;
        else
          query = "ACLRulesID=" + val;
      }

      try {
        const response = await this.service.deleteACL(query, this.confirmationACLType).toPromise();
        if (response.Delete == 'Success') {
          if (showSuccessMessage === true) {
            this.toastr.success(this.translate.instant('langACLDeletedSuccess'));
          }
          if (this.confirmationACLType == 'Edit')
            this.getEditACLList();
          else if (this.confirmationACLType == 'Delete')
            this.getDeleteACLList();
          else if (this.confirmationACLType == 'Add')
            this.getAddACLList();
          else
            this.getACLList();


          deletionSucceeded = true;
        } else {
          this.toastr.error(this.translate.instant('langACLDeletingError'));
        }

        this.closeConfirmation();
      }
      catch (error) {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langACLDeletingError'));
        this.closeConfirmation();
      }
    } else {
      this.closeConfirmation();
    }

    return deletionSucceeded;
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
    this.confirmationACLType = '';
  }

  public async toogleACL(record,type) {
    record.Allow = !record.Allow;
    let query = "";
    
    if (type == 'Edit') {
      if (record.ACLEditID)
        query = "ACLEditID=" + record.ACLEditID;
      else
        query = "ACLRuleEditID=" + record.ACLRuleEditID;
    }
    else if (type == 'Delete') {
      if (record.ACLDeleteID)
        query = "ACLDeleteID=" + record.ACLDeleteID;
      else
        query = "ACLRuleDeleteID=" + record.ACLRuleDeleteID;
    }
    if (type == 'Add') {
      if (record.ACLAddID)
        query = "ACLAddID=" + record.ACLAddID;
      else
        query = "ACLRuleAddID=" + record.ACLRuleAddID;
    }
    else {
      if (record.ACLID)
        query = "ACLID=" + record.ACLID;
      else
        query = "ACLRulesID=" + record.ACLRulesID;
    }

   

    query = query + "&Allow=" + record.Allow;

    this.service.changeACL(query,type).subscribe(response => {
      if (response.Save == 'Success') {
        this.toastr.success(this.translate.instant('langACLUpdateSuccessfully'));
      } else {
        this.toastr.error(this.translate.instant('langACLUpdatingError'));
      }

    }, error => {
      console.log('Error: ', error);
      this.toastr.error(this.translate.instant('langACLUpdatingError'));
    });

  }


  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }


  async toogleAccessBasedEnumoration(type) {
    if (type == 'Allow') {
      const AccessBasedEnumorationAllow = {
        'Data': {
          'AccessBasedEnumorationAllow': this.globalACLModel['AccessBasedEnumorationAllow'] == true ? 'on' : 'off'
        }
      }
      const Allowresponse = await this.service.accessBasedEnumorationAllow(AccessBasedEnumorationAllow).toPromise();
      if (Allowresponse.Status) {
        this.toastr.success(Allowresponse.Message);
      } else {
        this.toastr.error(Allowresponse.Message);
      }

    } else {
      const AccessBasedEnumorationDisallow = {
        'Data': {
          'AccessBasedEnumorationDisallow': this.globalACLModel['AccessBasedEnumorationDisallow'] == true ? 'on' : 'off'
        }
      }
      const Disallowresponse = await this.service.accessBasedEnumorationDisallow(AccessBasedEnumorationDisallow).toPromise();
      if (Disallowresponse.Status) {
        this.toastr.success(Disallowresponse.Message);
      } else {
        this.toastr.error(Disallowresponse.Message);
      }
    }
  }

  openABEModal() {
    this.ABEModal.show();
  }
  closeABEModal() {
    this.ABEModal.hide();
  }

  compareExpireDateAsc(a, b) {
    // nulls sort after anything else
    if (a.ExpireDate == undefined || a.ExpireDate == null || a.ExpireDate === "") {
      return -1;
    }
    else if (b.ExpireDate == undefined || b.ExpireDate == null || b.ExpireDate === "") {
      return 1;
    }
    else {
      let aDate = new Date(a.ExpireDate);
      let bDate = new Date(b.ExpireDate);
      return aDate.getTime() - bDate.getTime()
    }
  }

  public changeSortEdit(event): any {
    if (this.dataEditTable.sortField) {
      if (this.dataEditTable.sortField == "ExpireDate") {
        this.filteredObjectEditList = Object.assign([], this.filteredObjectEditList.sort(this.compareExpireDateAsc));
      }
      if (this.dataEditTable.sortOrder === 1) {
        this.filteredObjectEditList = Object.assign([], this.filteredObjectEditList.sort((previous: any, current: any) => {
          if (previous[this.dataEditTable.sortField] < current[this.dataEditTable.sortField]) {
            return -1;
          } else if (previous[this.dataEditTable.sortField] > current[this.dataEditTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataEditTable.sortOrder === -1) {
        this.filteredObjectEditList = Object.assign([], this.filteredObjectEditList.sort((previous: any, current: any) => {
          if (previous[this.dataEditTable.sortField] < current[this.dataEditTable.sortField]) {
            return 1;
          } else if (previous[this.dataEditTable.sortField] > current[this.dataEditTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedObjectEditList = this.filteredObjectEditList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredObjectEditList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeSortDelete(event): any {
    if (this.dataDeleteTable.sortField) {
      if (this.dataDeleteTable.sortField == "ExpireDate") {
        this.filteredObjectDeleteList = Object.assign([], this.filteredObjectDeleteList.sort(this.compareExpireDateAsc));
      }
      if (this.dataDeleteTable.sortOrder === 1) {
        this.filteredObjectDeleteList = Object.assign([], this.filteredObjectDeleteList.sort((previous: any, current: any) => {
          if (previous[this.dataDeleteTable.sortField] < current[this.dataDeleteTable.sortField]) {
            return -1;
          } else if (previous[this.dataDeleteTable.sortField] > current[this.dataDeleteTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataDeleteTable.sortOrder === -1) {
        this.filteredObjectDeleteList = Object.assign([], this.filteredObjectDeleteList.sort((previous: any, current: any) => {
          if (previous[this.dataDeleteTable.sortField] < current[this.dataDeleteTable.sortField]) {
            return 1;
          } else if (previous[this.dataDeleteTable.sortField] > current[this.dataDeleteTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedObjectDeleteList = this.filteredObjectDeleteList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredObjectDeleteList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  async getEditACLList() {
    this.globalACLType = 'Edit';
    if (this.dataEditTable) {
      if (!this.dataEditTable.sortField) {
        try {

          this.loader.show();

          const response = await this.service.getGlobalEditACLSettings().toPromise();

          this.sharedService.setAdminSettingsTitle(null, this.translate.instant('langGlobalEditACLs'));

          this.itemsPerPage = this.sharedService.itemsPerPage;
          this.objectEditList = response.EditACLList;
          this.paginatedObjectEditList = this.objectEditList.slice(0, this.itemsPerPage);
          this.filteredObjectEditList = this.objectEditList;
          this.length = this.objectEditList.length;
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          this.globalACLModel = response;
          if (this.globalACLModel && this.sortField) {
            this.dataEditTable.sortField = this.sortField;
            this.changeSortEdit(this.sortField);
          }
          this.clientOptions = [];
          this.objectTypeOptions = [];
          this.user_and_group_list = [];

          this.clientOptions.push({
            label: "All Companies",
            value: ""
          });

          this.user_and_group_list.push({
            label: "Select User Or Group",
            value: ""
          });

          this.globalACLModel.Dropdowns[0].Clients.forEach((item: Client) => {
            this.clientOptions.push({
              label: item.ClientName,
              value: item.ClientID
            });
          });

          this.globalACLModel.Dropdowns[1].GlobalACLObjectTypes.forEach((item: GlobalACLObjectType) => {
            if (item.Text == 'Facility' || item.Value == 'Facility') {
              this.objectTypeOptions.push({
                label: this.translate.instant('langFacilities'),
                value: this.translate.instant('langFacilities')
              });
            }
            else {
              this.objectTypeOptions.push({
                label: item.Text,
                value: item.Value
              });
            }

          });

          this.globalACLModel.Users.forEach((item: User) => {
            this.user_and_group_list.push({
              label: "User : " + item.UserFullName,
              value: "User-" + item.UserID
            });
          });

          this.globalACLModel.Groups.forEach((item: Group) => {
            this.user_and_group_list.push({
              label: "Group : " + item.GroupName,
              value: "Group-" + item.GroupID
            });
          });



        } catch (error) {
          this.toastr.error(this.translate.instant('langGetEditACLListError'));
          throw error;
        } finally {
          this.loader.hide();
        }
      }
    }
  }
  async getDeleteACLList() {
    this.globalACLType = 'Delete';
    if (this.dataDeleteTable) {
      if (!this.dataDeleteTable.sortField) {
        try {

          this.loader.show();

          const response = await this.service.getGlobalDeleteACLSettings().toPromise();

          this.sharedService.setAdminSettingsTitle(null, this.translate.instant('langGlobalDeleteACLs'));

          this.itemsPerPage = this.sharedService.itemsPerPage;
          this.objectDeleteList = response.DeleteACLList;
          this.paginatedObjectDeleteList = this.objectDeleteList.slice(0, this.itemsPerPage);
          this.filteredObjectDeleteList = this.objectDeleteList;
          this.length = this.objectDeleteList.length;
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          this.globalACLModel = response;
          if (this.globalACLModel && this.sortField) {
            this.dataDeleteTable.sortField = this.sortField;
            this.changeSortDelete(this.sortField);
          }
          this.clientOptions = [];
          this.objectTypeOptions = [];
          this.user_and_group_list = [];

          this.clientOptions.push({
            label: "All Companies",
            value: ""
          });

          this.user_and_group_list.push({
            label: "Select User Or Group",
            value: ""
          });

          this.globalACLModel.Dropdowns[0].Clients.forEach((item: Client) => {
            this.clientOptions.push({
              label: item.ClientName,
              value: item.ClientID
            });
          });

          this.globalACLModel.Dropdowns[1].GlobalACLObjectTypes.forEach((item: GlobalACLObjectType) => {
            if (item.Text == 'Facility' || item.Value == 'Facility') {
              this.objectTypeOptions.push({
                label: this.translate.instant('langFacilities'),
                value: this.translate.instant('langFacilities')
              });
            }
            else {
              this.objectTypeOptions.push({
                label: item.Text,
                value: item.Value
              });
            }
          });

          this.globalACLModel.Users.forEach((item: User) => {
            this.user_and_group_list.push({
              label: "User : " + item.UserFullName,
              value: "User-" + item.UserID
            });
          });

          this.globalACLModel.Groups.forEach((item: Group) => {
            this.user_and_group_list.push({
              label: "Group : " + item.GroupName,
              value: "Group-" + item.GroupID
            });
          });



        } catch (error) {
          this.toastr.error(this.translate.instant('langGetDeleteACLListError'));
          throw error;
        } finally {
          this.loader.hide();
        }
      }
    }
  }

  async getAddACLList() {
    this.globalACLType = 'Add';
    if (this.dataAddTable) {
      if (!this.dataAddTable.sortField) {
        try {

          this.loader.show();

          const response = await this.service.getGlobalAddACLSettings().toPromise();

          this.sharedService.setAdminSettingsTitle(null, this.translate.instant('langGlobalAddACLs'));

          this.itemsPerPage = this.sharedService.itemsPerPage;
          this.objectAddList = response.AddACLList;
          this.paginatedObjectAddList = this.objectAddList.slice(0, this.itemsPerPage);
          this.filteredObjectAddList = this.objectAddList;
          this.length = this.objectAddList.length;
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          this.globalACLModel = response;
          if (this.globalACLModel && this.sortField) {
            this.dataAddTable.sortField = this.sortField;
            this.changeSortAdd(this.sortField);
          }
          this.clientOptions = [];
          this.objectTypeOptions = [];
          this.user_and_group_list = [];

          this.clientOptions.push({
            label: "All Companies",
            value: ""
          });

          this.user_and_group_list.push({
            label: "Select User Or Group",
            value: ""
          });

          this.globalACLModel.Dropdowns[0].Clients.forEach((item: Client) => {
            this.clientOptions.push({
              label: item.ClientName,
              value: item.ClientID
            });
          });

          this.globalACLModel.Dropdowns[1].GlobalACLObjectTypes.forEach((item: GlobalACLObjectType) => {
            this.objectTypeOptions.push({
              label: item.Text,
              value: item.Value
            });
          });

          this.globalACLModel.Users.forEach((item: User) => {
            this.user_and_group_list.push({
              label: "User : " + item.UserFullName,
              value: "User-" + item.UserID
            });
          });

          this.globalACLModel.Groups.forEach((item: Group) => {
            this.user_and_group_list.push({
              label: "Group : " + item.GroupName,
              value: "Group-" + item.GroupID
            });
          });



        } catch (error) {
          this.toastr.error(this.translate.instant('langGetDeleteACLListError'));
          throw error;
        } finally {
          this.loader.hide();
        }
      }
    }
  }

  public changeSortAdd(event): any {
    if (this.dataAddTable.sortField) {
      if (this.dataAddTable.sortField == "ExpireDate") {
        this.filteredObjectAddList = Object.assign([], this.filteredObjectAddList.sort(this.compareExpireDateAsc));
      }
      if (this.dataAddTable.sortOrder === 1) {
        this.filteredObjectAddList = Object.assign([], this.filteredObjectAddList.sort((previous: any, current: any) => {
          if (previous[this.dataAddTable.sortField] < current[this.dataAddTable.sortField]) {
            return -1;
          } else if (previous[this.dataAddTable.sortField] > current[this.dataAddTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataAddTable.sortOrder === -1) {
        this.filteredObjectAddList = Object.assign([], this.filteredObjectAddList.sort((previous: any, current: any) => {
          if (previous[this.dataAddTable.sortField] < current[this.dataAddTable.sortField]) {
            return 1;
          } else if (previous[this.dataAddTable.sortField] > current[this.dataAddTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedObjectAddList = this.filteredObjectAddList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredObjectAddList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

}
