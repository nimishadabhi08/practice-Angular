import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ContactGroupsService } from './service/contact-groups.service';
import { ContactGroupsModel, ContactGroup } from './models/response/contact-groups.model';
import { SharedService } from '../../../../shared/shared.service';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { Utilities } from '../../../../services/utilities';
import { Table } from 'primeng/table';
import { PrintListModalComponent } from '../../../../shared/print-list/print-list.component';
import { AddEditContactGroupComponent } from './add-edit-contact-group/add-edit-contact-group.component';
import { ViewMode } from './models/view-mode.enum';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-contact-groups',
  templateUrl: './contact-groups.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ContactGroupsComponent implements OnInit {
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('printListModal') printListModal: PrintListModalComponent;
  @ViewChild('addEditContactGroupModal', { static: true }) addEditContactGroupModal: AddEditContactGroupComponent;
    contactGroupsModel: ContactGroupsModel;
  current_user: any;
  viewMode: typeof ViewMode = ViewMode;


  // Table related variables
  selectedColumns: any[];
  columns: Array<any> = [
    { field: 'GroupName', header: 'Contact Group', name: 'GroupName', sort: 'asc', selected: true },
    { field: 'options', header: 'Options', name: 'options', selected: true }
  ];
  objectList: ContactGroup[];
  paginatedObjectList: any;
  itemsPerPage: number = 25;
  selectedObjects: any[];
  filteredObjectList: any;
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

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;

  constructor(
    private service: ContactGroupsService,
    private router: Router,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private storageManager: LocalStoreManager,
    private utilities: Utilities,
    private loader: LoaderService,
    private translate: TranslateService,
  ) {
    this.getContactGroups();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.selectedColumns = this.columns.filter(col => col.selected === true);
  }

  ngOnInit() {
  }

  public async getContactGroups(): Promise<void> {
    try {
      this.loader.show();

      const response = await this.service.getCompanyGroups().toPromise();

      this.contactGroupsModel = response;

      this.sharedService.setAdminSettingsTitle(response, "");

    //  this.contactGroupsModel.ContactGroups.shift();
      this.itemsPerPage = this.sharedService.itemsPerPage;
      this.objectList = this.contactGroupsModel.ContactGroups;
      this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
      this.filteredObjectList = this.objectList;
      this.length = this.objectList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);      

    } catch (error) {      
      this.toastr.error(this.translate.instant('langErrorWhileGettingCompanyGroup'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public changeFilter(config: any): void {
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

  public printList(): void {
    this.utilities.printList();
  }

  public closed(): void {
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

    localStorage.setItem('SelectedContactGroupsColumns', JSON.stringify(columns));
  }

  public visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }

    return false;
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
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

  public changePage(event): void {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }

  public onPageLengthChange(event): void {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  public viewGroupMembers(contactGroup: ContactGroup) {
    this.addEditContactGroupModal.show(ViewMode.View, contactGroup);
  }

  public deleteObject(contactGroup: ContactGroup) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Contact Group ${contactGroup.GroupName}?`;
    this.confirmationMessageHeader = `Delete Contact Group`;
    this.confirmationId = contactGroup.ContactGroupID;
    this.confirmationType = 'Delete';
    this.objectID = Number(contactGroup.ContactGroupID);
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDeleteObject(val);
        break;
    }
  }

  private async confirmDeleteObject(val: number) {
    try {
      const data = {
        ItemType: 'Contact',
        ItemID: val,
        Data: {}
      };

      const response = await this.service.deleteContactGroup(data).toPromise();

      if (response.Status === true) {
        this.getContactGroups();
        this.toastr.success(response.Message);
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDeleteCompanyGroup'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileDeleteCompanyGroup'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  addEditContactGroup(viewMode: ViewMode, contactGroup?: ContactGroup) {
    this.addEditContactGroupModal.show(viewMode, contactGroup);
  }

}
