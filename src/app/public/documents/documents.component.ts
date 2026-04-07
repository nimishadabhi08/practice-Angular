
import {
  Component,
  OnInit, ViewChild, ElementRef, ChangeDetectorRef, Injector, ViewEncapsulation
} from '@angular/core';

import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Utilities } from '../../services/utilities';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { CurrentCompanyService } from '../../services/current-company.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PortalListingBase } from '../../portal/base-classes/portal-listing-base';
import { BsModalService } from 'ngx-bootstrap/modal';
import { PublicService } from '../public.service';
import { finalize, take } from 'rxjs/operators';
import { timer } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AppConfig } from '../../app.config';
import { SharedService } from '../../shared/shared.service';
import { Helpers } from '../../core/helpers/customHelpers';

@Component({
  selector: 'app-public-documents',
  templateUrl: './documents.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class DocumentComponent implements OnInit {


  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('filter') filter: ElementRef;


  portalObjectListResponse: any = null;
  isPublicPasswordRequired: boolean = false;

  rows: Array<any> = [];
  columns: Array<any> = [
    { field: 'DocumentType', header: 'Type', name: 'DocumentType', sort: 'asc', selected: true, langKey: "langType" },
    { field: 'DocName', header: 'Document', name: 'DocName', selected: true, langKey: "langDocument" },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany" },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription" },
    { field: 'ModifiedBy', header: 'Modified By', name: 'ModifiedBy', selected: false, langKey: "langModifiedBy" },
    { field: 'Modifieddate', header: 'Modified Date', name: 'Modifieddate', selected: false, langKey: "langModifiedDate" },
    { field: 'classification', header: 'Classification', name: 'classification', selected: true, langKey: "langClassification" }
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
    className: ['document-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any = [];
  cols: any[];

  filteredDocumentList: any;
  paginatedDocumentList: any;
  deviceResponse: any;
  deviceList: any;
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

  public async getPortalObjectList(isSubmit = false) {
    try {

      this.loading = true;

      const response = await this.service.getPublicObjectList("Document").toPromise();

      this.portalObjectListResponse = response;

      if (response.Success === false) {
        if (response.hasOwnProperty("GlobalPublicPassword")) {
          this.loading = false;
          this.isPublicPasswordRequired = true;
          if (isSubmit)
            this.toastr.error(response.Message);
        }
      }
      else {
        this.isPublicPasswordRequired = false;
        this.deviceResponse = response;
        this.deviceList = response.dataGrid;

        this.deviceList.map((col) => {
          col.InOut = col.InOut == null ? true : col.InOut;

        });

        this.paginatedDocumentList = this.deviceList.slice(0, this.itemsPerPage);
        this.filteredDocumentList = this.deviceList;
        this.length = parseInt(this.deviceList.length);
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);

        if (this.config.filtering.filterString) {
          this.filter.nativeElement.value = this.config.filtering.filterString;
          this.changeFilter(this.config);
        }

        this.cdref.detectChanges();

        this.loading = false;

        console.log(this.paginatedDocumentList);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingPublicDocError'));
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
      this.filteredDocumentList = this.utilities.searchCombined(config, this.deviceList);
      this.paginatedDocumentList = this.filteredDocumentList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredDocumentList.length;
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
    this.paginatedDocumentList = this.filteredDocumentList.slice(0, this.itemsPerPage);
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
    return ["/public/documents/details"];
  }

  getQueryStrings(record) {
    var data = Helpers.getParameterByName('Data', record.PublicLink);
    return { Permalink: GlobalConstants.public.permalink, Data: data }

  }

  public stopPropagation(event) {
    event.stopPropagation();
  }
}
