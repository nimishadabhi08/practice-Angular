
import {
  Component,
  OnInit, ViewChild, ElementRef, ChangeDetectorRef, Injector, AfterViewInit
} from '@angular/core';

import { VMWareVMsService } from './vmwarevms.service';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { DateFormatService } from '../../services/date-format.service';
import { Utilities } from '../../services/utilities';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { CurrentCompanyService } from '../../services/current-company.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PortalListingBase } from '../../portal/base-classes/portal-listing-base';
import { BsModalService } from 'ngx-bootstrap/modal';
import { DevicesService } from '../../portal/devices/devices.service';
import { finalize, take } from 'rxjs/operators';
import { timer } from 'rxjs';
import { VmListingComponent } from '../../portal/devices/vm-listing/vm-listing.component';
import { VMType } from '../../shared/models/enums/vm-type.enum';
import { VMWareType } from '../../shared/models/enums/vmware-types.enum';
import { VmDetailsModal } from '../../shared/vm-details-modal/vm-details-modal.component';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import { ColumnTypesEnum, vmwareVmsColumns } from '../../portal/utils/datagrid-columns';
import Swal from 'sweetalert2';

@Component({
  selector: 'vmware-vms',
  templateUrl: './vmwarevms.component.html',
  styleUrls: ['./vmwarevms.component.scss']
})
export class VMWareVMsComponent extends PortalListingBase implements OnInit, AfterViewInit {
  vmWareVMsResponse: any;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild(VmListingComponent, { static: true }) vmListing: VmListingComponent;
  @ViewChild(VmDetailsModal, { static: true }) vmDetails: VmDetailsModal;

  vmWareVmsList: any;

  hideDescription: boolean = false;

  filteredList: any;
  paginatedList: any;
  ClientID = 0;
  optionHTML = 'Manage';
  $navbar: any;
  rows: Array<any> = [];
  cols: any[];
  columns: Array<any> = vmwareVmsColumns;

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
  el: ElementRef;
  queryprms: any;
  current_user: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  isPrintLables: boolean = false;
  isPrintError: boolean = false;
  canAddCredentialColumn: boolean = false;
  vmType = VMType;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;
  private _dateFormatService: DateFormatService;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;

