import { Component, OnInit, ViewEncapsulation, ViewChild, AfterViewChecked, ChangeDetectorRef, OnDestroy, ElementRef, AfterViewInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Utilities } from '../../../../services/utilities';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { Table } from 'primeng/table';
import { KEYS } from '../../../../services/keys';
import { UsersService } from './service/users.service';
import { UsersModel } from './models/users.model';
import { DataGrid } from './models/users.model';
import { SharedService } from '../../../../shared/shared.service';
import { AddEditUserModal } from './add-edit-user-modal/add-edit-user.component';
import { DateFormatService } from '../../../../services/date-format.service';
import { TranslateService } from '@ngx-translate/core';
import { ExecutedReportService } from '../../../../services/executed-report.service';
import { of, Subject } from 'rxjs';
import { concatMap, take, takeUntil } from 'rxjs/operators';
import { LoaderService } from '../../../../components/loader/loader.service';
import { ColumnTypesEnum, getColumnsByType, userColumns } from '../../../../portal/utils/datagrid-columns';
import { DeleteObjectModalComponent } from '../../../../shared/delete-object/delete-object.component';
import { Helpers } from '../../../../core/helpers/customHelpers';
import Swal from 'sweetalert2';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { Paginator } from 'primeng/paginator';

declare let moment: any;


