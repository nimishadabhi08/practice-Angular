import { Component, OnInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Office365TenancyList, SiteModel, ItemModel, ItemType } from './models/drive.model';
import { DriveService } from './service/drive.service';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { SharedService } from '../shared.service';
import { Utilities } from '../../services/utilities';
import { DateFormatService } from '../../services/date-format.service';
import { Helpers } from '../../core/helpers/customHelpers';

declare let moment: any;

@Component({
  selector: 'app-drive-explorer',
  templateUrl: './drive-explorer.component.html'
})
export class DriveExplorerComponent implements OnInit {

  @ViewChild('dataTable', { static: true }) dataTable: Table;

  office365Tenancy: Office365TenancyList;
  siteModel: SiteModel;
  loading: boolean;
  itemList: ItemModel[] = [];
  filterItemList: ItemModel[] = [];
  paginatedItemList: ItemModel[] = [];

  selectedItem: ItemModel = null;

  selectedAuthSettingId: any;
  selectedSiteId: any;
  selectedDriveId: any;
  selectedDriveItemId: any;
  selectedFileId: any;

  skipToken: any;

  selectedItemType: ItemType = null;
  selectedParseItemType: ItemType = null;

  nextLink: any = null;
  prevLink: any = null;
  length: number = 0;
  maxSize: number = 5;

  @Input() isSelection: boolean = false;
  @Input() isTest: boolean = false;
  isAccessDenied: boolean = false;

  rows: Array<any> = [];
  cols: any[];
  columns: Array<any> = [
    { field: 'name', header: 'Name', name: 'name', selected: true, sort: 'asc', langKey: "langName" },
    { field: 'lastModifiedDateTime', header: 'Modified', sort: 'asc', name: 'lastModifiedDateTime', selected: true, langKey: "langlastModifiedDateTime" },
    { field: 'lastModifiedBy', header: 'Modified By', sort: 'asc', name: 'lastModifiedBy', selected: true, langKey: "langlastModifiedBy" },
    { field: 'description', header: 'Description', sort: 'asc', name: 'description', selected: false, langKey: "langDescription" },
    { field: 'content', header: 'Content Type', sort: 'asc', name: 'content', selected: false, langKey: "langcontentType" },
    { field: 'createdDateTime', header: 'Created', sort: 'asc', name: 'createdDateTime', selected: true, langKey: "langcreatedDateTime" },
    { field: 'createdBy', header: 'Created By', sort: 'asc', name: 'createdBy', selected: true, langKey: "langcreatedBy" },
    { field: 'size', header: 'File Size', sort: 'asc', name: 'size', selected: true, langKey: "langFilesize" }
  ];

  selectedColumns: any[];

  breadCrumbs: any[] = [];

  config: any = {
    paging: false,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['account-table', 'table-striped', 'table-bordered']
  };

  dateFormatForMoment: string;

  moment = moment;

  currentPage: number = 0;
  itemsPerPage: number = 100;
  numPages: number = 1;

  constructor(
    private service: DriveService,
    private sharedService: SharedService,
    private router: Router,
    private toastr: ToastrService,
    private translate: TranslateService,
    protected utilities: Utilities,
    private _dateFormatService: DateFormatService
  ) {

    this.getDateTimeFormat();

    if (localStorage.getItem('SelectedDriveColumns') && !this.isSelection) {
      this.cols = JSON.parse(localStorage.getItem('SelectedDriveColumns'));
    } else
      this.cols = this.columns;

    this.prepareColumns();

    this.selectedColumns = this.cols.filter(col => col.selected === true);
  }

  ngOnInit() {
    //this.getO365TenancyList();
  }

