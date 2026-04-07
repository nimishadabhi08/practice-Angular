
import {
  Component,
  OnInit, ViewChild, ElementRef, ChangeDetectorRef, Injector, ViewEncapsulation
} from '@angular/core';

import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Utilities } from '../../services/utilities';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PublicService } from '../public.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AppConfig } from '../../app.config';
import { SharedService } from '../../shared/shared.service';
import { Helpers } from '../../core/helpers/customHelpers';

@Component({
  selector: 'app-public-kbs',
  templateUrl: './kbList.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class KBListComponent implements OnInit {


  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('filter') filter: ElementRef;


  portalObjectListResponse: any = null;
  isPublicPasswordRequired: boolean = false;

  rows: Array<any> = [];
  columns: Array<any> = [
    { field: 'KBCategoryName', header: 'Category', name: 'KBCategoryName', sort: 'asc', selected: true, langKey: "langCategory" },
    { field: 'KBSubcategoryName', header: 'Subcategory', name: 'KBSubcategoryName', selected: true, langKey: "langSubcategory" },
    { field: 'kbname', header: 'KB Name', name: 'kbname', selected: true, langKey: "langKBName" },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: false, langKey: "langCompany" },
    { field: 'description', header: 'Description', name: 'description', selected: true, langKey: "langDescription" },
    { field: 'ModifiedBy', header: 'Modified By', name: 'ModifiedBy', selected: false, langKey: "langModifiedBy" },
    { field: 'modifieddate', header: 'Modified Date', name: 'modifieddate', selected: false, langKey: "langModifiedDate" }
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
    className: ['kb-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any = [];
  cols: any[];

  filteredKBList: any;
  paginatedKBList: any;
  kbResposne: any;
  kbList: any;
  loading: boolean;

  constructor(config: AppConfig,
    private _router: Router,
    private cdref: ChangeDetectorRef,
    protected utilities: Utilities,
    private service: PublicService,
    private toastr: ToastrService,
    private translate: TranslateService,
    private sharedService: SharedService,
    private route: ActivatedRoute) {

    this.cols = this.columns;

    this.prepareColumns();

    this.itemsPerPage = this.sharedService.itemsPerPage;

    this.getPortalObjectList();
  }

  ngOnInit() {
    this.selectedColumns = this.cols.filter(col => col.selected === true);
  }

  public async getPortalObjectList() {
    try {

      this.loading = true;

      const response = await this.service.getPublicObjectList("KB").toPromise();

      this.portalObjectListResponse = response;

      if (response.Success === false) {
        if (response.hasOwnProperty("GlobalPublicPassword")) {
          this.loading = false;
          this.isPublicPasswordRequired = true;
        }
      }
      else {
        this.isPublicPasswordRequired = false;
        this.kbResposne = response;
        this.kbList = response.dataGrid;

        this.kbList.map((col) => {
          col.inout = col.inout == null ? true : col.inout;
          col.FileName = col.Filename;
        });

        this.paginatedKBList = this.kbList.slice(0, this.itemsPerPage);
        this.filteredKBList = this.kbList;
        this.length = parseInt(this.kbList.length);
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);

        if (this.config.filtering.filterString) {
          this.filter.nativeElement.value = this.config.filtering.filterString;
          this.changeFilter(this.config);
        }

        this.cdref.detectChanges();

        this.loading = false;

        console.log(this.paginatedKBList);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingPublicKBsError'));
      throw error;
    } finally {
      this.loading = false;
    }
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

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredKBList = this.utilities.searchCombined(config, this.kbList);
      this.paginatedKBList = this.filteredKBList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredKBList.length;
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
  public changePage(event, config) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedKBList = this.filteredKBList.slice(event.first, end);
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedKBList = this.filteredKBList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }
    return false;

  }

  detail($event, record) {
    this._router.navigate(this.getDetailLink(record), { queryParams: this.getQueryStrings(record) });
  }

  getDetailLink(record) {
    return ["/public/kbs/details"];
  }

  getQueryStrings(record) {
    var data = Helpers.getParameterByName('Data', record.PublicLink);
    return { Permalink: GlobalConstants.public.permalink, Data: data }

  }

  public stopPropagation(event) {
    event.stopPropagation();
  }
}
