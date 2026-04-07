import { Component, Input, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../services/keys';
import { SharedService } from '../shared.service';
import { EditFileComponent } from './edit-file/edit-file.component';
import { ToastrService } from 'ngx-toastr';
import { ConfirmActiveComponent } from './confim-active-inactive/confim-active-inactive.component';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from '../../../app/app.config';
import { DateFormatService } from '../../services/date-format.service';
import { finalize } from 'rxjs/operators';
import { FileOpenSelectionComponent } from '../../shared/file-open-selection/file-open-selection.component'
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';


declare let moment: any;

@Component({
  selector: 'list-files',
  templateUrl: './list-files.template.html',
  styleUrls: ['../../portal/portal.style.scss'],
})

export class ListFilesModalComponent {
  moment = moment;
  router: Router;
  folderInfo: any;
  clientId: any;
  ItemID;
  folder: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  loading: boolean = false;
  user: any;
  private readonly baseURL = this._config.config.rootURL;
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;

  @ViewChild('listFilesModal', { static: true }) public listFilesModal: ModalDirective;
  @ViewChild('editFileModal', { static: true }) public editFileModal: EditFileComponent;
  @ViewChild('confirmActiveModal', { static: true }) public confirmActiveModal: ConfirmActiveComponent;
  @ViewChild('fileOpenSelection', { static: true }) fileOpenSelection: FileOpenSelectionComponent;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    router: Router, 
    protected sharedService: SharedService, 
    private storageManager: LocalStoreManager, 
    private toastr: ToastrService, 
    private _config: AppConfig,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  show(folder, clientId) {
    this.getDateTimeFormat();
    this.clientId = clientId;
    this.folder = folder;
    this.folderInfo = folder.Files.filter(x => x.Deleted === false);
    this.folderInfo = [...new Map(this.folderInfo.map(item => [item['FileName'], item])).values()];
    this.ItemID = folder.ItemID;
    if (this.folderInfo) {
      this.folderInfo.map(x => {
        if (x.InOut === '' || x.InOut === true || x.InOut === "True")
          x.InOut = true;
        else
          x.InOut = false;
      });
    }
    this.listFilesModal.show();
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();        
      });
  }

  editFile(file, isRename) {
    this.editFileModal.show(file, isRename);
  }

  deleteFile(file) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete file ?';
    this.confirmationMessageHeader = 'Delete File';
    this.confirmationId = file.FolderFileID;
  }

  confirmationDeleteFile(val) {
    if (val) {
      this.loader.show();
      this.sharedService.deleteFile(val).subscribe(response => {
        if (response) {
          if (response.Delete == 'Success') {
            this.folderInfo.filter(x => x.FolderFileID == val)[0].Deleted = true;
            const newFolders = Object.assign([], this.folderInfo);
            this.folderInfo = this.folderInfo.filter(x => x.Deleted == false);
            this.toastr.success(this.translate.instant('langFileDeletedSuccess'));
            this.modalSave.emit(newFolders);
          } else if (response.Delete == 'Failed') {
            this.toastr.error(this.translate.instant('langFileDeletedFailed'));
          }          
        }
        this.loader.hide();
        this.closeConfirmation();
      }, error => {
        console.log('error', error);
        this.toastr.error(error);
        this.loader.hide();
      });
    } else {
      this.closeConfirmation();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
  }

  close() {
    this.listFilesModal.hide();
  }

  activeInactive(file) {
    this.confirmActiveModal.show(file, this.clientId, this.ItemID);
  }

  confirmActive(val) {
    this.folderInfo.filter(x => {
      if (x.FolderFileID == val.FolderFileID)
        x.InOut = val.InOut;
    });
  }

  confirmationEvent(val) {
    this.confirmationDeleteFile(val);
  }

  editModalConfirm(val) {
    this.folderInfo.map(x => {
      if (x.FolderFileID == val.FolderFileID) {
        x.FileName = val.FileName;
        x.Description = val.Description;
      }
    });
  }

  public navigateToO365(link: string) {
    this.loader.show();
    this.sharedService.getO365Link(link).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Success === true && response.link) {
        window.open(response.link, '_blank');
      } else {
        if (response.hasOwnProperty("Message"))
          this.toastr.error(response.Message);
        else
          this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      throw error;
    });
  }

  downloadFile(item) {
    const url = '/portal3/ajax-updates/?rID=FolderFileObject&FolderFileID=' + item.FolderFileID;
    window.open(url, '_blank');
  }

  openSelectionModal(item) {
    this.fileOpenSelection.show(item);
  }
}
