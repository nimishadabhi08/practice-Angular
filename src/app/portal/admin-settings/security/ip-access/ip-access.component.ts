import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { Utilities } from '../../../../services/utilities';
import { Table } from 'primeng/table';
import { SharedService } from '../../../../shared/shared.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { IpAccessService } from './service/ip-access-service';
import { IPAccessModel, IPAccessTable } from './models/response/ip-access.model';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { AddIpRangeComponent } from './add-ip-range/add-ip-range.component';
import { DateFormatService } from '../../../../services/date-format.service';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../../components/loader/loader.service';
declare let moment: any;

@Component({
  selector: 'app-ip-access',
  templateUrl: './ip-access.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class IpAccessComponent implements OnInit {
  moment = moment;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('addIpRangeModal', { static: true }) addIpRangeModal: AddIpRangeComponent;
  
  ipAccessModel: IPAccessModel;
  objectList: IPAccessTable[];

  /**
 * The actual user (from localStorage).
 */
  current_user: any;

  // Table related variables
  cols: any[];
  selectedColumns: any[];
  columns: Array<any> = [
    { field: 'StartingIP', header: 'Starting IP', name: 'StartingIP', sort: 'asc', selected: true, langKey: "langStartingIP" },
    { field: 'EndingIP', header: 'Ending IP', name: 'EndingIP', sort: 'asc', selected: true, langKey: "langEndingIP" },
    { field: 'Approver', header: 'Approver', name: 'Approver', sort: 'asc', selected: true, langKey: "langApprover" },
    { field: 'ApprovalDate', header: 'Approval Date', name: 'ApprovalDate', sort: 'asc', selected: true, langKey: "langApprovalDate" },
    { field: 'Allowed', header: 'Allowed', name: 'Allowed', sort: 'asc', selected: true, langKey: "langAllowed" },
    { field: 'Expires', header: 'Expires', name: 'Expires', sort: 'asc', selected: true, langKey: "langExpires" },
    { field: 'Notes', header: 'Notes', name: 'Notes', sort: 'asc', selected: true, langKey: "langNotes" },
    { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
  ];
  paginatedObjectList: any[] = [];
  itemsPerPage: number = 25;
  selectedObjects: any[];
  filteredObjectList: any[] = [];
  page: number = 1;
  startPage: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' }
  };
  numPages: number = 1;
  length: number = 0;
  perPageList: any = [10, 25, 50, 100];

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  ClientID = 0;
  
  dateFormatForMoment: string;
   language: string = "en"

  constructor(
     private translate: TranslateService,
    private utilities: Utilities,
    private sharedService: SharedService,
    private service: IpAccessService,
    private router: Router,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
  ) { 
    this.getDateTimeFormat();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.cols = this.columns;
    this.selectedColumns = this.cols.filter(col => col.selected === true);
    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.getIPAccess();
	
	 if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }
	this.prepareColumns();
  }

  ngOnInit() {
  }

  public async getIPAccess() {
    try {
      this.loader.show();

      const response = await this.service.getIpAccess().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      this.ipAccessModel = response;
      this.objectList = this.ipAccessModel.IPAccessTable;

      this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
      this.filteredObjectList = this.objectList;
      this.length = this.objectList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0 
        ? (this.length / this.itemsPerPage) 
        : (Math.floor((this.length / this.itemsPerPage)) + 1);      
    } catch (error) {      
      this.toastr.error(this.translate.instant('langIPAccessError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredObjectList = this.utilities.searchCombined(config, this.objectList);
      this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredObjectList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0 
        ? (this.length / this.itemsPerPage) 
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      this.toastr.error(this.translate.instant('langErrorWhileChangeFilter'));
      throw err;
    }
  }

  public printList() {
    this.utilities.printList();
  }

  public closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);

    const onlyInA = this.columns.filter(this.utilities.comparer(this.selectedColumns));
    const onlyInB = this.selectedColumns.filter(this.utilities.comparer(this.columns));

    const result = onlyInA.concat(onlyInB);
    result.filter(x => {
      if (x.selected) x.selected = false;
      columns.push(x);
    });

    localStorage.setItem('SelectedIPAccessColumns', JSON.stringify(columns));
  }

  public changeSort(event): any {
    if (this.dataTable && this.dataTable.sortField && this.filteredObjectList) {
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
    this.length = this.filteredObjectList.length;
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }

    return false;
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDelete(val);
        break;

      case 'EnableIPList': this.confirmEnableIPList();
        break;

      case 'DisableIPList': this.confirmDisableIPList();
        break;

      case 'ProcessDenialsOnly': this.confirmProcessDenialsOnly();
        break;

      case 'AllowOneTimePass': this.confirmAllowOneTimePass();
        break;

      case 'DisallowOneTimePass': this.confirmDisallowOneTimePass();
        break;

      case 'AllowPortalAuth': this.confirmAllowPortalAuth();
        break;

      case 'DisallowPortalAuth': this.confirmDisallowPortalAuth();
        break;

      case 'AllowGoogleAuthenticator': this.confirmAllowGoogleAuthenticator();
        break;

      case 'DisallowGoogleAuthenticator': this.confirmDisallowGoogleAuthenticator();
        break;
    }
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }

  public onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0 
      ? (this.length / this.itemsPerPage) 
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  private async confirmDelete(id) {
    try {
      const response = await this.service.deleteIPRange(id).toPromise();

      if (response.Status === 'success') {
        this.getIPAccess();
        this.toastr.success(this.translate.instant('langDeleted'));
      } else {
        this.toastr.error(this.translate.instant('langIPRangeDeletingError'));
        console.log('response: ', response);
      }

    } catch (error) {      
      this.toastr.error(this.translate.instant('langIPRangeDeletingError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }

  }

  private async confirmEnableIPList() {
    try {
      const data = {
        Data: {
          EnableDisable: 1
        }
      };

      const response = await this.service.enableDisableIPList(data).toPromise();

      if (response.Status) {
        this.getIPAccess();
        this.toastr.success(response.Message, null, { timeOut: 5000 });        
      } else if (!response.Status) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langIPListEnablingError'));
        console.log('response: ', response);
      }

    } catch (error) {      
      this.toastr.error(this.translate.instant('langIPListEnablingError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDisableIPList() {
    try {
      const data = {
        Data: {
          EnableDisable: 0
        }
      };

      const response = await this.service.enableDisableIPList(data).toPromise();

      if (response.Status) {
        this.getIPAccess();
        this.toastr.success(response.Message, null, { timeOut: 5000 });        
      } else if (!response.Status) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langIPListDisablingError'));
        console.log('response: ', response);
      }

    } catch (error) {      
      this.toastr.error(this.translate.instant('langIPListDisablingError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmProcessDenialsOnly() {
    try {
      const data = {
        Data: {
          EnableDisable: 2
        }
      };

      const response = await this.service.processDenialsOnly(data).toPromise();

      if (response.Status) {
        this.getIPAccess();
        this.toastr.success(response.Message, null, { timeOut: 5000 });        
      } else if (!response.Status) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langDenialsProcessingError'));
        console.log('response: ', response);
      }

    } catch (error) {      
      this.toastr.error(this.translate.instant('langDenialsProcessingError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmAllowOneTimePass() {
    try {
      const data = {
        Data: {
          EnableDisable: 1
        }
      };

      const response = await this.service.allowDisallowOneTimePass(data).toPromise();

      if (response.Status) {
        this.getIPAccess();
        this.toastr.success(response.Message, null, { timeOut: 5000 });        
      } else if (!response.Status) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langAllowingOneTimePassError'));
        console.log('response: ', response);
      }

    } catch (error) {      
      this.toastr.error(this.translate.instant('langAllowingOneTimePassError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDisallowOneTimePass() {
    try {
      const data = {
        Data: {
          EnableDisable: 0
        }
      };

      const response = await this.service.allowDisallowOneTimePass(data).toPromise();

      if (response.Status) {
        this.getIPAccess();
        this.toastr.success(response.Message, null, { timeOut: 5000 });        
      } else if (!response.Status) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langDisallowingOneTimePassError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langDisallowingOneTimePassError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmAllowPortalAuth() {
    try {
      const data = {
        Data: {
          EnableDisable: 1
        }
      };

      const response = await this.service.allowDisallowPortalAuth(data).toPromise();

      if (response.Status) {
        this.getIPAccess();
        this.toastr.success(response.Message, null, { timeOut: 5000 });        
      } else if (!response.Status) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langAllowingPortalAuthError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langAllowingPortalAuthError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDisallowPortalAuth() {
    try {
      const data = {
        Data: {
          EnableDisable: 0
        }
      };

      const response = await this.service.allowDisallowPortalAuth(data).toPromise();

      if (response.Status) {
        this.getIPAccess();
        this.toastr.success(response.Message, null, { timeOut: 5000 });        
      } else if (!response.Status) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langDisallowingPortalAuthError'));
        console.log('response: ', response);
      }

    } catch (error) {      
      this.toastr.error(this.translate.instant('langDisallowingPortalAuthError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmAllowGoogleAuthenticator() {
    try {
      const data = {
        Data: {
          EnableDisable: 1
        }
      };

      const response = await this.service.allowDisallowGoogleAuthenticator(data).toPromise();

      if (response.Status) {
        this.getIPAccess();
        this.toastr.success(response.Message, null, { timeOut: 5000 });        
      } else if (!response.Status) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langAllowingGoogleAuthenticatorError'));
        console.log('response: ', response);
      }

    } catch (error) {      
      this.toastr.error(this.translate.instant('langDisallowingGoogleAuthenticatorError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDisallowGoogleAuthenticator() {
    try {
      const data = {
        Data: {
          EnableDisable: 0
        }
      };

      const response = await this.service.allowDisallowGoogleAuthenticator(data).toPromise();

      if (response.Status) {
        this.getIPAccess();
        this.toastr.success(response.Message, null, { timeOut: 5000 });        
      } else if (!response.Status) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langAllowingGoogleAuthenticatorError'));
        console.log('response: ', response);
      }

    } catch (error) {      
      this.toastr.error(this.translate.instant('langDisallowingGoogleAuthenticatorError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  public delete(object) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete IP Range ${object.StartingIP} - ${object.EndingIP}?`; // TODO
    this.confirmationMessageHeader = `Delete IP Range`;
    this.confirmationId = object.AllowedIPID.toString();
    this.confirmationType = 'Delete';
    this.objectID = object.AllowedIPID;
    this.ClientID = object.ClientID;
  }

  public enableIPList() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to enable IP List?`;
    this.confirmationMessageHeader = `Enable IP List`;
    this.confirmationType = 'EnableIPList';
  }

  public disableIPList() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to disable IP List?`;
    this.confirmationMessageHeader = `Disable IP List`;
    this.confirmationType = 'DisableIPList';
  }

  public processDenialsOnly() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to Process Denials Only?`;
    this.confirmationMessageHeader = `Process Denials Only`;
    this.confirmationType = 'ProcessDenialsOnly';
  }

  public allowOneTimePass() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to Allow OneTimePass?`;
    this.confirmationMessageHeader = `Allow OneTimePass`;
    this.confirmationType = 'AllowOneTimePass';
  }

  public disallowOneTimePass() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to Disallow OneTimePass?`;
    this.confirmationMessageHeader = `Disallow OneTimePass`;
    this.confirmationType = 'DisallowOneTimePass';
  }

  public allowPortalAuth() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to Allow Portal Auth?`;
    this.confirmationMessageHeader = `Allow Portal Auth`;
    this.confirmationType = 'AllowPortalAuth';
  }

  public disallowPortalAuth() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to Disallow Portal Auth?`;
    this.confirmationMessageHeader = `Disallow Portal Auth`;
    this.confirmationType = 'DisallowPortalAuth';
  }

  public allowGoogleAuthenticator() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to Allow Google Authenticator?`;
    this.confirmationMessageHeader = `Allow Google Authenticator`;
    this.confirmationType = 'AllowGoogleAuthenticator';
  }

  public disallowGoogleAuthenticator() {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to Disallow Google Authenticator?`;
    this.confirmationMessageHeader = `Disallow Google Authenticator`;
    this.confirmationType = 'DisallowGoogleAuthenticator';
  }

  public addIPRange() {
    this.addIpRangeModal.show(this.ipAccessModel.Dropdowns);
  }
  
  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.cols.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }
}
