import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { finalize, take } from 'rxjs/operators';
import { SharedService } from '../../shared/shared.service';
import { Utilities } from '../../services/utilities';
import { TemplateFieldModel } from './models/template-field.model';
import { TemplateFieldService } from './template-fields.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { DetailsTemplateFieldComponent } from './details-template-field/details-template-field.component';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-template-fields',
  templateUrl: './template-fields.component.html',
  styleUrls: ['./template-fields.component.scss']
})
export class TemplateFieldsComponent implements OnInit {
  @ViewChild('detailsTemplateField', { static: true }) detailsTemplateField: DetailsTemplateFieldComponent;

  cols: any[];
  columns: Array<any> = [
    { field: 'sectionname', header: 'Section', name: 'sectionname', sort: 'asc', selected: true, langKey: "langSection" },
    { field: 'name', header: 'Field', name: 'name', selected: true, langKey: "langField" },
    { field: 'completed', header: 'Reviewed', name: 'completed', selected: true, langKey: "langReviewed" },
    { field: 'missing', header: 'Missing', name: 'missing', selected: true, langKey: "langMissing" },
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
    className: ['account-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any[];
  templateFields: TemplateFieldModel[];
  selectedTemplateFields: TemplateFieldModel[];
  hideDescription: boolean;
  response: any[];
  currentUser: any;

  clientId: string | number;
  templateId: string | number;

  paginatedList: any[];
  filteredList: any[];

  constructor(
    private utilities: Utilities,
    private activatedRoute: ActivatedRoute,
    private service: TemplateFieldService,
    private sharedService: SharedService,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    private router: Router,
    private loader: LoaderService,
    private translate: TranslateService,
  ) { }

  ngOnInit() {
    const params = this.activatedRoute.snapshot.queryParams;
    for (const key of Object.keys(params)) {
      if (key === 'TemplateID') {
        this.templateId = params[key];
      }
      if (key === 'ClientID') {
        this.clientId = params[key];
      }
    }

    this.currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.getSavedColumnsFromStorage();

    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
  }

  getSavedColumnsFromStorage() {
    if (localStorage.getItem('SelectedTemplateFieldColumns')) {
      this.cols = JSON.parse(localStorage.getItem('SelectedTemplateFieldColumns'));
    } else {
      this.cols = this.columns;
    }
  }

  getList() {
    this.loader.show();

    this.service.getTemplateFieldsList(this.templateId, this.clientId).pipe(
      take(1),
      finalize(() => this.loader.hide()),
    ).subscribe(response => {
      this.templateFields = response;
      this.selectedColumns = this.cols.filter(col => col.selected === true);

      this.paginatedList = this.templateFields.slice(0, this.itemsPerPage);
      this.filteredList = this.templateFields;
      this.length = this.templateFields.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    },
    (err) => {
      console.log(err);
      this.toastr.error(this.translate.instant('langTemplateFieldsError'));
    });
  }

  visibility(field: string): boolean {
    if (!this.selectedColumns) {
      return false;
    }

    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }
    return false;
  }

  onCopyToClipboard(event) {

  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedList = this.filteredList.slice(event.first, end);
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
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
    localStorage.setItem('SelectedAccountsColumns', JSON.stringify(columns));
    this.saveSelectedColumns(columns);
  }

  saveSelectedColumns(columns) {
    this.sharedService.setColumns('Accounts', columns)
      .subscribe(response => {
        if (response && response.status != "success") {
          this.toastr.error(this.translate.instant('langUnableSaveColumns'), this.translate.instant('langSomethingWentWrong'));
        }
      }, (error) => {
        console.log("Error: ", error);
      })
  }

  onRowClick(record: TemplateFieldModel) {
    this.detailsTemplateField.show(record);
  }

  public changeFilter(config: any) {
    this.config = config;

    try {
      this.filteredList = this.utilities.searchCombined(config, this.templateFields);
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
}
