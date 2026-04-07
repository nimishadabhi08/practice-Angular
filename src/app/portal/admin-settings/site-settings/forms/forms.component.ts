import { Component, HostBinding, OnInit, Inject, ViewEncapsulation, ViewChild, ChangeDetectorRef, ElementRef, AfterViewChecked } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../../../login/login.model';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import { faUnlock, faLock } from '@fortawesome/pro-light-svg-icons';
import { KEYS } from '../../../../services/keys';
import { FormsService } from './forms.service';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from '../../../../services/utilities';
import { Subscription } from 'rxjs';
import { AppConfig } from '../../../../app.config';
import { ToastrService } from 'ngx-toastr';
import { CurrentCompanyService } from '../../../../services/current-company.service';
import { SharedService } from '../../../../shared/shared.service';
import { CookieService } from 'ngx-cookie-service';
import { AddEditFormComponent } from './add-edit-form/add-edit-form.component';
import { DateFormatService } from '../../../../services/date-format.service';
import { ImportFormsComponent } from '../../../../shared/import-forms/import-forms.component';
import { TranslateService } from '@ngx-translate/core';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { timer } from 'rxjs';
import { LoaderService } from '../../../../components/loader/loader.service';
declare let moment: any;


@Component({
  selector: 'app-forms',
  styleUrls: ['../../../portal.style.scss'],
  templateUrl: './forms.template.html',
  encapsulation: ViewEncapsulation.None
})

export class FormsComponent implements OnInit, AfterViewChecked {
  moment = moment;
  @HostBinding('class') classes = 'login-page app';
  @ViewChild('addEditFormModal', { static: true }) public addEditFormModal: AddEditFormComponent;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('importFormsModal', { static: true }) importFormsModal: ImportFormsComponent;