  loadExplorer(configuration) {
    this.loading = true;
    if (configuration) {
      if (configuration.TenancyId) {
        this.selectedAuthSettingId = configuration.TenancyId;
        this.selectedItemType = ItemType.TENANT;
        this.selectedParseItemType = ItemType.SITE;

        this.selectedItem = {
          id: this.selectedAuthSettingId,
          ItemType: ItemType.TENANT,
        }
      }
      if (configuration.SiteId) {
        this.selectedSiteId = configuration.SiteId;
        this.selectedItemType = ItemType.SITE;
        this.selectedParseItemType = ItemType.DRIVE;

        this.selectedItem = {
          id: this.selectedSiteId,
          ItemType: ItemType.SITE,
        }
      }
      if (configuration.DriveId) {
        this.selectedDriveId = configuration.DriveId;
        this.selectedItemType = ItemType.DRIVE;
        this.selectedParseItemType = ItemType.DOCUMENTS;

        this.selectedItem = {
          id: this.selectedDriveId,
          ItemType: ItemType.DRIVE,
        }
      }
      if (configuration.ItemId) {

        this.selectedDriveItemId = configuration.ItemId;
        this.selectedItemType = ItemType.DOCUMENTS;
        this.selectedParseItemType = ItemType.DOCUMENTS;

        this.selectedItem = {
          id: this.selectedDriveItemId,
          ItemType: ItemType.DOCUMENTS,
        }
      }

      this.addBradCrumb(this.selectedItemType, "Home", this.selectedItem.id);

      this.getData(this.selectedItemType, this.selectedParseItemType);
    }
  }

