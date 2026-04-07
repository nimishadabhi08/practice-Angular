import { Component, OnInit, ViewEncapsulation, ViewChild, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { TemplatesService } from './service/templates.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TemplatesModel, DataGrid } from './models/response/templates.model';
import { Table } from 'primeng/table';
import { PrintListModalComponent } from '../../../../shared/print-list/print-list.component';
import { Utilities } from '../../../../services/utilities';
import { SharedService } from '../../../../shared/shared.service';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { AppConfig } from '../../../../app.config';
import { AddEditTemplateModal } from './add-edit-template/add-edit-template.component';
import { IframeModalomponent } from '../../../../shared/iframe-modal/iframe-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../../components/loader/loader.service';
import { ImportTemplateComponent } from '../../../../shared/import-template/import-template.component';
import { GlobalConstants } from '../../../../core/helpers/global-constants';

@Component({
  selector: 'app-templates',
  templateUrl: './templates.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class TemplatesComponent implements OnInit, AfterViewChecked {
  @ViewChild('addEditTemplateModal', { static: true }) addEditTemplateModal: AddEditTemplateModal;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('printListModal') printListModal: PrintListModalComponent;
  @ViewChild('iframeModal') iframeModal: IframeModalomponent
  @ViewChild('importTemplateModal', { static: true }) importTemplateModal: ImportTemplateComponent;

  current_user: any;
  baseURL: string;


  /**
   * The object list we're getting from the service.
   */
  objectList: DataGrid[];
  templates: TemplatesModel;


  // Table related variables.
  cols: any[];
  selectedColumns: any[];
  columns: Array<any> = [
    { field: 'TemplateName', header: 'Template Name', name: 'TemplateName', sort: 'asc', selected: true, langKey: "langTemplateName"  },
    { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true, langKey: "langDescription"  },
    { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions"  }
  ];
  paginatedObjectList: any;
  itemsPerPage: number;
  selectedObjects: any[];
  filteredObjectList: any;
  page: number = 1;
  startPage: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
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

  hideDescription: boolean = false;
  language: string = "en"
  ClientID: number = 0;
  constructor(
    private translate: TranslateService,
    private service: TemplatesService,
    private router: Router,
    private toastr: ToastrService,
    private utilities: Utilities,
    private cdRef: ChangeDetectorRef,
    private sharedService: SharedService,
    private storageManager: LocalStoreManager,
    private appConfig: AppConfig,
    private loader: LoaderService,
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.getTemplates();
    this.cols = this.columns;
    this.selectedColumns = this.cols.filter(col => col.selected === true);
    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false
    this.baseURL = this.appConfig.config.rootURL;
	
	
	if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    const clientId = GlobalConstants.clientId;
    if (clientId) {
      this.ClientID = +clientId;
    }
  this.prepareColumns();
  }
  
  ngOnInit() {
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this.cdRef.detectChanges()
  }
  
  public async getTemplates() {
    try {
      this.loader.show();

      const response = await this.service.getTemplates().toPromise();

      

      if (response.dataGrid.length > 0) {
        this.sharedService.setAdminSettingsTitle(response, response.name);
        this.templates = response;
        this.objectList = response.dataGrid;
        this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
        this.filteredObjectList = this.objectList;
        this.length = this.objectList.length;
        this.numPages = (this.length % this.itemsPerPage) == 0 
          ? (this.length / this.itemsPerPage) 
          : (Math.floor((this.length / this.itemsPerPage)) + 1);

      } else {
        this.objectList = [];
        this.paginatedObjectList = [];
        this.filteredObjectList = [];
        this.length = 0;
        this.numPages = 1;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingTemplatesError'));
      throw error;
    } finally {
      this.loader.hide();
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
      throw err;
    }
  }

  printList() {
    this.utilities.printList();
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

    localStorage.setItem('SelectedTemplatesColumns', JSON.stringify(columns));
  }

  changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0 
      ? (this.length / this.itemsPerPage) 
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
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
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }

    return false;
  }

  public exportTemplate(record: DataGrid) {
    try {
      const url = this.baseURL + '/portal3/ajax-updates/?rID=ExportSchema&Output=File&Item=Template&ID=' + record.TemplateID;
      this.utilities.downloadFile(url);
    } catch (error) {
      this.toastr.error(this.translate.instant('langExportTemplatesError'));
      throw error;
    }
  }

  public editTemplate(record: DataGrid) {
    this.addEditTemplateModal.show(record, this.templates.dataGrid);
  }

  public addTemplate() {
    this.addEditTemplateModal.show();
  }

  public deleteTemplate(record: DataGrid) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Template ${record.TemplateName}?`;
    this.confirmationMessageHeader = `Delete Template`;
    this.confirmationId = record.TemplateID.toString();
    this.confirmationType = 'Delete';
    this.objectID = record.TemplateID;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDeleteObject(val);
        break;
    }
  }

  async confirmDeleteObject(val: number) {
    try {
      if (val) {
        const response = await this.service.deleteTemplate(val).toPromise();

        if (response.Status === 'success') {
          this.toastr.success(this.translate.instant('langTemplateDeleteSuccess'));
          this.objectList = this.objectList.filter(i => i.TemplateID != this.objectID);
          this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
          this.filteredObjectList = this.objectList;
          this.length = this.objectList.length;
          this.numPages = (this.length % this.itemsPerPage) == 0 
            ? (this.length / this.itemsPerPage) 
            : (Math.floor((this.length / this.itemsPerPage)) + 1);
        } else {
          this.toastr.error(this.translate.instant('langTemplateDeleteError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {  
      this.toastr.error(this.translate.instant('langTemplateDeleteError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  hideHelp() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if(response) {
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

    this.cols.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  importTemplate() {
    this.importTemplateModal.show();
  //  this.iframeModal.show(this.baseURL + `/portal3/?HideMenu=1#ajax-import/?rID=Import-Templates&RDM=831146`);
  }
  iframeModalChangedHandler() {
    this.getTemplates();
  }

  onImportTemplate(response: any) {
    this.getTemplates();
    this.importTemplateModal.close();
  }

  onImportedTemplate(response: any) {
    const clientId = this.ClientID;
  //  this.addEditTemplateModal.show(clientId.toString(), 'Edit', response.FormID.toString());
  }

}