  constructor(
    private translate: TranslateService,
    private cdref: ChangeDetectorRef,
    private service: VMWareVMsService,
    private storageManager: LocalStoreManager,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    el: ElementRef,
    private modalService: BsModalService,
    protected devicesService: DevicesService,
    private vmwareVmsService: VMWareVMsService,
    public injector: Injector) {
      super(injector);
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    const clientId = GlobalConstants.clientId;
    if (clientId) {
      this.ClientID = +clientId;
    }

    this.el = el;
    this.prepareColumns();
    this.itemsPerPage = this.sharedService.itemsPerPage;

    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    this.getVMWareVms();
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  ngOnInit() {
    this.selectedColumns = this.columns.filter(col => col.selected === true);
  }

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

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.VMWareVMs, this.columns);
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }
  // Get SMTP Logs List
  private getVMWareVms() {
    this.loader.show();
    this.service.getVMWareVMs(this.ClientID).subscribe(response => {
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
      this.loader.hide();
      this.vmWareVMsResponse = response;
      this.vmWareVmsList = response.dataGrid;

      this.vmWareVmsList = this.sortDefault(this.selectedColumns, this.vmWareVmsList);

      // Set items per page and selection based on the response
      const { itemsPerPage, itemsPerPageSelection } = this.parseDefaultItemsPerPage(response);
      this.itemsPerPage = itemsPerPage;
      this.itemsPerPageSelection = itemsPerPageSelection;
      this.lastItemsPerPage = itemsPerPage;

      if (this.paginator)
        this.paginator.changePage(0);

      // In case selection does not exist, add the option to the itemsPerPage
      // This case shouldn't happen, but if it does we can support showing any value here.
      if (this.perPageList.find(p => p.toString() === this.itemsPerPageSelection) === undefined) {
        this.perPageList.push(this.itemsPerPage);
      }

      this.paginatedList = this.vmWareVmsList.slice(0, this.itemsPerPage);
      this.filteredList = this.vmWareVmsList;
      this.length = parseInt(this.vmWareVmsList.length);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
    this.cdref.detectChanges();
    }, error => {
      this.loader.hide();
      throw error;
    });
  }

  visibility(field: string): boolean {
    const hasField = this.selectedColumns.filter(col => col.field === field);
    if (hasField.length > 0) {
      return true;
    }
    return false;
  }

  firstSortBy = (function() {
    function e(arg) {
      arg.thenSortBy = sort;
      return arg
    }

    function sort(y, x) {
      x = this;
      return e(function(a, b) {
        return x(a, b) || y(a, b)
      })
    }
    return e
  })();

  public changeSortList(event): any {
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function(v1, v2) {
            let sortV1:any,sortV2:any;
            if(typeof(v1[sortField]) == 'number'){
              sortV1 = v1[sortField] ? v1[sortField] : 0;
            }else if(typeof(v1[sortField]) == 'string'){
              sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            }else if(typeof(v1[sortField]) == 'boolean'){
              sortV1 = v1[sortField] ? v1[sortField]:false;
            }
            if(typeof(v2[sortField]) == 'number'){
              sortV2 = v2[sortField] ? v2[sortField] : 0;
            }else if(typeof(v2[sortField]) == 'string'){
              sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            }else if(typeof(v2[sortField]) == 'boolean'){
              sortV2 = v2[sortField] ? v2[sortField]:false;
            }
            if(typeof(sortV1) =='number' || typeof(sortV1) =='string'){
              if (sortV1 < sortV2) {
                return -1;
              } else if (sortV1 > sortV2) {
                return 1;
              } else
                return 0;
            }else if(typeof(sortV1) =='boolean'){
              if (sortV1 && sortV2) {
                return 1;
              } else if (sortV1 || sortV2) {
                return -1;
              } else{
                return 0;
              }
            }
          })
          .thenSortBy(function(v1, v2) {
            let sortItem1:any,sortItem2:any;
            if(typeof(v1['item']) == 'number'){
              sortItem1 = v1['item'] ? v1['item'] : 0;
            }else if(typeof(v1['item']) == 'string'){
              sortItem1 = v1['item'] ? v1['item'].toLowerCase() : '';
            }else if(typeof(v1['item']) == 'boolean'){
              sortItem1 = v1['item'] ? v1['item'] : false;
            }
            if(typeof(v2['item']) == 'number'){
              sortItem2 = v2['item'] ? v2['item'] : 0;
            }else if(typeof(v2['item']) == 'string'){
              sortItem2 = v2['item'] ? v2['item'].toLowerCase() : '';
            }else if(typeof(v2['item']) == 'boolean'){
              sortItem2 = v2['item'] ? v2['item'] : false;
            }
            if(typeof(sortItem1) =='number' || typeof(sortItem1) =='string'){
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            }else if(typeof(sortItem1) =='boolean'){
              if (sortItem1 && sortItem2) {
                return 1;
              } else if (sortItem1 || sortItem2) {
                return -1;
              } else{
                return 0;
              }
            }
          })
        ));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function(v1, v2) {
            let sortV1:any,sortV2:any;
            if(typeof(v1[sortField]) == 'number'){
              sortV1 = v1[sortField] ? v1[sortField] : 0;
            }else if(typeof(v1[sortField]) == 'string'){
              sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            } if(typeof(v1[sortField]) == 'boolean'){
              sortV1 = v1[sortField] ? v1[sortField]:false;
            }
            if(typeof(v2[sortField]) == 'number'){
              sortV2 = v2[sortField] ? v2[sortField] : 0;
            }else if(typeof(v2[sortField]) == 'string'){
              sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            }else if(typeof(v2[sortField]) == 'boolean'){
              sortV2 = v2[sortField] ? v2[sortField]:false;
            }
            if(typeof(sortV1) =='number' || typeof(sortV1) =='string'){
              if (sortV1 < sortV2) {
                return 1;
              } else if (sortV1 > sortV2) {
                return -1;
              } else
                return 0;
            }else if(typeof(sortV1) =='boolean'){
              if (sortV1 && sortV2) {
                return 1;
              } else if (sortV1 || sortV2) {
                return -1;
              } else{
                return 0;
              }
            }
          })
          .thenSortBy(function(v1, v2) {
            let sortItem1:any,sortItem2:any;
            if(typeof(v1['item']) == 'number'){
              sortItem1 = v1['item'] ? v1['item'] : 0;
            }else if(typeof(v1['item']) == 'string'){
              sortItem1 = v1['item'] ? v1['item'].toLowerCase() : '';
            }else if(typeof(v1['item']) == 'boolean'){
              sortItem1 = v1['item'] ? v1['item'] : false;
            }
            if(typeof(v2['item']) == 'number'){
              sortItem2 = v2['item'] ? v2['item'] : 0;
            }else if(typeof(v2['item']) == 'string'){
              sortItem2 = v2['item'] ? v2['item'].toLowerCase() : '';
            }else if(typeof(v2['item']) == 'boolean'){
              sortItem2 = v2['item'] ? v2['item'] : false;
            }
            if(typeof(sortItem1) =='number' || typeof(sortItem1) =='string'){
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            }else if(typeof(sortItem1) =='boolean'){
              if (sortItem1 && sortItem2) {
                return 1;
              } else if (sortItem1 || sortItem2) {
                return -1;
              } else{
                return 0;
              }
            }
          })
        ));
      }
    }
    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }


  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);
    this.saveColumns(ColumnTypesEnum.VMWareVMs, columns);
  }

  saveSelectedColumns(columns) {
    this.sharedService.setColumns('VMWareVMs', columns)
      .subscribe(response => {
        if (response && response.status != "success") {
          this.toastr.error(this.translate.instant('langUnableSaveColumns'), this.translate.instant('langSomethingWentWrong'));
        }
      }, (error) => {
        console.log("Error: ", error)
      })
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);

    if (this.filteredList)
      this.paginatedList = this.filteredList.slice(event.first, end);
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredList = Object.assign([], this.filteredList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredList = Object.assign([], this.filteredList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;

    try {
      this.filteredList = this.utilities.searchCombined(config, this.vmWareVmsList);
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

  onPageLengthChange(event) {
    var value = event.currentTarget.value;
    var self = this;

    var timerInterval = null;

    var doProcess = function () {
      self.loader.show();
      setTimeout(async function () {
        await self.saveDefaultItemsPerPage(value, ObjectType.VMWareVM);

        if (value == "All")
          self.itemsPerPage = self.vmWareVmsList.length;
        else
          self.itemsPerPage = value;
        self.paginatedList = self.filteredList.slice(0, self.itemsPerPage);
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

  public stopPropagation(event) {
    event.stopPropagation();
  }

  //onCompanyClick(data, event) {
  //  this.stopPropagation(event);

  //  if (data.ClientID) {
  //    if (data.company) {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID, data.company);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID).subscribe(() => {
  //      });
  //    }
  //  }
  //}

  copyToClipboard(event) {
    this.utilities.checkIfNothingSelectedElseCopyToClipboard(event);
  }

  getVMDetailsByHost(record) {
    this.loader.show();

    this.devicesService.getVMWareVMs(record.vCenterServer, record.Host, record.ClientID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.VCenterVMs) {
        if (response.VCenterVMs.length > 0) {
          response.VCenterVMs.shift();
          this.vmListing.show(VMType.Host, `VM Details by host: ${record.Host}`, response.VCenterVMs);
        } else {
          this.toastr.info(this.translate.instant('langNotAnyVCenterVM'));
        }
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGettingVmError'));
      throw error;
    });
  }

  public getVMDetails(record, type: string): void {
    this.loader.show();
    let value: any = '';
    let listingType: string = '';
    if (type) {
      switch (type) {
        case VMWareType.vCenter:
          value = record.vCenterServer;
          listingType = VMType.vCenterServer;
          break;
        case VMWareType.NetworkName:
          value = record.NetworkName;
          listingType = VMType.NetworkName;
          break;
        case VMWareType.Host:
          value = record.Host;
          listingType = VMType.Host;
          break;
        case VMWareType.ResourcePool:
          value = record.ResourcePool;
          listingType = VMType.ResourcePool;
          break;
        case VMWareType.Cluster:
          value = record.Cluster;
          listingType = VMType.Cluster;
          break;
        case VMWareType.Datastore:
          value = record.Datastore;
          listingType = VMType.Datastore;
          break;
      }
    }

    this.vmwareVmsService.getVMWareVMsByType(type, value, record.vCenterServer, record.ClientID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.VCenterVMs) {
        if (response.VCenterVMs.length > 0) {
          response.VCenterVMs.shift();
          this.vmListing.show(listingType, response.Title, response.VCenterVMs);
        } else {
          this.toastr.info(this.translate.instant('langNotAnyVCenterVM'));
        }
      } 
      
      if (response.Hosts && response.Hosts.length > 0 && response.Hosts[0]) {
        if (response.Hosts[0].length > 0) {
          response.Hosts[0].shift();
          this.vmListing.show(listingType, response.Title, response.Hosts[0]);
        } else {
          this.toastr.info(this.translate.instant('langNotAnyHost'));
        }
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGettingVmError'));
      throw error;
    });
  }

  openVmModal(record: any) {
    this.loader.show();
    this.devicesService.getVM(record.VMID, record.ClientID).subscribe(response => {
        const data = response.VMs[0].VM;
    
        this.vmDetails.show(record, data);
        this.loader.hide();
      }, error => {
        this.loader.hide();
        throw error;
      }
    );
  }

  onOptionClick(option: any) {
    this.vmDetails.close();
    timer(500).pipe(
      take(1)
    ).subscribe(() => {
      this.loader.show();
      let value: any = option.Value;
      let listingType = option.Property;
      let type = option.Property;
      if (listingType) {
        switch (listingType) {
          case VMType.vCenterServer:
            type = VMWareType.vCenter;
            break;
          case VMType.NetworkName:
            type = VMWareType.NetworkName;
            break;
          case VMType.Host:
            type = VMWareType.Host;
            break;
          case VMType.ResourcePool:
            type = VMWareType.ResourcePool;
            break;
          case VMType.Cluster:
            type = VMWareType.Cluster;
            break;
          case VMType.Datastore:
            type = VMWareType.Datastore;
            break;
        }
      }

      this.vmwareVmsService.getVMWareVMsByType(type, value, option.vCenterServer, option.ClientID).pipe(
        take(1),
        finalize(() => this.loader.hide())
      ).subscribe(response => {
        if (response.VCenterVMs) {
          if (response.VCenterVMs.length > 0) {
            response.VCenterVMs.shift();
            this.vmListing.show(listingType, response.Title, response.VCenterVMs);
          } else {
            this.toastr.info(this.translate.instant('langNotAnyVCenterVM'));
          }
        } 
        
        if (response.Hosts && response.Hosts.length > 0 && response.Hosts[0]) {
          if (response.Hosts[0].length > 0) {
            response.Hosts[0].shift();
            this.vmListing.show(listingType, response.Title, response.Hosts[0]);
          } else {
            this.toastr.info(this.translate.instant('langNotAnyHost'));
          }
        }
      }, error => {
        this.loader.hide();
        this.toastr.error(this.translate.instant('langGettingVmError'));
        throw error;
      });
    });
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
    this.saveColumns(ColumnTypesEnum.VMWareVMs, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
}
