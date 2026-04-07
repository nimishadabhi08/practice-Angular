import { Component, OnInit, ViewEncapsulation, ViewChild, AfterContentChecked, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { FileRepositoriesService } from './service/file-repositories.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { FileRepositoriesResponseModel, FileRepository } from './models/response/file-repositories.model';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { AddEditFileRepositoryModal } from './add-edit-file-repository/add-edit-file-repository.component';
import { Table } from 'primeng/table';
import { Utilities } from '../../../../services/utilities';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { SharedService } from '../../../../shared/shared.service';
import { SidebarService } from '../../../../layout/sidebar/sidebar.service';

@Component({
  selector: 'app-file-repositories',
  templateUrl: './file-repositories.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class FileRepositoriesComponent implements OnInit, AfterViewChecked {
  @ViewChild('addEditFileRepositoryModal', { static: true }) addEditFileRepositoryModal: AddEditFileRepositoryModal;
  @ViewChild('dataTable', { static: true }) dataTable: Table;

  current_user: any;
  fileRepositoriesResponse: FileRepositoriesResponseModel;

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;

  columns: Array<any> = [
    { field: 'Name', header: 'Name', name: 'Name', sort: 'asc', selected: true, langKey: "langName" },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription" },
    { field: 'Path', header: 'Path', name: 'Path', selected: true, langKey: "langPath" },
    { field: 'AccountName', header: 'Account', name: 'AccountName', selected: true, langKey: "langAccount" },
    { field: 'AccessLevel', header: 'Access Level', name: 'AccessLevel', selected: true, langKey: "langAccessLevel" },
    { field: 'ClientName', header: 'Client', name: 'ClientName', selected: true, langKey: "langClient" },
    { field: 'ShareType', header: 'Type', name: 'ShareType', selected: true, langKey: "langType" },
    { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
  ];
  perPageList: any = [10, 25, 50, 100];
  page: number = 1;
  itemsPerPage: number = 10;
  maxSize: number = 5;
  numPages: number = 1;
  length: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['file-repositories-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any[];

  list: any[];
  paginatedList: any[];
  filteredList: any[];

  // General
  hideHelp: boolean = true;

  constructor(
    private service: FileRepositoriesService,
    private router: Router,
    private toastr: ToastrService,
    private _sharedService : SharedService,
    private storageManager: LocalStoreManager,
    private utilities: Utilities,
    private cdref: ChangeDetectorRef,
    private loader: LoaderService,
    private translate: TranslateService,
    private sidebarService: SidebarService
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.getFileRepositories();
  }

  ngAfterViewChecked(): void {
    this.hideHelp = localStorage.getItem('hideHelp') ? true : false;
    this.cdref.detectChanges();
  }

  ngAfterContentChecked(): void {

  }

  ngOnInit() {
    this.selectedColumns = this.columns.filter(col => col.selected === true);
  }

  public async getFileRepositories(force:boolean=false) {
    try {
      if (!this.fileRepositoriesResponse || force) {
        this.loader.show();
        this.fileRepositoriesResponse = await this.service.getFileRepositories().toPromise();

        this._sharedService.setAdminSettingsTitle(this.fileRepositoriesResponse, this.translate.instant('langFileRepositories'));

        // Fix options for account
        for (const a of this.fileRepositoriesResponse.AccountID.Options[0].RadioOptions as any) {
          a.Text = a.AccountName;
          a.Value = a.AccountID;
        }

        this.list = this.fileRepositoriesResponse.Repositories;
        this.paginatedList = this.list.slice(0, this.itemsPerPage);
        this.filteredList = this.list;
        this.length = this.list.length;
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);
        this.loader.hide()

        if (this.config.filtering.filterString) {
          this.changeFilter(this.config);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingFileRepositoriesError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  edit(fileRepository: FileRepository) {
    this.addEditFileRepositoryModal.show(this.fileRepositoriesResponse, fileRepository);
  }

  remove(fileRepository) {
    this.delete(fileRepository);
  }

  public delete(fileRepository: FileRepository) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete File Repository ${fileRepository.Name}?`;
    this.confirmationMessageHeader = `Delete ${fileRepository.Name}`;
    this.confirmationId = fileRepository.RepositoryID.toString();
    this.confirmationType = 'Delete';
    this.objectID = fileRepository.RepositoryID;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDelete(val);
        break;
    }
  }

  private async confirmDelete(id: string) {
    try {
      this.loader.show();
      const response = await this.service.delete(id).toPromise();

      if (response.Status === 'success') {
        this.fileRepositoriesResponse.Repositories =
          this.fileRepositoriesResponse.Repositories.filter(item => item.RepositoryID !== parseInt(id));
        this.list = this.fileRepositoriesResponse.Repositories;
        this.paginatedList = this.list.slice(0, this.itemsPerPage);
        this.filteredList = this.list;
        this.toastr.success(this.translate.instant('langFileRepositoriesDeleteSuccess'));
        this.sidebarService.manualUpdate.next(true);
      } else {
        this.toastr.error(this.translate.instant('langFileRepositoriesDeleteError'));
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langFileRepositoriesDeleteError'));
      throw error;
    } finally {
      this.closeConfirmation();
      this.loader.hide();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public changePage(event, config) {
    // let start = (page.page - 1) * page.itemsPerPage;
    // let end = page.itemsPerPage > -1 ? (start + page.itemsPerPage) : data.length;
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedList = this.filteredList.slice(event.first, end);
  }

  firstSortBy = (function () {
    function e(arg) {
      arg.thenSortBy = sort;
      return arg
    }

    function sort(y, x) {
      x = this;
      return e(function (a, b) {
        return x(a, b) || y(a, b)
      })
    }
    return e
  })();

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return -1;
            } else if (sortV1 > sortV2) {
              return 1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] ? v2['item'].toLowerCase() : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
        ));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return 1;
            } else if (sortV1 > sortV2) {
              return -1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortKb1 = v1['item'] ? v1['item'].toLowerCase() : '';
              const sortKb2 = v2['item'] ? v2['item'].toLowerCase() : '';
              if (sortKb1 < sortKb2) {
                return -1;
              } else if (sortKb1 > sortKb2) {
                return 1;
              } else
                return 0;
            })
        ));
      }
    }

    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.length = this.filteredList.length;
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }


  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredList = this.utilities.searchCombined(config, this.list);
      this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }


  public onChangeTable(config: any, page: any = { page: this.page, itemsPerPage: this.itemsPerPage }): any {
    if (config.filtering) {
      Object.assign(this.config.filtering, config.filtering);
    }

    if (config.sorting) {
      Object.assign(this.config.sorting, config.sorting);
    }
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  onCellClick(record) {
    this.addEditFileRepositoryModal.show(this.fileRepositoriesResponse, record);
  }

  visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }
    return false;
  }

  detail(event, record) {
    this.addEditFileRepositoryModal.show(this.fileRepositoriesResponse, record);
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  addFileRepository() {
    this.addEditFileRepositoryModal.show(this.fileRepositoriesResponse);
  }
}