  private paramsSub: Subscription;
  allowFormList: boolean = false;
  user = new User();
  formList: any;
  formResponse: any;
  filteredFormList: any;
  paginatedFormList: any;
  loading: boolean = false;
  optionHTML = 'Manage';
  rowsF: Array<any> = [];
  columnsF: Array<any> = [
    { field: 'formname', header: 'Form', name: 'formname', sort: 'asc', selected: true, langKey: "langForm" },
    { field: 'formtype', header: 'Type', name: 'formtype', selected: true, langKey: "langType" },
    { field: 'description', header: 'Description', name: 'description', selected: true, langKey: "langDescription" },
    { field: 'ClientName', header: 'Company', name: 'ClientName', selected: true, langKey: "langCompany" },
    { field: 'count', header: 'Count', name: 'count', selected: false, langKey: "langCount" },
    { field: 'Public', header: 'Public', name: 'Public', selected: false, langKey: "langPublic" },
    { field: 'deleted', header: 'Disabled', name: 'deleted', selected: false, langKey: "langDisabled" },
    { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" },
  ];
  perPageListF: any = [10, 25, 50, 100];
  pageF: number = 1;
  itemsPerPageF: number = 10;
  maxSizeF: number = 5;
  numPagesF: number = 1;
  lengthF: number = 0;
  configF: any = {
    paging: true,
    sorting: { columns: this.columnsF },
    filtering: { filterString: '' },
    className: ['forms-table', 'table-striped', 'table-bordered']
  };

  startPageF: number = 0;
  selectedColumnsF: any = [];
  colsF: any[];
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
  hideDescription: boolean = false;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;

  public publicURL: string;
  language: string = "en"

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
    private toastr: ToastrService,
    private currentCompanyService: CurrentCompanyService,
    private sharedService: SharedService,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
  ) {
    this.getDateTimeFormat();
    this.queryprms = '';
    this.config = config.getConfig();
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.cookieService.check('SelectedFormColumns')) {
      this.columnsF = JSON.parse(this.cookieService.get('SelectedFormColumns'));
    }

    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }


    this.paramsSub = route.params.subscribe(params => {
      this.formTypeID = params['id'] ? params['id'] : 0;
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
        this.columnsF = this.columnsF.filter(x => x.field != 'ClientName');
      }

      this.paramsSub = this.route.queryParams
        // tslint:disable-next-line: no-shadowed-variable
        .subscribe(params => {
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
          this.getFormsList();
          this.hideDescription = localStorage.getItem('hideHelp') ? true : false
        });
    });
    if (localStorage.getItem('SelectedFormColumns')) {
      this.colsF = JSON.parse(localStorage.getItem('SelectedFormColumns'));
      if (GlobalConstants.clientId)
        this.colsF = this.colsF.filter(x => x.field != 'ClientName');
    } else
      this.colsF = this.columnsF;

    this.el = el;

    this.itemsPerPageF = sharedService.itemsPerPage;

    this.prepareColumns();
  }

  iconHTML = (icon = 'fi flaticon-note') => '<i class=\'fa ' + icon + '\'></i> ';

  hideHelp() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideDescription = true
            localStorage.setItem('hideHelp', 'true');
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

  getFormsList() {
    this.loader.show();
    if (this.dataTable) {
      if (!this.dataTable.sortField) {
        this.formsService.getFormsList(this.ClientID, this.queryprms)
          .subscribe(response => {
            this.sharedService.setAdminSettingsTitle(response, this.translate.instant('langForms'));
            this.formResponse = response;
            this.getPublicURL(this.formResponse.PublicFormOptionDisplay);
            this.formList = response.dataGrid;
            this.formList.map((col) => {
              if (col.count == null || col.count == undefined) col.count = 0;
              col.count = col.count + ' Filled';
              col.type = this.iconHTML(col.itemImage) + (col.formname ? col.formname : '');
              col.optionHTML = this.optionHTML;
            });
            this.paginatedFormList = this.formList.slice(0, this.itemsPerPageF);
            this.filteredFormList = this.formList;
            this.lengthF = parseInt(this.formList.length);
            this.numPagesF = (this.lengthF % this.itemsPerPageF) == 0
              ? (this.lengthF / this.itemsPerPageF)
              : (Math.floor((this.lengthF / this.itemsPerPageF)) + 1);
            if (this.formTypeID) {
              document.getElementById('forms').scrollIntoView({ behavior: 'smooth', block: 'end', inline: 'start' });
            }
            this.loader.hide();
            this.cdref.detectChanges();

          }, error => {
            this.loader.hide();
            throw error;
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

  ngOnInit(): void {
    this.selectedColumnsF = this.colsF.filter(col => col.selected === true);
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this.cdref.detectChanges();
  }

  public changePage(event, isFormList) {
    this.pageF = event.page + 1;
    this.startPageF = event.first;
    const end = (event.first + +event.rows);
    this.paginatedFormList = this.filteredFormList.slice(event.first, end);
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredFormList = Object.assign([], this.filteredFormList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredFormList = Object.assign([], this.filteredFormList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }
    this.paginatedFormList = this.filteredFormList.slice(0, this.itemsPerPageF);
    this.lengthF = parseInt(this.filteredFormList.length);
    this.pageF = 1;
    this.numPagesF = (this.lengthF % this.itemsPerPageF) == 0
      ? (this.lengthF / this.itemsPerPageF)
      : (Math.floor((this.lengthF / this.itemsPerPageF)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any, isFormList) {
    try {
      this.filteredFormList = this.utilities.searchCombined(config, this.formList);
      this.paginatedFormList = this.filteredFormList.slice(0, this.itemsPerPageF);
      this.pageF = 1;
      this.lengthF = this.filteredFormList.length;
      this.numPagesF = (this.lengthF % this.itemsPerPageF) == 0
        ? (this.lengthF / this.itemsPerPageF)
        : (Math.floor((this.lengthF / this.itemsPerPageF)) + 1);
    } catch (err) {
      throw err;
    }
  }

  public onChangeTableF(config: any, page: any = { page: this.pageF, itemsPerPage: this.itemsPerPageF }): any {
    if (config.filtering) {
      Object.assign(this.configF.filtering, config.filtering);
    }

    if (config.sorting) {
      Object.assign(this.configF.sorting, config.sorting);
    }
  }

  onPageLengthChangeF(event) {
    this.itemsPerPageF = event.currentTarget.value;
    this.paginatedFormList = this.filteredFormList.slice(0, this.itemsPerPageF);
    this.numPagesF = (this.lengthF % this.itemsPerPageF) == 0
      ? (this.lengthF / this.itemsPerPageF)
      : (Math.floor((this.lengthF / this.itemsPerPageF)) + 1);
    this.pageF = 1;
  }

  visibility(field: string): boolean {
    const hasfield = this.selectedColumnsF.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }
    return false;

  }

  closed(val) {
    this.selectedColumnsF.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumnsF);
    const onlyInA = this.columnsF.filter(this.utilities.comparer(this.selectedColumnsF));
    const onlyInB = this.selectedColumnsF.filter(this.utilities.comparer(this.columnsF));

    const result = onlyInA.concat(onlyInB);
    result.filter(x => {
      if (x.selected) x.selected = false;
      columns.push(x);
    });

    localStorage.setItem('SelectedFormColumns', JSON.stringify(columns));
    this.saveSelectedColumns(columns, 'Form');

    const dateNow = new Date();
    dateNow.setDate(dateNow.getDate() + 365);
    this.cookieService.set('SelectedFormColumns', JSON.stringify(columns), dateNow);
  }

  saveSelectedColumns(columns, type) {
    this.sharedService.setColumns(type, columns)
      .subscribe(response => {
        if (response && response.status != "success") {
          this.toastr.error(this.translate.instant('langUnableSaveColumns'), this.translate.instant('langSomethingWentWrong'));
        }
      }, (error) => {
        console.log("Error: ", error)
      })
  }

  printList(val) {
    let thead;
    let tbody;
    if (val) {
      thead = $('#tableF table thead').html();
      tbody = $('#tableF table tbody:last').html();
    } else {
      thead = $('#tableFI table thead').html();
      tbody = $('#tableFI table tbody:last').html();
    }
    const table = '<table><thead>' + thead + '</thead><tbody>' + tbody + '</tbody></table>';
    this.utilities.printList(table);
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

  type(record) {
    if (!this.IsCountEmpty(record.count))
      this.router.navigate([`/app/forms/${record.formid}`]);
    else
      this.toastr.info(this.translate.instant('langNotAnyFilledForm'));
  }

  getType(record) {
    this.router.navigate([`/app/forms/${record.FormID}`]);
  }

  private IsCountEmpty(count: string): boolean {
    if (count.includes('0'))
      return true;

    return false;
  }

  //onCompanyClick(data) {
  //  if (data.ClientID) {
  //    if (data.ClientName) {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID, data.ClientName);
  //      this.router.navigate([`/app/companies/${data.ClientID}`]);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID).subscribe(() => {
  //        this.router.navigate([`/app/companies/${data.ClientID}`]);
  //      });
  //    }
  //  }
  //}

  exportSchema(Item, ItemID) {
    // window.location.href = `${this.config.rootURL}/portal3/ajax-updates/?rID=ExportSchema&Output=File&Item=${Item}&ID=${ItemID}`;
    // Depending on user preference, it could be opened in a new tab.
    window.open(`${this.config.rootURL}/portal3/ajax-updates/?rID=ExportSchema&Output=File&Item=${Item}&ID=${ItemID}`, '_blank');
  }
  addEditForm(record?) {
    if (record) {
      const clientId = record.ClientID ? record.ClientID : this.ClientID;
      this.addEditFormModal.show(clientId.toString(), 'Edit', record.formid.toString());
    } else {
      this.addEditFormModal.show(this.ClientID.toString(), 'Add', null);
    }
  }

  fillOutform(record) {
    this.router.navigate([`/app/add-form/${record.formid}/${record.formtypeid}`]);
  }

  confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeleteForm': this.confirmDeleteForm(id);
        break;
    }
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }


  deleteForm(record) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Form ${record.formname}?`;
    this.confirmationMessageHeader = `Delete Form`;
    this.confirmationId = record.formid.toString();
    this.confirmationType = 'DeleteForm';
    this.objectID = record.formid;
  }

  private confirmDeleteForm(id: string) {
    this.formsService.deleteForm(Number(id), this.ClientID).subscribe(response => {
      if (response && response.Status === 'Success') {
        this.getFormsList();
        this.toastr.success(this.translate.instant('langFormDeletedSuccess'));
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
          this.toastr.error(this.translate.instant('langFormDeletingError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langFormDeletingError'));
      throw error;
    });
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  importForms() {
    this.importFormsModal.show();
  }

  onImportForm(response: any) {
    this.getFormsList();
    this.importFormsModal.close();
  }

  onImportedForm(response: any) {
    const clientId = this.ClientID;
    if (response)
     this.addEditFormModal.show(clientId.toString(), 'Edit', response.FormID.toString());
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

  private prepareColumns() {
    this.columnsF.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.colsF.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });
  }

}
