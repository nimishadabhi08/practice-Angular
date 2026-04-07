import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Utilities } from '../../../../services/utilities';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-pw',
  templateUrl: './pw.component.html',
  styleUrls: ['./pw.component.scss']
})
export class PwComponent implements OnInit {
  @ViewChild('PWModal', { static: true }) public modal: ModalDirective;
  @ViewChild('filter') filter: ElementRef;
  public PW: any;
  public PWdataGrid: any[] = [];

  isShowModal: boolean = true;

  filterList: any;
  public paginatedList: any[] = [];
  public page: number = 1;
  public numPages: number = 1;
  perPageList: any = [10, 25, 50, 100, 500, 1000];
  public itemsPerPage: number = 25;
  length: number = 0;
  startPage: number = 0;
  config: any = {
    paging: true,
    filtering: { filterString: '' },
    className: ['contact-table', 'table-striped', 'table-bordered']
  };

  constructor(private _router: Router,
    private translate: TranslateService,
    protected utilities: Utilities) { }

  ngOnInit() {
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedList = this.filterList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedList = this.filterList.slice(event.first, end);
  }

  public show(PW: any, isShowModal: boolean = true): void {
    this.isShowModal = isShowModal;
    this.PW = PW;
    this.paginatedList = [];
    this.page = 1;
    this.numPages = 1;
    this.itemsPerPage = 25;
    this.length = 0;
    this.startPage = 0;

    //this.PWdataGrid = [];
    //this.PW.dataGrid.forEach((item) => {
    //  var tempArray = [];
    //  if (this.PWdataGrid.length > 0) {
    //    var isDataThereIndex = this.PWdataGrid.findIndex((obj) => obj.DeviceName == item.DeviceName &&
    //      obj.DeviceHostName == item.DeviceHostName && obj.ClientName == item.ClientName);
    //    if (isDataThereIndex != -1) {
    //      this.PWdataGrid[isDataThereIndex]['list'].push(item);
    //    } else {
    //      tempArray.push(item);
    //      this.PWdataGrid.push({
    //        'DeviceName': item.DeviceName,
    //        'DeviceHostName': item.DeviceHostName,
    //        'ClientName': item.ClientName,
    //        'list': tempArray
    //      });
    //    }

    //  }
    //  else {
    //    tempArray.push(item);
    //    this.PWdataGrid.push({
    //      'DeviceName': item.DeviceName,
    //      'DeviceHostName': item.DeviceHostName,
    //      'ClientName': item.ClientName,
    //      'list': tempArray
    //    });
    //  }
    //});

    this.PW.dataGrid.forEach((item) => {
      item.groupItem = item.DeviceName + "-" + item.DeviceHostName + "-" + item.ClientName;
    });

    this.paginatedList = this.PW.dataGrid.slice(0, this.itemsPerPage);
    this.filterList = this.PW.dataGrid;
    this.length = parseInt(this.PW.dataGrid.length);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);

    if (this.config.filtering.filterString) {
      this.filter.nativeElement.value = this.config.filtering.filterString;
      this.changeFilter(this.config);
    }

    if (isShowModal)
      this.modal.show();
  }

  private handlePaging(originalArray: any[]): any[] {
    const length = originalArray.length;
    this.numPages = (length % this.itemsPerPage) == 0
      ? (length / this.itemsPerPage)
      : (Math.floor((length / this.itemsPerPage)) + 1);

    return originalArray.slice(0, this.itemsPerPage);
  }

  public close(): void {
    this.modal.hide();
    this._router.navigate(['app/reports/advanced-search']);
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filterList = this.utilities.searchCombined(config, this.PW.dataGrid);
      this.paginatedList = this.filterList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filterList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelectorAll('p-table')[1] as HTMLElement);
  }

  exportTableToCSV() {
    Swal.fire({
      title: this.translate.instant('langSelectExportOption'),
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonText: 'Export All',
      denyButtonText: `Export Only Visible`,
    }).then((result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
        var exportData = [];
        this.PW.dataGrid.forEach((item) => {
          var exportItem = {};
          exportItem[this.translate.instant('langSelectExportOption')] = item.SoftwareID;
          exportItem[this.translate.instant('langClientName')] = item.ClientName;
          exportItem[this.translate.instant('langDeviceName')] = item.DeviceName;
          exportItem[this.translate.instant('langHostName')] = item.Hostname;
          exportItem[this.translate.instant('langName')] = item.Name;
          exportItem[this.translate.instant('langVendor')] = item.Vendor;
          exportItem[this.translate.instant('langVersion')] = item.Version;
          exportItem[this.translate.instant('langProc')] = item.Proc;
          exportItem[this.translate.instant('langInstallDate')] = item.InstallDate;
          exportData.push(exportItem);
        });
        this.utilities.exportDataToCsv('pw.csv', exportData);
      } else if (result.isDenied) {
        this.utilities.convertTabletoCSV(jQuery("#pwReport").find("tr"), 'pw.csv');
      }
    })
    //
  }
}
