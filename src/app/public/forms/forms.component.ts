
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
  selector: 'app-public-forms',
  templateUrl: './forms.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class FormsComponent implements OnInit {


  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('filter') filter: ElementRef;


  portalObjectListResponse: any = null;
  isPublicPasswordRequired: boolean = false;

  rows: Array<any> = [];
  columns: Array<any> = [
    { field: 'formname', header: 'Form', name: 'formname', sort: 'asc', selected: true, langKey: "langForm" },
    { field: 'formtype', header: 'Type', name: 'formtype', selected: true, langKey: "langType" },
    { field: 'description', header: 'Description', name: 'description', selected: true, langKey: "langDescription" }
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

  filteredFormList: any;
  paginatedFormList: any;
  kbResposne: any;
  formList: any;
  loading: boolean;

  constructor(config: AppConfig,
    private storageManager: LocalStoreManager,
    el: ElementRef,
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

      const response = await this.service.getPublicObjectList("Form").toPromise();

      this.portalObjectListResponse = response;

      if (response.Success === false) {
        if (response.hasOwnProperty("GlobalPublicPassword")) {
          this.loading = false;
          if (response.GlobalPublicPassword.Display === true) {
            // Show Global Public Password Component
            this.isPublicPasswordRequired = true;
          }
          else {
            this.isPublicPasswordRequired = false;
          }
        }
      }
      else {
        this.isPublicPasswordRequired = false;
        this.kbResposne = response;
        this.formList = response.dataGrid;
        this.formList.map((col) => {
          col.InOut = col.InOut == null ? true : col.InOut;
        });

        this.paginatedFormList = this.formList.slice(0, this.itemsPerPage);
        this.filteredFormList = this.formList;
        this.length = parseInt(this.formList.length);
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);

        if (this.config.filtering.filterString) {
          this.filter.nativeElement.value = this.config.filtering.filterString;
          this.changeFilter(this.config);
        }

        this.loading = false;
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
      this.filteredFormList = this.utilities.searchCombined(config, this.formList);
      this.paginatedFormList = this.filteredFormList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredFormList.length;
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
    this.paginatedFormList = this.paginatedFormList.slice(0, this.itemsPerPage);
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
    return ["/public/forms/add-form"];
  }

  getQueryStrings(record) {
    var data = Helpers.getParameterByName('Data', record.PublicLink);
    return { Permalink: GlobalConstants.public.permalink, Data: data }

  }

  public stopPropagation(event) {
    event.stopPropagation();
  }
}