@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class UsersComponent implements OnInit, AfterViewChecked, AfterViewInit, OnDestroy {
  @ViewChild('deleteObjectModalComponent', { static: true }) deleteObjectModalComponent: DeleteObjectModalComponent;
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  moment = moment;
  @ViewChild('addEditUserModal', { static: true }) addEditUserModal: AddEditUserModal;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('filterUser') filterUser: ElementRef;
  usersResponse: UsersModel;
  totalMinusDeletedUsers: number;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  /**
   * The actual user (from localStorage).
   */
  current_user: any;

  /**
   * The object list we're getting from the service.
   */
  objectList: any = [];

  // Table related variables.
  cols: any[];
  selectedColumns: any[];
  columns: Array<any> = userColumns;
  paginatedObjectList: any;
  itemsPerPage: number = 25;
  selectedObjects: any[];
  filteredObjectList: any;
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
  hideDescription: boolean = false;
  language: string = "en"
  reportName: string = '';

  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  paginationObj: any;
  constructor(
    private translate: TranslateService,
    private utilities: Utilities,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    private service: UsersService,
    private sharedService: SharedService,
    private _dateFormatService: DateFormatService,
    private cdRef: ChangeDetectorRef,
    private _executedReportService: ExecutedReportService,
    private loader: LoaderService,
    private cdref: ChangeDetectorRef
  ) {
    this.getDateTimeFormat();

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    const clientId = this.current_user.MyClientID;

    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }


    if (clientId) {
      this.ClientID = +clientId;
    }


    this.itemsPerPage = this.sharedService.itemsPerPage;

    if (localStorage.getItem('SelectedUsersColumns')) {
      this.cols = JSON.parse(localStorage.getItem('SelectedUsersColumns'));
    } else
      this.cols = this.columns;

    if (this.cols.length < this.columns.length) {
      // We have new columns in configuration. So let's add new columns
      this.columns.forEach((column) => {
        var exist = this.cols.filter(col => col.field === column.field);
        if (exist.length == 0)
          this.cols.push(column);
      });
    }

    this.selectedColumns = this.cols.filter(col => col.selected === true);
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false

    this.getObjects();

    this.prepareColumns();

    if (Helpers.getParameterByName('reportName') != null) {
      this.reportName = "- " + Helpers.getParameterByName('reportName');
    }
  }


  ngOnInit() {
    this.selectedColumns = this.columns.filter(col => col.selected === true);
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
    this._executedReportService.setReport(null);
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }


  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this.cdRef.detectChanges()
  }

  public async getObjects() {

    if (this.dataTable && !this.dataTable.sortField) {

      this.loader.show();
      this._executedReportService.getReportIfExist().pipe(
        takeUntil(this._ngUnsubscribe),
        concatMap((executedReport) => {
          if (executedReport) {
            const { result, response } = executedReport;
            // Set selected columns according to the response
            try {
              if (response && response.ResultColumns && response.ResultColumns.length > 0) {
                const resultColumns = JSON.parse(response.ResultColumns);
                if (resultColumns && resultColumns.length > 0) {
                  this.selectedColumns = resultColumns;
                }
                else {
                  // Add default columns if empty array is provided
                  this.selectedColumns = userColumns.filter(c => c.selected === true);
                }
                this.columns = this.selectedColumns;
              }
            }
            catch (err) {
              console.warn('Invalid structure received for selected columns: ' + err);
              console.warn('Providing default columns for report.');
              // Add default columns if empty array is provided
              this.selectedColumns = userColumns.filter(c => c.selected === true);
            }

            return of(result);
          } else {
            return this.service.getUsers();
          }
        })
      ).subscribe(response => {
        if (response) {
          this.sharedService.setAdminSettingsTitle(response, response.name + " " + this.reportName);
          this.usersResponse = response;
          this.totalMinusDeletedUsers = this.usersResponse.TotalUsers - this.usersResponse.DeletedUsers;

          this.objectList = this.sortDefault(this.selectedColumns, response.dataGrid);

          // Set items per page and selection based on the response
          const { itemsPerPage, itemsPerPageSelection } = this.parseDefaultItemsPerPage(response);
          this.itemsPerPage = itemsPerPage;
          this.itemsPerPageSelection = itemsPerPageSelection;
          this.lastItemsPerPage = itemsPerPage;

          // In case selection does not exist, add the option to the itemsPerPage
          // This case shouldn't happen, but if it does we can support showing any value here.
          if (this.perPageList.find(p => p.toString() === this.itemsPerPageSelection) === undefined) {
            this.perPageList.push(this.itemsPerPage);
          }

          this.selectedColumns = this.columns.filter(col => col.selected === true);
          this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
          this.filteredObjectList = this.objectList;
          this.length = parseInt(this.objectList.length);
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          if (this.config.filtering.filterString) {
            this.filterUser.nativeElement.value = this.config.filtering.filterString;
            this.changeFilter(this.config);
          }

          if (this.paginationObj) {
            this.itemsPerPage = Number(this.paginationObj.rows);
            this.paginator.changePage(this.paginationObj.page);
          }

          this.loader.hide();
          this.cdref.detectChanges();
        } else {
          this.objectList = [];
          this.paginatedObjectList = [];
          this.filteredObjectList = [];
          this.length = 0;
          this.numPages = 1;
        }

        this.loader.hide();
      }, error => {
        this.loader.hide();
        this.toastr.error(this.translate.instant('langGettingUserError'));
        throw error;
      });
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
    }
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  closed() {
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

    localStorage.setItem('SelectedUsersColumns', JSON.stringify(columns));
    this.saveSelectedColumns(columns);
  }

  saveSelectedColumns(columns) {
    this.sharedService.setColumns('Users', columns)
      .subscribe(response => {
        if (response && response.status != "success") {
          this.toastr.error(this.translate.instant('langUnableSaveColumns'), this.translate.instant('langSomethingWentWrong'));
        }
      }, (error) => {
        console.log("Error: ", error)
      })
  }


  changeSort(event): any {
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

  visibility(field: string): boolean {
    if (this.selectedColumns) {
      const hasfield = this.selectedColumns.filter(
        col => col.field === field);
      if (hasfield.length > 0) {
        return true;
      }
    }

    return false;
  }

  changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginationObj = {
      first: event.first,
      page: event.page,
      pageCount: event.pageCount,
      rows: event.rows,
    }

    if (this.filteredObjectList)
     this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }

  onPageLengthChange(event) {
    var value = event.currentTarget.value;
    var self = this;

    var timerInterval = null;

    var doProcess = function () {
      self.loader.show();
      setTimeout(async function () {
        await self.saveDefaultItemsPerPage(value, "User");

        if (value == "All")
          self.itemsPerPage = self.objectList.length;
        else
          self.itemsPerPage = value;
        self.paginatedObjectList = self.filteredObjectList.slice(0, self.itemsPerPage);
        self.numPages = (self.length % self.itemsPerPage) == 0
          ? (self.length / self.itemsPerPage)
          : (Math.floor((self.length / self.itemsPerPage)) + 1);
        self.page = 1;

        self.loader.hide();

        timerInterval = setInterval(function () {
          var rowCount = $('.ui-table-tbody tr').length;
          if (rowCount >= self.itemsPerPage) {
            clearInterval(timerInterval);
          }
        })
      }, 500)
    }

    if (value == "All") {
      Swal.fire({
        icon: 'info',
        html: 'You are trying to load <b>All</b> items which can affect the loading performance.',
        confirmButtonText: 'Ok',
      }).then((result) => {
        /* Read more about isConfirmed, isDenied below */
        if (result.isConfirmed) {
          doProcess();
        }
      })
    }
    else {
      doProcess();
    }
  }

  editObject(record) {
    this.addEditUserModal.show(record, this.paginationObj);
  }

  deleteObject(object: DataGrid) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete user ${object.username}?`;
    this.confirmationMessageHeader = `Delete User`;
    this.confirmationId = String(object.UserID);
    this.confirmationType = 'Delete';
    this.objectID = object.UserID;
    this.ClientID = this.ClientID;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDeleteObject(val);
        break;
    }
  }

  confirmDeleteObject(id: number) {
    if (id) {
      var self = this;
      var doRefresh = function () {
        self.objectList = self.objectList.filter(i => i.UserID != id);
        self.paginatedObjectList = self.objectList.slice(0, self.itemsPerPage);
        self.filteredObjectList = self.objectList;
        self.length = self.objectList.length;
        self.numPages = (self.length % self.itemsPerPage) == 0
          ? (self.length / self.itemsPerPage)
          : (Math.floor((self.length / self.itemsPerPage)) + 1);
      }

      this.service.deleteUser(id)
        .subscribe(res => {
          if (res.Status === 'success') {
            this.toastr.success(this.translate.instant('langUserDeletedSuccess'));
            doRefresh();
          } else if (res.Error && res.Status == 'failure' && res.Type == 'User') {
            this.deleteObjectModalComponent.show('UserDelete', '', res);
          }
          else if (res.Error) {
            this.toastr.show(res.Error,
              'Delete user', {
              enableHtml: true,
              closeButton: true,
              timeOut: 10000,
              positionClass: "toast-bottom-full-width",
            });

          } else {
            this.toastr.error(this.translate.instant('langUserDeletingError'));
          }

          this.closeConfirmation();

        }, error => {
          this.closeConfirmation();
          this.toastr.error(this.translate.instant('langUserDeletingError'));
        });
    } else {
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

  addUser() {
    this.addEditUserModal.show(null);
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Users.csv');
  }

  public async switchDisabled(record) {
    try {
      const data = {
        Data: {
          UserID: record.UserID
        }
      };

      const response = await this.service.switchDisabled(data).toPromise();

      if (response.Status === true) {
        this.paginatedObjectList.find(obj => obj.UserID == record.UserID).Disabled = !record.Disabled;
        this.toastr.success(response.Message);
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langEnablingDisablingUserError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langEnablingDisablingUserError'));
    }
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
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

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Users, this.columns);

    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  onColumnReorder(event: any) {
    const orderedColumns = event.columns;
    // Update order property in columns
    for (let order = 0; order < orderedColumns.length; order++) {
      const element = orderedColumns[order];
      element.order = order + 1;
    }

    // Save into database
    this.selectedColumns = orderedColumns;
    this.saveColumns(ColumnTypesEnum.Contacts, this.selectedColumns);

    this.columns = this.columns.sort((a, b) => {
      if (a.dorder > b.dorder) return 1;
      if (a.dorder < b.dorder) return -1;
      else return 0;
    });

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  /**
     * Saves the columns configuration into the database and in the localStorage.
     * 
     * @param type is the type of the object being saved
     * @param columns is the columns structure
     */
  saveColumns(type: ColumnTypesEnum, columns: any[]) {
    // We will need to save all the columns for the selected property
    // Obtain all the columns from the given type
    const defaultColumns = getColumnsByType(type);
    for (const c of defaultColumns) {
      // Find the column in the columns array passed (we assume this was generated by the p-multiSelect and 
      // every entry represents a selected column)
      const foundColumn = columns.find(cs => cs.field === c.field);
      // When found, update the default columns.
      // This way we ensure that if a column is repeated in the array for any reason, we still
      // we save it only one time.
      if (foundColumn) {
        c.selected = foundColumn.selected;
        c.order = foundColumn.order;
      }
      // If not found, we assume this is not selected and should be passed it as is with the selected
      // property updated accordinly.
      else {
        c.selected = false;
      }
    }

    this.reorderColumns(defaultColumns);

    // Save the columns with the updated order
    this.sharedService.setColumns(type, defaultColumns)
      .subscribe(response => {
        if (response && response.status != "success") {
          this.toastr.error(this.translate.instant('langUnableSaveColumns'), this.translate.instant('langSomethingWentWrong'));
        }
        else {
          // Update column order on current_user configuration object
          try {
            const userStr = localStorage.getItem(KEYS.CURRENT_USER);
            if (userStr) {
              const user = JSON.parse(userStr);

              // Save the columns structure again in localStorage
              user[`SelectedColumns${type}`] = JSON.stringify(defaultColumns);
              localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
            }
          }
          catch (error) {
            console.log("Error: ", error);
          }
        }
      }, (error) => {
        console.log("Error: ", error)
      })
  }

  /**
   * Restore the columns state from the login response.
   * 
   * @param type is the type of the object being retrieved
   * @param columns is the columns structure to be modified
   * @return an ordered version of the columns structure by the order property
   */
  restoreSavedColumns(type: string, columns: any[]) {
    let orderedColumns = columns;

    try {
      const userStr = localStorage.getItem(KEYS.CURRENT_USER);
      if (userStr) {
        const user = JSON.parse(userStr);
        const userColumns = user[`SelectedColumns${type}`];
        // Ensure that user columns from the given type exist before parsing
        if (userColumns) {
          const savedColumns = JSON.parse(userColumns);
          for (const c of columns) {
            // Find and update column from the saved
            const column = savedColumns.find(col => c.field === col.field);
            if (column) {
              if (column.order !== undefined && column.order !== null) {
                c.order = column.order;
              }
              if (column.selected !== undefined && column.selected !== null) {
                c.selected = column.selected;
              }
            }
            else {
              c.selected = false;
            }
          }
        }

        // Sort by order property
        orderedColumns = columns.sort((a, b) => {
          if (a.order > b.order) return 1;
          if (a.order < b.order) return -1;
          else return 0;
        });
      }
    }
    catch (error) {
      console.log("Error: ", error);
    }

    return orderedColumns;
  }

  /**
   * Reorder by the order property of the columns array.
   * It will change in place the value of the passed columns.
   * 
   * @param columns the structure to reorder
   */
  reorderColumns(columns: { order: number }[]) {
    columns = columns.sort((a, b) => {
      if (a.order > b.order) return 1;
      if (a.order < b.order) return -1;
      else return 0;
    });
  }

  /**
   * Orders an array by the two first columns of the selectedColumns array.
   * 
   * @param selectedColumns is the array of selected columns
   * @param array is the array to be sorted
   * @returns the array sorted
   */
  public sortDefault(selectedColumns, array) {
    let orderedArray = [...array];
    // Assuming selectedColumns array is ordered
    if (selectedColumns) {
      const cols = selectedColumns.slice(0, 3);

      if (cols[2] && cols[2].field)
        orderedArray = this.sortByProperty(orderedArray, cols[2].field);
      if (cols[1] && cols[1].field)
        orderedArray = this.sortByProperty(orderedArray, cols[1].field);
      if (cols[0] && cols[0].field)
        orderedArray = this.sortByProperty(orderedArray, cols[0].field);
    }

    return orderedArray;
  }

  /**
   * Performs sorting using a given prop.
   * 
   * @param arr is the array to sort
   * @param prop is the property name to extract the value from
   * @param direction is the direction of the ordering function
   * @returns the ordered array
   */
  public sortByProperty(arr, prop, direction: 'asc' | 'desc' = 'asc') {
    return arr.sort((a, b) => {
      const a1 = a[prop] ? a[prop].toString().toLowerCase() : '';
      const b1 = b[prop] ? b[prop].toString().toLowerCase() : '';

      if (direction === 'asc') {
        if (a1 > b1) return 1;
        else if (a1 < b1) return -1;
        else return 0;
      }
      else if (direction === 'desc') {
        if (a1 < b1) return 1;
        else if (a1 > b1) return -1;
        else return 0;
      }
      else {
        if (a1 > b1) return 1;
        else if (a1 < b1) return -1;
        else return 0;
      }
    });
  }

  /**
   * Parses the default items per page to set into the datagrid. 
   * 
   * @param response is the endpoint response for this datagrid
   * @returns an object containing the items per page and the selection.
   */
  public parseDefaultItemsPerPage(response: any): { itemsPerPage, itemsPerPageSelection } {
    let itemsPerPage = 0;
    let itemsPerPageSelection = '';

    // Set default items per page based on the response
    if (response.DefaultItemsPerPage) {
      if (response.DefaultItemsPerPage === -1 || response.DefaultItemsPerPage === '-1') {
        itemsPerPage = response.dataGrid.length;
        itemsPerPageSelection = 'All';
      }
      else {
        try {
          const items = parseInt(response.DefaultItemsPerPage);
          itemsPerPage = items;
        }
        catch (err) {
          // Set default if errors out
          itemsPerPage = 25;
        }
        itemsPerPageSelection = itemsPerPage.toString();
      }
    }
    else {
      // In case the property does not exist, set the default selection to 25
      itemsPerPage = 25;
      itemsPerPageSelection = itemsPerPage.toString();
    }

    return {
      itemsPerPage,
      itemsPerPageSelection,
    };
  }

  public onChangeColumns(selectedColumns) {
    this.reorderColumns(selectedColumns);
  }

  /**
   * Saves the default items per page for the given datagrid type.
   * This will subscribe to an observable that will make the request.
   * 
   * @param defaultItems is the default items per page
   * @param itemType is the item type to be modified
   * @param notifyUser indicates if the user should be notified of the success of this (failure always be notified)
   */
  public async saveDefaultItemsPerPage(defaultItems: string, itemType: string, notifyUser: boolean = false) {
    let items = 0;

    if (defaultItems === 'All') {
      items = -1;
    }
    else {
      try {
        items = parseInt(defaultItems);
      }
      catch (err) {
        console.error('Error while setting default items per page: ' + err);
        return false;
      }
    }

    try {
      const res = await this.sharedService.saveDefaultItemsPerPage(items, itemType)
        .pipe(take(1))
        .toPromise();

      if (res.Success !== true && res.Message) {
        this.toastr.error(res.Message);
      }
      else if (res.Success === true && notifyUser === true) {
        this.toastr.success(this.translate.instant('langSuccessfullySavedDefaultItemsPerPage'));
      }

      return true;
    }
    catch (err) {
      console.error(err);
      return false;
    }
  }

  changePaginationPage(event) {
    this.paginationObj = event;
  }
}
