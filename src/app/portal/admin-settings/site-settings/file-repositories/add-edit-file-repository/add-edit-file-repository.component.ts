import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { FileRepositoriesService } from '../service/file-repositories.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { FileRepositoriesResponseModel, FileRepository } from '../models/response/file-repositories.model';
import { TranslateService } from '@ngx-translate/core';
import { SearchResultComponent } from '../../../../../layout/sidebar/search-result/search-result.component';
import { SharedService } from '../../../../../shared/shared.service';
import { Subscription, timer } from 'rxjs';
import { DriveExplorerComponent } from '../../../../../shared/drive-explorer/drive-explorer.component';
import { thru } from 'lodash';
import { SidebarService } from '../../../../../layout/sidebar/sidebar.service';

@Component({
  selector: 'add-edit-file-repository',
  templateUrl: './add-edit-file-repository.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditFileRepositoryModal implements OnInit {

  @ViewChild('addEditFileRepositoryModal', { static: true }) public addEditFileRepositoryModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('selectSharePointPathModal', { static: true }) public selectSharePointPathModal: ModalDirective;
  @ViewChild('driveExplorer', { static: true }) explorer: DriveExplorerComponent;
  isEdit: boolean;
  fileRepository: FileRepository = {} as FileRepository;
  responseModel: FileRepositoriesResponseModel;
  accountOptions: { label: string, value: string }[];
  shareTypeOptions: { label: string, value: string }[];
  displayOnOptions: { label: string, value: string }[];
  accessLevelOptions: { label: string, value: string }[];
  selectedShareType: any;
  selectedAccessLevel: string;
  selectedDisplayOn: string;
  loading: boolean = false;

  relationshipAdd: any;
  actionsByElement = new Map<HTMLElement, Subscription>();
  initBrowse: any = true;
  selectedAccount: any;

  constructor(
    private service: FileRepositoriesService,
    private toastr: ToastrService,
    private router: Router,
    private sharedService: SharedService,
    private translate: TranslateService,
    private sidebarService: SidebarService
  ) {

    this.relationshipAdd = {
      ClientID: '',
      ClientName: '',
      Selected: false
    };

  }

  ngOnInit() {

  }

  show(responseModel: FileRepositoriesResponseModel, fileRepository?: FileRepository): void {
    this.reset();

    this.responseModel = responseModel;
    this.fileRepository = fileRepository ? fileRepository : { RepositoryID: 0 } as FileRepository;
    this.isEdit = fileRepository !== undefined && fileRepository !== null;
    this.accountOptions = [];
    this.accountOptions.push({ label: 'Select Account', value: '' });
    // Populate dropdowns
    const tempOption = responseModel.AccountID.Options[0].RadioOptions.map(o => ({ label: o.Text, value: o.Value }));
    this.accountOptions = [...this.accountOptions, ...tempOption];
    this.displayOnOptions = [
      { label: this.translate.instant('langGlobalDashboardViewPoints'), value: '1' },
      { label: this.translate.instant('langCompanyViewPoints'), value: '2' },
    ];
    this.shareTypeOptions = responseModel.Sharetype.Options[0].RadioOptions.map(o => ({ label: o.Text, value: o.Value }));
    this.accessLevelOptions = responseModel.AccessLevel.Options[0].RadioOptions.map(o => ({ label: o.Text, value: o.Value }));
    if (this.isEdit) {
      this.selectedShareType = this.fileRepository.ShareType ? this.shareTypeOptions.find(o => o.label === this.fileRepository.ShareType).value : this.shareTypeOptions[0].value;
      this.selectedAccessLevel = this.fileRepository.AccessLevel ? this.accessLevelOptions.find(o => o.label === this.fileRepository.AccessLevel).value : this.accessLevelOptions[0].value;
      this.selectedAccount = this.fileRepository.AccountID ? this.accountOptions.find(o => o.value === this.fileRepository.AccountID).value : this.accountOptions[0].value;
    }
    else {
      this.selectedShareType = this.shareTypeOptions ? this.shareTypeOptions[0].value : '';
      this.selectedAccessLevel = this.accessLevelOptions ? this.accessLevelOptions[0].value : '';
      this.selectedAccount = this.accountOptions[0].value;
    }

    if (this.fileRepository.AccessLevel) {
      this.selectedAccessLevel = this.accessLevelOptions.find(o => o.label === this.fileRepository.AccessLevel).value;
    }
    else {
      this.selectedAccessLevel = this.accessLevelOptions[0].value;
    }

    if (this.selectedShareType == "4") {
      if (this.fileRepository.SharePointClientID) {
        this.relationshipAdd = {
          ClientID: this.fileRepository.SharePointClientID,
          ClientName: this.fileRepository.SharePointClientName,
          Selected: true
        }

        this.selectedDisplayOn = "2";
      }
      else
        this.selectedDisplayOn = "1";
    }

    if (this.fileRepository.ConfigurationPayload) {
      this.fileRepository.ConfigurationPayload = JSON.stringify(this.fileRepository.ConfigurationPayload);
    }

    this.addEditFileRepositoryModal.show();
  }

  private reset() {
    this.fileRepository = null;

    this.relationshipAdd = {
      ClientID: '',
      ClientName: '',
      Selected: false
    };

    this.selectedShareType = "0";
    this.explorer.reset();
    this.initBrowse = true;
  }

  public async onSubmit() {
    this.loading = true;
    try {
      if (!this.fileRepository.Name || this.fileRepository.Name.length === 0) {
        this.loading = false;
        this.toastr.error(this.translate.instant('langProvideName'));
        return;
      }

      if (this.selectedShareType == 4)
        this.selectedAccount = "";

      if (this.selectedDisplayOn != "2") {
        this.relationshipAdd = {
          ClientID: '',
          ClientName: '',
          Selected: false
        };
      }

      const data = {
        Data: {
          RepositoryID: this.fileRepository.RepositoryID,
          RepositoryName: this.fileRepository.Name,
          Description: this.fileRepository.Description,
          Path: this.fileRepository.Path,
          ShareType: this.selectedShareType,
          AccountID: this.selectedAccount !== "" ? this.selectedAccount.toString() : null,
          ClientId: this.relationshipAdd.ClientID,
          AccessLevel: this.selectedAccessLevel,
          ConfigurationPayload: this.fileRepository.ConfigurationPayload
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message);
        this._emitter.emit();
        this.sidebarService.manualUpdate.next(true);
        this.close();
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langFileRepositoriesSavingError'));
        console.log('response: ', response);
      }
      this.loading = false;
    } catch (error) {
      this.loading = false;
      this.toastr.error(this.translate.instant('langFileRepositoriesSavingError'));
      throw error;
    }
  }

  async testRepository() {
    try {
      const data = {
        Data: {
          AccountID: this.selectedAccount ? this.selectedAccount:0,
          FileShare: this.selectedShareType,
          Path: this.fileRepository.Path,
          RepositoryID: 0,
        }
      };

      const response = await this.service.testFileRepository(data).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message);
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langFileRepositoriesTestingError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langFileRepositoriesTestingError'));
      throw error;
    }
  }

  close() {
    this.addEditFileRepositoryModal.hide();
  }

  public delayAction(element: HTMLElement, cb: Function, args: any): void {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  public searchObject(event: any, searchType: string, searchResultComponent: SearchResultComponent): void {
    const searchValue = (<HTMLInputElement>event.target).value.trim();

    if (searchValue === '') {
      return;
    } else {
      this.sharedService.search(searchValue, "", searchType).subscribe(response => {
        searchResultComponent.searchResult = response;
      }, error => {
        throw error;
      });
    }

  }

  onSearchSuggestionSelected(obj: any) {
    this.relationshipAdd = {
      ClientID: obj.id,
      ClientName: obj.name,
      Selected: true
    }
  }

  broweSharePoint() {
    this.selectSharePointPathModal.show();
    if (this.initBrowse) {
      this.explorer.showSelect();
      this.initBrowse = false;
    }
  }

  closeBrowseModal() {
    this.selectSharePointPathModal.hide();
  }

  doSelectSharePointPath() {
    var path = this.explorer.getSelectedPath();
    if (path) {
      this.fileRepository.Path = path.path;
      this.closeBrowseModal();
      this.fileRepository.ConfigurationPayload = JSON.stringify(path);
    }
  }
}
