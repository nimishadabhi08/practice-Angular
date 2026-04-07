import { Component, HostBinding, OnInit, ViewEncapsulation, ViewChild, ChangeDetectorRef, ElementRef, Injector, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { FormsService } from './forms.service';
import { AddEditFormModal } from './add-edit-form-instance/add-edit-forms.component';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { Subscription } from 'rxjs';
import { AppConfig } from '../../app.config';
import { CurrentCompanyService } from '../../services/current-company.service';
import { CookieService } from 'ngx-cookie-service';
import { FormInstanceItem } from './models/form-instance-item.model';
import { TranslateService } from '@ngx-translate/core';
import { DateFormatService } from '../../services/date-format.service';
import { concatMap } from 'rxjs/operators';
import { FormTemplateDatagridItem } from '../../shared/models/form-template-datagrid-item';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { ColumnTypesEnum, formInstancesColumns } from '../utils/datagrid-columns';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
declare let moment: any;
import { isEmpty } from 'lodash';

@Component({
  selector: 'app-forms',
  styleUrls: ['../portal.style.scss'],
  templateUrl: './forms.template.html',
  encapsulation: ViewEncapsulation.None
})

export class FormsComponent extends PortalListingBase implements OnInit, AfterViewInit {
  moment = moment;
  @HostBinding('class') classes = 'login-page app';

  @ViewChild('addEditFormInstanceModal', { static: true }) addEditFormInstanceModal: AddEditFormModal;
  @ViewChild('dataTableFI', { static: true }) dataTableFI: Table;
  @ViewChild('paginatorFI', { static: true }) paginatorFI: Paginator;
  @ViewChild('filter') filter: ElementRef;
  private paramsSub: Subscription;
  allowFormList: boolean = true;
  user = new User();
  formInstanceResponse: any;
  formInstanceList: any;
  filteredFormInstanceList: any;
  paginatedFormInstanceList: any;
  optionHTML = 'Manage';
  optionHTMLFI = 'Manage';

  perPageListFI: any = [10, 25, 50, 100];
  rowsFI: Array<any> = [];
  columnsFI: Array<any> = formInstancesColumns;
  pageFI: number = 1;
  itemsPerPageFI: number = 10;
  maxSizeFI: number = 5;
  numPagesFI: number = 1;
  lengthFI: number = 0;
  configFI: any = {
    paging: true,
    sorting: { columns: this.columnsFI },
    filtering: { filterString: '' },
    className: ['forms-table', 'table-striped', 'table-bordered']
  };
  startPageFI: number = 0;
  selectedColumnsFI: any = [];
  queryprms: any;
  ClientID: number = 0;
  formTypeID: number = 0;
  current_user: any;
  el: ElementRef;
  config: any;

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  baseURL: string = "";
  hideDescription: boolean = false;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;


  publicFormOptionDisplay: boolean = false;

  public publicURL: string;

  language: string = "en";

  public formTemplates: Array<FormTemplateDatagridItem>;
  public formTypeName: string;
  itemsPerPageSelection: any;
  lastItemsPerPage: any;
  sortData: any;
  hidePortalObjectListOptionsColumn: boolean;
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected formsService: FormsService,
    private cookieService: CookieService,
    protected utilities: Utilities,
    el: ElementRef,
    config: AppConfig,
    private currentCompanyService: CurrentCompanyService,
    private _dateFormatService: DateFormatService,
    private sidebarService: SidebarService,
    public injector: Injector) {
    super(injector);
    this.sharedService.setTitle('Form List')
    this.getDateTimeFormat();
    this.queryprms = '';
    this.config = config.getConfig();
    this.baseURL = this.config.rootURL;
    // this.route.queryParams.subscribe(params => {
    //   //this.paramList = params as loginParam;
    // })
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);


    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    this.paramsSub = route.params.subscribe(params => {
      this.formTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.FORM_TYPE_ID, `${this.formTypeID}`)
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
        this.columnsFI = this.columnsFI.filter(x => x.field != 'clientname');

      }


      this.paramsSub = this.route.queryParams
        // tslint:disable-next-line: no-shadowed-variable
        .subscribe(params => {
          if (params.Search) {
            this.configFI.filtering.filterString = params.Search
          }
          if (params.ClientID) {
            this.ClientID = Number(params.ClientID);
            this.currentCompanyService.setCurrentCompany(params.ClientID).subscribe(res => {
              this.sidebarService.getLeftMenu(this.ClientID);
            });
          }
          if (params.Expire) {
            this.queryprms = `${'&Expire='}${params['Expire']}`;
          }
          if (params.O) {
            this.queryprms = `${'&O='}${params['O']}`;
          }
          if (params.New) {
            this.queryprms = `${'&New='}${params['New']}`;
          }
          if (params.Scoreboard) {
            this.queryprms += `&Scoreboard=${params['Scoreboard']}`;
          }
          if (params.Query) {
            this.queryprms += `&Query=${params['Query']}`;
          }
          if (params.Date) {
            this.queryprms += `&date=${params['Date']}`;
            this.queryprms += `&FollowUp=1`;
          }
          if (params.FollowUp) {
            this.queryprms += `&FollowUp=1`;
          }
          if (params.UserID) {
            this.queryprms += `&userid=${params['UserID']}`;
          }

          this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
          this.getFormInstanceList();
        });

    });

    this.el = el;
    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Form);
    this.prepareColumns();

    this.itemsPerPageFI = this.sharedService.itemsPerPage;


    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columnsFI.splice(-1, 1);
    }
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumnsFI);
  }

  iconHTML = (icon = 'fi flaticon-note') => '<i class=\'fa ' + icon + '\'></i> ';


  getFormInstanceList() {
    this.hideCompayColumnIfClientID();
    if (this.dataTableFI && !this.advanceFilterLoad) {
      if (!this.dataTableFI.sortField && isEmpty(this.dataTableFI.filters)) {
        this.loader.show();

        this.sharedService.getFormInstanceList(this.formTypeID, this.ClientID, this.queryprms).subscribe(response => { 
          if (response) {
            if (response && response.AccessDenied == true) {
              var accessDeniedHtml = "<p class='mb-0'>" + response.Message + "</p>";

              if (response.AccessErrorAdminNotes)
                accessDeniedHtml += "<p class='mb-0 mt-1'>" + response.AccessErrorAdminNotes + "</p>"

              this.toastr.error(accessDeniedHtml,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
              this.loader.hide();
              return;
            }

            if (response.length <= 0 && (this.current_user.DisabledFeatures && this.current_user.DisabledFeatures.includes('Forms'))) {
              this.toastr.error(this.translate.instant('langAccessDenied'), '', { enableHtml: true, timeOut: 5000, });
              this.loader.hide();
              return;
            }

            response.dataGrid.map(x => {
              if (x.UserName) {
                x.fn = x.UserName;
              }
              else
                x.fn = x.fn + " " + x.ln;

              if (x.email) {
                x.UserEmail = x.email;
              }
            });

            this.formInstanceResponse = response;
            // if (!this.formTypeID) {
            //   this.formTypes = this.utilities.groupBy(this.formInstanceResponse.dataGrid, (item) => item.FormID );
            // }

            this.formTypeName = this.formTypeID && this.formInstanceResponse.dataGrid.length > 0
              ? this.formInstanceResponse.dataGrid[0].formname
              : '';

            this.publicURL = (this.current_user && this.current_user.PublicURLForms) ? this.current_user.PublicURLForms : null;
            this.formInstanceList = response.dataGrid;
            this.formInstanceList.map((col) => {
              if (col.count == null || col.count == undefined) col.count = 0;
              col.full = (col.fn ? col.fn : '') + ' ' + (col.ln ? col.ln : '');
              col.type = this.iconHTML(col.itemImage) + (col.formname ? col.formname : '');
              col.optionHTML = this.optionHTMLFI;
            });

            this.formInstanceList = this.sortDefault(this.selectedColumnsFI, this.formInstanceList);

            // Set items per page and selection based on the response
            const { itemsPerPage, itemsPerPageSelection } = this.parseDefaultItemsPerPage(response);
            this.itemsPerPageFI = itemsPerPage;
            this.itemsPerPageSelection = itemsPerPageSelection;
            this.lastItemsPerPage = itemsPerPage;

            // In case selection does not exist, add the option to the itemsPerPage
            // This case shouldn't happen, but if it does we can support showing any value here.
            if (this.perPageListFI.find(p => p.toString() === this.itemsPerPageSelection) === undefined) {
              this.perPageListFI.push(this.itemsPerPageFI);
            }

            this.paginatedFormInstanceList = this.formInstanceList.slice(0, this.itemsPerPageFI);
            this.filteredFormInstanceList = this.formInstanceList;
            this.lengthFI = parseInt(this.formInstanceList.length);
            this.numPagesFI = (this.lengthFI % this.itemsPerPageFI) == 0
              ? (this.lengthFI / this.itemsPerPageFI)
              : (Math.floor((this.lengthFI / this.itemsPerPageFI)) + 1);

            if (this.configFI.filtering.filterString) {
              this.filter.nativeElement.value = this.configFI.filtering.filterString;
              this.changeFilter(this.configFI);
            }
          }



          if (this.sortData) {
            this.dataTableFI.sortField = this.sortData['field'];
            this.dataTableFI.sortOrder = this.sortData['sortType'] == 'Asc' ? 1 : -1;
            this.changeSortFI();
          }

          this.loader.hide();
          this.cdref.detectChanges();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
      }
    }
  }

  private getPublicURL(displayPublic: boolean) {
    if (!displayPublic) {
      return;
    }

    this.sharedService.getPublicURL('Form').subscribe(response => {
      if (response.Success === false) {
        this.toastr.error(response.Message);
      } else if (response.Success === true) {
        this.publicURL = response.URL;
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingPublicFormsError'));
      throw error;
    });
  }

  hideHelp() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideDescription = true
            localStorage.setItem('hideHelp', 'true')
          } else {
            this.hideDescription = false;
            localStorage.removeItem('hideHelp')
          }
        }
      })
  }

  ngOnInit(): void {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this.selectedColumnsFI = this.columnsFI.filter(col => col.selected === true);
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'Form Instance') {
      this.getFormInstanceList();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }

    this.cdref.detectChanges();
  }

  public changePage(event, isFormList) {
    this.pageFI = event.page + 1;
    this.startPageFI = event.first;
    const end = (event.first + +event.rows);
    this.paginatedFormInstanceList = this.filteredFormInstanceList.slice(event.first, end);
  }

  public changeSortFI(event?): any {
    this.advanceFilterLoad = false;
    if (this.dataTableFI.sortField) {
      if (this.dataTableFI.sortOrder === 1) {
        this.saveSortColumn(this.dataTableFI.sortField, 'Asc', ColumnTypesEnum.Form, this.sortData);
        if (this.dataTableFI.sortField == "modifieddate") {
          this.filteredFormInstanceList = Object.assign([], this.filteredFormInstanceList.sort(this.compareModifiedDateAsc));
        } else {
          this.filteredFormInstanceList = Object.assign([], this.filteredFormInstanceList.sort((previous: any, current: any) => {
            if (previous[this.dataTableFI.sortField] < current[this.dataTableFI.sortField]) {
              return -1;
            } else if (previous[this.dataTableFI.sortField] > current[this.dataTableFI.sortField]) {
              return 1;
            } else
              return 0;
          }));
        }
      } else if (this.dataTableFI.sortOrder === -1) {
        this.saveSortColumn(this.dataTableFI.sortField, 'DESC', ColumnTypesEnum.Form, this.sortData);
        if (this.dataTableFI.sortField == "modifieddate") {
          this.filteredFormInstanceList = Object.assign([], this.filteredFormInstanceList.sort(this.compareModifiedDateDesc));
        } else {
          this.filteredFormInstanceList = Object.assign([], this.filteredFormInstanceList.sort((previous: any, current: any) => {
            if (previous[this.dataTableFI.sortField] < current[this.dataTableFI.sortField]) {
              return 1;
            } else if (previous[this.dataTableFI.sortField] > current[this.dataTableFI.sortField]) {
              return -1;
            } else
              return 0;
          }));
        }
      }
    }
    this.paginatedFormInstanceList = this.filteredFormInstanceList.slice(0, this.itemsPerPageFI);
    this.lengthFI = parseInt(this.filteredFormInstanceList.length);
    this.pageFI = 1;
    this.numPagesFI = (this.lengthFI % this.itemsPerPageFI) == 0
      ? (this.lengthFI / this.itemsPerPageFI)
      : (Math.floor((this.lengthFI / this.itemsPerPageFI)) + 1);
    this.loader.hide();
  }


  public onChangeTableFI(config: any, page: any = { page: this.pageFI, itemsPerPage: this.itemsPerPageFI }): any {
    if (config.filtering) {
      Object.assign(this.configFI.filtering, config.filtering);
    }

    if (config.sorting) {
      Object.assign(this.configFI.sorting, config.sorting);
    }
  }

  async onPageLengthChangeFI(event) {
    const value = event.currentTarget.value;
    // Save setting
    const response = await this.saveDefaultItemsPerPage(value, ObjectType.FormInstance);
    if (response === false) {
      this.itemsPerPageFI = this.lastItemsPerPage;
      this.itemsPerPageSelection = this.lastItemsPerPage;
      return;
    }

    this.lastItemsPerPage = value;
    this.itemsPerPageSelection = value;

    // Parse current selection
    if (this.itemsPerPageSelection === 'All') {
      this.itemsPerPageFI = this.formInstanceList.length;
    }
    else {
      try {
        this.itemsPerPageFI = parseInt(this.itemsPerPageSelection);
      }
      catch (err) {
        console.error('Error while setting page length: ' + err);
        this.itemsPerPageFI = 25;
      }
    }

    this.paginatedFormInstanceList = this.filteredFormInstanceList.slice(0, this.itemsPerPageFI);
    this.numPagesFI = (this.lengthFI % this.itemsPerPageFI) == 0
      ? (this.lengthFI / this.itemsPerPageFI)
      : (Math.floor((this.lengthFI / this.itemsPerPageFI)) + 1);
    this.pageFI = 1;
  }

  public onCellClick(data: any): any {
    const record = {
      formID: data.FormInstanceID,
      clientID: data.ClientID,
      page: 'list',
      ID: data.FormID
    };
    this.addEditFormInstanceModal.show(record);
  }

  visibilityFI(field: string): boolean {
    const hasfield = this.selectedColumnsFI.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }
    return false;

  }

  closed(val) {
    this.selectedColumnsFI.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumnsFI);
    this.saveColumns(ColumnTypesEnum.FormInstance, columns);
  }

  printList(val) {
    let thead;
    let tbody;
    if (val) {
      this.utilities.printListFromDatagrid(document.getElementById('tableF'));
    } else {
      this.utilities.printListFromDatagrid(document.getElementById('tableFI'));
    }
  }

  exportTableToCSV(val) {
    if (val) {
      const rows = document.querySelectorAll('#tableF tr');
      this.utilities.convertTabletoCSV(rows, 'Forms.csv');
    } else {
      const rows = document.querySelectorAll('#tableFI tr');
      this.utilities.convertTabletoCSV(rows, 'FormInstance.csv');
    }
  }


  public navigateToFormType(formTemplate: FormTemplateDatagridItem) {
    this.router.navigate([`/app/forms/${formTemplate.formid}`]);
  }

  type(record) {
    if (!this.IsCountEmpty(record.count))
      this.router.navigate([`/app/forms/${record.formid}`]);
    else
      this.toastr.info(this.translate.instant('langNotAnyFilledForm'));
  }

  private IsCountEmpty(count: string): boolean {
    if (count.includes('0'))
      return true;

    return false;
  }

  //onCompanyClick(data, event) {
  //  this.stopPropagation(event);

  //  if (data.ClientID) {
  //    if (data.clientname) {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID, data.clientname);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID).subscribe(() => {
  //      });
  //    }
  //  }
  //}


  private prepareColumns() {
    this.columnsFI.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columnsFI = this.restoreSavedColumns(ColumnTypesEnum.FormInstance, this.columnsFI);
    this.selectedColumnsFI = this.columnsFI.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumnsFI);
  }

  exportSchema(Item, ItemID) {
    // window.location.href = `${this.config.rootURL}/portal3/ajax-updates/?rID=ExportSchema&Output=File&Item=${Item}&ID=${ItemID}`;
    window.open(`${this.config.rootURL}/portal3/ajax-updates/?rID=ExportSchema&Output=File&Item=${Item}&ID=${ItemID}`, '_blank');
  }

  getEditLink(record) {
    if (record.ClientID) {
      return ['/app/forms/' + (record.ClientID ? record.ClientID : 0) + '/' + record.FormInstanceID];
    }
    else
      return ['/app/forms/0/' + record.FormInstanceID];
  }

  detail(event, record) {
    if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
      if (record.ClientID) {
        if (record.clientname) {
          this.currentCompanyService.setCurrentCompany(record.ClientID, record.clientname);
          this.router.navigate(['app/forms/' + (record.ClientID ? record.ClientID : 0) + '/' + record.FormInstanceID]);
        } else {
          this.currentCompanyService.setCurrentCompany(record.ClientID).subscribe(() => {
            this.router.navigate(['app/forms/' + (record.ClientID ? record.ClientID : 0) + '/' + record.FormInstanceID]);
          });
        }
      } else {
        if (record.FormInstanceID) {
          this.router.navigate(['app/forms/0/' + record.FormInstanceID]);
        }
      }
    }
  }

  fillOutform(record) {
    this.router.navigate([`/app/add-form/${record.formid}/${record.formtypeid}`]);
  }

  public deleteFormInstance(record: FormInstanceItem) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Form Instance ${record.Name}?`;
    this.confirmationMessageHeader = `Delete Form Instance`;
    this.confirmationId = record.FormInstanceID.toString();
    this.confirmationType = 'DeleteFormInstance';
    this.objectID = record.FormInstanceID;
  }

  confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeleteFormInstance': this.confirmDeleteFormInstance(id);
        break;
    }
  }

  private confirmDeleteFormInstance(id: string) {
    this.sharedService.deleteObject(Number(id), this.ClientID, 'FormInstance').subscribe(response => {
      if (response && response.Status === 'Success') {
        this.getFormInstanceList();
        this.toastr.success(this.translate.instant('langFormInstanceDeleteSuccess'));
        this.closeConfirmation();
      } else {
        if (response.Error) {
          this.toastr.error(response.Error,
            '', {
            enableHtml: true,
            timeOut: 5000,
          });
        }
        else
          this.toastr.error(this.translate.instant('langFormInstanceDeleteError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langFormInstanceDeleteError'));
      throw error;
    });
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }


  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  addForm() {
    this.router.navigate(['/app/add-form']);
  }

  importForm() {
    const clientId = GlobalConstants.clientId || '';
    window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Forms&ClientID=${clientId}&RDM=379123`, '_blank');
  }
  addFormInstance() {
    this.router.navigate(['/app/add-form']);
  }

  public copyLink(url: string): void {
    if (!this.utilities.copyToClipboard(url)) {
      this.toastr.error(this.translate.instant('langLinkCopiedError'));
    } else {
      this.toastr.success(this.translate.instant('langLinkCopied'));
    }
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  public changeFilter(config: any): void {
    this.configFI = config;

    try {
      this.filteredFormInstanceList = this.utilities.searchCombined(config, this.formInstanceList);
      this.paginatedFormInstanceList = this.filteredFormInstanceList.slice(0, this.itemsPerPageFI);
      this.pageFI = 1;
      this.lengthFI = this.filteredFormInstanceList.length;
      this.numPagesFI = (this.lengthFI % this.itemsPerPageFI) == 0
        ? (this.lengthFI / this.itemsPerPageFI)
        : (Math.floor((this.lengthFI / this.itemsPerPageFI)) + 1);
    } catch (err) {
      throw err;
    }
  }

  onColumnReorder(event: any) {
    const orderedColumns = event.columns;
    // Update order property in columns
    for (let order = 0; order < orderedColumns.length; order++) {
      const element = orderedColumns[order];
      element.order = order + 1;
    }

    // Save into database
    this.selectedColumnsFI = orderedColumns;
    this.saveColumns(ColumnTypesEnum.FormInstance, this.selectedColumnsFI);

    // Reorder columns
    this.reorderColumns(this.selectedColumnsFI);
  }


  compareModifiedDateAsc(a, b) {
    // nulls sort after anything else
    if (a.modifieddate == undefined || a.modifieddate == null || a.modifieddate === "") {
      return -1;
    }
    else if (b.modifieddate == undefined || b.modifieddate == null || b.modifieddate === "") {
      return 1;
    }
    else {
      let aDate = new Date(a.modifieddate);
      let bDate = new Date(b.modifieddate);
      return aDate.getTime() - bDate.getTime()
    }
  }


  compareModifiedDateDesc(a, b) {
    if (a.modifieddate == undefined || a.modifieddate == null || a.modifieddate === "") {
      return 1;
    }
    else if (b.modifieddate == undefined || b.modifieddate == null || b.modifieddate === "") {
      return -1;
    }
    else {
      let aDate = new Date(a.modifieddate);
      let bDate = new Date(b.modifieddate);
      return bDate.getTime() - aDate.getTime()
    }
  }
  onFilter(event, dt) {
    try {
      this.filteredFormInstanceList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.formInstanceList);
      this.paginatedFormInstanceList = this.filteredFormInstanceList.slice(0, this.itemsPerPageFI);
      this.advanceFilterLoad = true;
      this.pageFI = 1;
      this.lengthFI = this.filteredFormInstanceList.length;
      this.numPagesFI = (this.lengthFI % this.itemsPerPageFI) == 0
        ? (this.lengthFI / this.itemsPerPageFI)
        : (Math.floor((this.lengthFI / this.itemsPerPageFI)) + 1);
    } catch (err) {
      throw err;
    }
  }

  hideCompayColumnIfClientID() {
    if (this.columnsFI && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = this.columnsFI.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        this.columnsFI[companyFieldIndex].selected = false
    }

    if (formInstancesColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = formInstancesColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        formInstancesColumns[companyFieldIndex].selected = false
    }
  }
}