  public async getO365TenancyList() {
    try {
      this.loading = true;

      const response = await this.service.getO365Setting().toPromise();

      if (response && response.Office365TenancyList) {
        this.office365Tenancy = response.Office365TenancyList;
        this.itemList = [];
        this.breadCrumbs = [];

        this.addBradCrumb(ItemType.HOME, "Home", "Home");

        response.Office365TenancyList.forEach(item => {
          this.itemList.push({
            name: item.Tenancy,
            id: item.AuthSettingID,
            ItemType: ItemType.TENANT
          });
        });

        this.filterItemList = this.itemList;
        this.paginatedItemList = this.itemList;
      }
      else {
        this.toastr.error(this.translate.instant("langErrorO365Setting"));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365Setting"));
      console.log(error);
    } finally {
      this.loading = false;
    }
  }


  getData(type: ItemType, parseType: ItemType, isPaging = false, isCreateLink = false) {
    var data = {
      Data: {
        AuthSettingID: this.selectedAuthSettingId,
        SiteId: this.selectedSiteId,
        DriveId: this.selectedDriveId,
        DriveItemId: this.selectedDriveItemId,
        SkipToken: this.skipToken,
        ItemType: "",
        KeyWord: this.config.filtering.filterString,
        FileId: this.selectedFileId,
        SortBy: "name",
        SortDirection: "asc"
      }
    };

    if (this.dataTable.sortField) {
      data.Data.SortBy = this.dataTable.sortField;
      if (this.dataTable.sortOrder == 1)
        data.Data.SortDirection = "asc"
      else
        data.Data.SortDirection = "desc"
    }

    if (isCreateLink) {
      data.Data.ItemType = "CREATE_LINK"
    }
    else {
      switch (type) {
        case ItemType.TENANT:
          data.Data.ItemType = "SITE";
          break;
        case ItemType.SITE:
          data.Data.ItemType = "SITE_DRIVES";
          break;
        case ItemType.DRIVE:
          data.Data.ItemType = "DRIVE_ROOT_ITEMS";
          break;
        case ItemType.DOCUMENTS:
          data.Data.ItemType = "DRIVE_CHILDREN_ITEMS";
          break;
        case ItemType.FILE:
          data.Data.ItemType = "DRIVE_FILE_ITEM";
          break;
      }
    }

    this.service.getData(data)
      .subscribe(response => {
        this.selectedItemType = type;
        this.selectedParseItemType = parseType;
        if (!isCreateLink && type != ItemType.FILE)
          this.parseResponse(response, parseType, isPaging);
        else {
          if (type == ItemType.FILE) {
            var downLoadURL = this.getDownloadURL(response);
            if (downLoadURL)
              window.open(downLoadURL, '_blank');
            else
              this.toastr.error("Download Url not found for selected item");
          }
          else {
            if (response.link) {
              if (response.link.webUrl) {
                window.open(response.link.webUrl, '_blank');
              }
              else
                this.toastr.error("Some error occurs while generate editor link.");
            }
            else
              this.toastr.error(this.translate.instant('langGenerateEditorLinkError'));
          }
        }

        this.selectedItem.loading = false;


        this.loading = false;
      }, error => {
        console.log(error);
        this.loading = false;
        this.selectedItem.loading = false;
        this.toastr.error(this.translate.instant('langAccessingDataError'));
      });
  }

  getSiteList(AuthSettingID) {
    this.service.getSites(AuthSettingID)
      .subscribe(response => {
        this.parseResponse(response, ItemType.SITE);
      }, error => {
        console.log(error);
        this.loading = false;
        this.toastr.error(this.translate.instant('langAccessingSiteListError'));
      });
  }

  getDriveList() {
    this.service.getSiteDriveList(this.selectedAuthSettingId, this.selectedSiteId)
      .subscribe(response => {
        this.parseResponse(response, ItemType.DRIVE);
      }, error => {
        console.log(error);
        this.loading = false;
        this.toastr.error(this.translate.instant('langAccessingSiteListError'));
      });
  }

  getSiteDriveRootItems() {
    this.service.getSiteDriveRootItems(this.selectedAuthSettingId, this.selectedDriveId, "")
      .subscribe(response => {
        this.parseResponse(response, ItemType.DOCUMENTS);
      }, error => {
        console.log(error);
        this.loading = false;
        this.toastr.error(this.translate.instant('langAccessingSiteListError'));
      });
  }

  getSiteDriveChildrenItems() {
    this.service.getSiteDriveChildrenItems(this.selectedAuthSettingId, this.selectedDriveId, this.selectedDriveItemId, "")
      .subscribe(response => {
        if (response) {
          if (response.hasOwnProperty("Status")) {
            if (response.Status == false) {
              this.toastr.error(response.Message);
            }
          }
          else {
            this.itemList = [];
            this.parseResponse(response, ItemType.DOCUMENTS);
          }
        }
        this.loading = false;
      }, error => {
        console.log(error);
        this.loading = false;
        this.toastr.error(this.translate.instant('langAccessingSiteListError'));
      });
  }

  getItemImage(item: ItemModel) {
    var image = "";

    switch (item.ItemType) {
      case ItemType.HOME:
        image = '<i style="margin-top:-2px" class="fa fa-home mr-1"></i>';
        break;
      case ItemType.TENANT:
        image = '<img style="width:20px;height:20px;margin-top:-2px" class="file-image mr-1" src = "/portal3/img/o365.ico">';
        break;
      case ItemType.SITE:
        image = '<i style="margin-top:-2px" class="fa fa-building mr-1"></i>';
        break;
      case ItemType.DRIVE:
        image = '<i style="margin-top:-2px" class="fa fa-hdd mr-1"></i>';
        break;
      case ItemType.FOLDER:
        image = '<i style="margin-top:-2px" class="fa fa-folder mr-1"></i>';
        break;
      case ItemType.FILE:
        //image = '<a class="download" title="Download" target="_blank" href="' + item["@microsoft.graph.downloadUrl"] + '"><i class="fa fa-download mr-1"></i></a>';
        if (item.image || item.photo) {
          image = image + '<i style="margin-top:-2px" class="fa fa-file-image mr-1"></i>';
        }
        else if (item.video) {
          image = image + '<i style="margin-top:-2px" class="fa fa-file-video mr-1"></i>';
        }
        else {

          image = '<i style="margin-top:-2px" class="fa fa-file mr-1"></i>';

          var ext = Helpers.getExtension(item.name).toLowerCase();

          switch (ext) {
            case "xls":
            case "xlsx":
            case "xlsm":
            case "xlsb":
              image = '<i style="margin-top:-2px" class="fa fa-file-excel mr-1"></i>';
              break;
            case "doc":
            case "docx":
            case "docm":
              image = '<i style="margin-top:-2px" class="fa fa-file-word mr-1"></i>';
              break;
            case "ppt":
            case "pptx":
            case "pptm":
              image = '<i style="margin-top:-2px" class="fa fa-file-powerpoint mr-1"></i>';
              break;
            case "wopitest":
            case "wopitestx":
            case "dot":
            case "dotx":
            case "pot":
            case "potx":
            case "potm":
            case "pps":
            case "ppsx":
            case "ppsm":
            case "odt":
            case "ods":
            case "odp":
              image = '<img style="width:20px;height:20px;margin-top:-2px" class="file-image mr-1" src = "/portal3/img/o365.ico">';
              break;
          }

        }

        break;
    }

    return image;
  }

  detail(event, item: ItemModel) {
    item.loading = true;
    this.selectedItem = item;
    this.currentPage = 0;
    this.config.filtering.filterString = "";
    
    switch (item.ItemType) {
      case ItemType.HOME:
        this.selectedAuthSettingId = null;
        this.selectedDriveId = null;
        this.selectedDriveItemId = null;
        this.selectedSiteId = null;
        this.addBradCrumb(item.ItemType, item.name, item.id, item);
        this.getO365TenancyList();
        break;
      case ItemType.TENANT:
        this.selectedAuthSettingId = item.id;
        this.selectedDriveId = null;
        this.selectedDriveItemId = null;
        this.selectedSiteId = null;
        this.addBradCrumb(item.ItemType, item.name, item.id, item);
        this.getData(ItemType.TENANT, ItemType.SITE);
        break;
      case ItemType.SITE:
        this.addBradCrumb(item.ItemType, item.name, item.id, item);
        this.selectedSiteId = item.id;
        this.selectedDriveId = null;
        this.selectedDriveItemId = null;
        this.getData(ItemType.SITE, ItemType.DRIVE);
        break;
      case ItemType.DRIVE:
        this.addBradCrumb(item.ItemType, item.name, item.id, item);
        this.selectedDriveId = item.id;
        this.selectedDriveItemId = null;
        this.getData(ItemType.DRIVE, ItemType.DOCUMENTS);
        break;
      case ItemType.FOLDER:
      case ItemType.DOCUMENTS:
        this.addBradCrumb(item.ItemType, item.name, item.id, item);
        this.selectedDriveItemId = item.id;
        this.getData(ItemType.DOCUMENTS, ItemType.DOCUMENTS);
        break;
      case ItemType.FILE:
        this.downlodFile(item);
        break;
    }
  }

  public downlodFile(item) {
    var downLoadURL = this.getDownloadURL(item);
    if (downLoadURL)
      window.open(downLoadURL, '_blank');
    else {
      this.selectedDriveItemId = item.id;
      this.getData(ItemType.FILE, ItemType.FILE);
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

  changeSort($event) {
    var self = this;
    var sort = function () {
      if (self.dataTable.sortField) {
        const sortField = self.dataTable.sortField;
        if (self.dataTable.sortOrder === 1) {
          self.filterItemList = Object.assign([], self.filterItemList.sort(
            self.firstSortBy(function (v1, v2) {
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
        } else if (self.dataTable.sortOrder === -1) {
          self.filterItemList = Object.assign([], self.filterItemList.sort(
            self.firstSortBy(function (v1, v2) {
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

      self.paginatedItemList = self.filterItemList.slice(0, self.itemsPerPage);
      self.length = self.filterItemList.length;
      self.currentPage = 0;
      self.numPages = (self.length % self.itemsPerPage) == 0
        ? (self.length / self.itemsPerPage)
        : (Math.floor((self.length / self.itemsPerPage)) + 1);
      self.loading = false;
    }

    if (this.selectedParseItemType == ItemType.DOCUMENTS) {
      if (this.dataTable.sortField) {
        this.getData(this.selectedItemType, this.selectedParseItemType);
        this.selectedItem.loading = true;
      }
      else {
        sort();
      }
    }
    else {
      sort();
    }
  }

  visibility(field: string): boolean {
    const hasField = this.selectedColumns.filter(col => col.field === field);
    if (hasField.length > 0) {
      return true;
    }
    return false;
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
    localStorage.setItem('SelectedDriveColumns', JSON.stringify(columns));
    this.saveSelectedColumns(columns);
  }

  saveSelectedColumns(columns) {
    if (!this.isSelection) {
      this.sharedService.setColumns('Drives', columns)
        .subscribe(response => {
          if (response && response.status != "success") {
            this.toastr.error(this.translate.instant('langUnableSaveColumns'), this.translate.instant('langSomethingWentWrong'));
          }
        }, (error) => {
          console.log("Error: ", error)
        })
    }
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  parseResponse(response, itemType: ItemType, isPaging = false) {
    if (response) {
      this.isAccessDenied = false;
      if (response.hasOwnProperty("Status")) {
        if (response.Status == false) {
          this.toastr.error(response.Message);
          return;
        }
        if (response.Status == "False") {
          this.toastr.error(response.Error);
          return;
        }
      }
      if (response.hasOwnProperty("error")) {
        // Permission issue.
        this.isAccessDenied = true;
        this.toastr.error(response.error.message);
      }
      else {
        if (!isPaging)
          this.itemList = [];

        // Get Next Page if available
        if (response.hasOwnProperty("@odata.nextLink")) {
          this.nextLink = Helpers.getSkipToken("$skiptoken", response["@odata.nextLink"]);
        }
        else {
          this.nextLink = "";
        }


        response.value.forEach(item => {
          if (item.displayName) {
            item.name = item.displayName;
          }

          if (item.createdBy) {
            if (item.createdBy.user) {
              if (item.createdBy.user.displayName)
                item.createdBy = item.createdBy.user.displayName;
            }
          }

          if (item.lastModifiedBy) {
            if (item.lastModifiedBy.user) {
              if (item.lastModifiedBy.user.displayName)
                item.lastModifiedBy = item.lastModifiedBy.user.displayName;
            }
          }

          if (itemType == ItemType.DOCUMENTS) {
            if (item.folder) {
              item.ItemType = ItemType.FOLDER;
            }
            else {
              item.ItemType = ItemType.FILE;
            }
          }
          else
            item.ItemType = itemType;

          if (item.file) {
            item.content = item.file.mimeType;
          }
          else
            item.content = item.ItemType;

          item.loading = false;

          item.checked = false;

          if (this.isSelection) {
            if (item.ItemType != ItemType.FILE)
              this.itemList.push(item);
          }
          else
            this.itemList.push(item);
        });

        this.filterItemList = this.itemList;

        this.length = this.filterItemList.length;

        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);

        this.changePage({
          page: this.currentPage,
          first: (this.currentPage * this.itemsPerPage),
          rows: this.itemsPerPage
        });
      }
    }
    else
      this.toastr.error(this.translate.instant('langErrorOccursGettingData'));
  }

  getSize(item: ItemModel) {
    if (item.size) {
      return Helpers.humanFileSize(item.size);
    }
    return "";
  }

  getQuota(value) {
    if (value) {
      return Helpers.humanFileSize(value);
    }
    return "";
  }

  clickBreadCrumb(index, item, $event) {
    try {
      if (index == 0)
        this.breadCrumbs = [];
      else {
        if (this.breadCrumbs.length > 0)
          this.breadCrumbs.splice(index, this.breadCrumbs.length - (index));
      }
    }
    catch {

    }

    this.detail($event, item);
  }

  public changeFilter(config: any): void {
    this.config = config;

    try {
      if (this.selectedParseItemType != ItemType.DOCUMENTS) {
        this.filterItemList = this.utilities.searchCombined(config, this.itemList);
        this.changePage({
          page: this.currentPage,
          first: (this.currentPage * this.itemsPerPage),
          rows: this.itemsPerPage
        }, true);
      }
    } catch (err) {
      this.toastr.error(this.translate.instant('langErrorWhileChangeFilter'));
      throw err;
    }
  }

  public doSearchItem(config: any): void {
    this.config = config;
    try {
      if (this.selectedParseItemType == ItemType.DOCUMENTS) {
        this.currentPage = 0;
        this.skipToken = "";
        this.loading = true;
        this.getData(this.selectedItemType, this.selectedParseItemType);
      }
    } catch (err) {
      this.toastr.error(this.translate.instant('langErrorWhileChangeFilter'));
      throw err;
    }
  }

  isLoading(item: ItemModel) {
    if (this.selectedItem) {
      if (this.selectedItem.id == item.id && this.selectedItem.loading)
        return true;
    }

    return false;
  }

  changePage(event, isNext = false) {
    const end = (event.first + +event.rows);
    this.paginatedItemList = this.filterItemList.slice(event.first, end);
  }

  nextItems() {
    this.currentPage = this.currentPage + 1;
    this.currentPage = this.currentPage + 1;
    if (this.numPages <= this.currentPage) {
      if (this.nextLink) {
        this.skipToken = this.nextLink;
        this.selectedItem.loading = true;
        this.getData(this.selectedItemType, this.selectedParseItemType, true);
      }
    }
    else {
      this.changePage({
        page: this.currentPage,
        first: (this.currentPage * this.itemsPerPage),
        rows: this.itemsPerPage
      });
    }
  }

  prevItems() {
    this.currentPage = this.currentPage - 1;
    this.changePage({
      page: this.currentPage,
      first: (this.currentPage * this.itemsPerPage),
      rows: this.itemsPerPage
    }, true);
  }

  createEditLink(item: ItemModel) {
    this.selectedFileId = item.id;
    this.getData(this.selectedItemType, this.selectedParseItemType, false, true);
  }

  isO365File(item: ItemModel) {
    return Helpers.isO365File(item.name);
  }

  getDownloadURL(item: ItemModel) {
    return item["@microsoft.graph.downloadUrl"];
  }

  reset() {
    this.breadCrumbs = [];
    this.selectedAuthSettingId = null;
    this.selectedDriveId = null;
    this.selectedItem = null;
    this.selectedDriveItemId = null;
    this.itemList = [];
  }

  showSelect() {
    this.getO365TenancyList();
  }

  getSelectedPath() {

    var path = "";

    var selectedItem = {
      path: path,
      TenancyId: this.selectedAuthSettingId,
      SiteId: this.selectedSiteId,
      DriveId: this.selectedDriveId,
      ItemId: this.selectedDriveItemId
    }

    this.breadCrumbs.forEach((item: ItemModel) => {
      if (item.ItemType != ItemType.HOME) {
        path += item.name + "/"
      }
    });

    var isSelected = false;
    this.itemList.forEach((item: ItemModel) => {

      if (item.checked) {
        path += item.name + "/";
        isSelected = true;
        selectedItem.path = path;
        switch (item.ItemType) {
          case ItemType.DOCUMENTS:
          case ItemType.FOLDER:
            selectedItem.ItemId = item.id;
            break;
          case ItemType.DRIVE:
            selectedItem.DriveId = item.id;
            break;
          case ItemType.SITE:
            selectedItem.DriveId = item.id;
            break;
          case ItemType.TENANT:
            selectedItem.TenancyId = item.id;
            break;
        }

      }
    });

    if (!isSelected) {
      this.toastr.error(this.translate.instant('langSelectItem'));
      return null;
    }

    return selectedItem;
  }

  addBradCrumb(itemType: ItemType, name, id, item: ItemModel = null) {
    var exist = this.breadCrumbs.filter(item => item.id === id);
    if (exist.length == 0) {
      this.breadCrumbs.push({
        ItemType: itemType,
        name: name,
        id: id,
        item: item
      });
    }
  }
}
