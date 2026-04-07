import { AfterContentChecked, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../../components/loader/loader.service';
import { AppConfig } from '../../../app.config';
import { KEYS } from '../../../services/keys';
import { Utilities } from '../../../services/utilities';
import { AddFilesModalComponent } from '../../add-files/add-files.component';
import { ListFilesModalComponent } from '../../list-files/list-files.component';
import { SharedService } from '../../shared.service';
import { TranslateService } from '@ngx-translate/core';

declare let moment: any;

@Component({
  selector: 'folder-tab',
  templateUrl: './folder-tab.component.html',
  styleUrls: ['./folder-tab.component.scss']
})
export class FolderTabComponent implements OnInit, AfterContentChecked {
  @ViewChild('addFilesModal', { static: true }) addFilesModal: AddFilesModalComponent;
  @ViewChild('listFilesModal', { static: true }) listFilesModal: ListFilesModalComponent;
  
  // Inputs
  @Input() id: number;
  @Input() clientId: number;
  @Input() type: string;
  @Input() isActive: boolean;

  @Output() update = new EventEmitter();

  // Specific for the folders
  folderValue: any;
  folderName: string = '';
  folderDescription: string = '';
  isAddFolder: boolean = false;
  isFolderShowDeleted: boolean = false;
  deletedFolders: any;
  nonDeletedFolders: any;
  deletedFiles: any[] = [];
  isFolderDeleteFiles: boolean = false;
  overwriteExistingFiles: boolean = true;
  note: string;
  uploadFile: boolean = false;
  fileLists: boolean = false;
  uploadedFiles: any[] = [];
  foldersRequested: boolean = false;

  // Confirmation
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';

  currentUser: any;

  moment = moment;

  constructor(
    private sharedService: SharedService,
    private toastr: ToastrService,
    public utilities: Utilities,
    private config: AppConfig,
    private loader: LoaderService,
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.currentUser = this.getCurrentUser();
  }

  ngAfterContentChecked(): void {
    // Avoid requesting invalid folders or duplicate requests.
    if (this.id && (this.clientId || this.type.toLowerCase() == "kb" || this.type.toLowerCase() == "forminstance") && this.type && this.foldersRequested === false && this.isActive) {
      this.getFolders();
      this.foldersRequested = true;
    }
  }

  getFolders() {
    this.loader.show();
    this.sharedService.getFolders(this.id, this.clientId, this.type)
      .subscribe(response => {
        if (response) {
          this.deletedFolders = response.Folders.filter(x => x.Deleted == true);
          this.nonDeletedFolders = response.Folders.filter(x => x.Deleted == false);
          response.Folders.filter(x => {
            x.Files.filter(y => {
              if (y.Deleted == true) {
                this.deletedFiles.push({
                  FolderFileID: y.FolderFileID,
                  FileName: y.FileName,
                  Description: y.Description,
                  SubmitBy: y.SubmitBy,
                  mod_date: y.mod_date,
                  FolderName: x.Name,
                  FolderDescription: x.Description,
                  FolderID: x.FolderID,
                  Deleted: y.Deleted,
                  InOut: y.InOut,
                  InOutNotes: y.InOutNotes,
                  SubmitDate: y.SubmitDate,
                  SubmitTime: y.SubmitTime
                });
              }
            });
          });
          this.folderValue = this.nonDeletedFolders;
          if (this.deletedFolders.length > 0 || this.deletedFiles.length > 0) {
            this.isFolderShowDeleted = true;
          } else
            this.isFolderShowDeleted = undefined;
          if (this.deletedFiles.length > 0)
            this.isFolderDeleteFiles = true;
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  /**
   * Gets the current_user object parsed from the localStorage.
   * 
   * @returns the parsed current_user object from the JSON string
   */
  getCurrentUser() {
    let currentUser = null;

    try {
      const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
      currentUser = JSON.parse(currentUserStr);
    }
    catch (err) {
      console.error(err);
    }

    return currentUser;
  }

  trashDeleted() {
    this.loader.show();
    this.sharedService.trashDeleted(this.type, this.id, this.clientId).subscribe(response => {
      if (response.Delete == 'Success') {
        this.toastr.success(this.translate.instant('langFolderFilesDeletedSuccess'));
        this.deletedFolders = [];
        this.deletedFiles = [];
        this.isFolderShowDeleted = undefined;
        this.isFolderDeleteFiles = false;
        this.folderValue = this.nonDeletedFolders;
      } else
        this.toastr.error(this.translate.instant('langFolderFilesDeletedFailed'));
        this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  showDeleted(val) {
    if (val) {
      this.folderValue = this.deletedFolders.concat(this.nonDeletedFolders);
      if (this.deletedFolders.length > 0 || this.deletedFiles.length > 0) {
        this.isFolderShowDeleted = false;
        this.isFolderDeleteFiles = true;
      }
    } else {
      this.folderValue = this.nonDeletedFolders;
      this.isFolderShowDeleted = true;
      this.isFolderDeleteFiles = false;
    }
  }

  addNewFolder() {
    this.sharedService
      .addFolder(this.type, this.folderName, this.folderDescription, this.overwriteExistingFiles, this.id.toString(),
        this.clientId.toString(),
      )
      .subscribe(response => {
        this.deletedFolders = response.Folders.filter(x => x.Deleted == true);
        this.nonDeletedFolders = response.Folders.filter(x => x.Deleted == false);
        this.folderValue = this.nonDeletedFolders;
        if (this.deletedFolders.length > 0) {
          this.isFolderShowDeleted = true;
        } else
          this.isFolderShowDeleted = undefined;
        this.isAddFolder = false;
        this.folderName = '';
        this.folderDescription = '';
        this.toastr.success(this.translate.instant('langFolderAddedSuccess'));

        this.update.emit();
      }, error => {
        this.toastr.error(error);
      });

  }

  deleteFolder(folderId) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete folder ?';
    this.confirmationMessageHeader = 'Delete Folder';
    this.confirmationId = folderId;
    this.confirmationType = 'Folder';
  }

  confirmDeleteFolder(val: number) {
    if (val) {
      this.sharedService.deleteFolder(val, this.clientId).subscribe(response => {
        if (response) {
          if (response.Delete == 'Success') {
            const newfolder = this.nonDeletedFolders.filter(x => x.FolderID == val)[0];
            this.nonDeletedFolders = this.nonDeletedFolders.filter(x => x.FolderID != val);
            this.folderValue = this.nonDeletedFolders;
            newfolder.Deleted = true;
            this.deletedFolders.push(newfolder);
            this.isFolderShowDeleted = true;
            this.toastr.success(this.translate.instant('langFolderDeleteSuccess'));
            this.update.emit();
          } else if (response.Delete == 'Failed') {
            this.toastr.error(this.translate.instant('langFolderDeleteFailed'));
          }

          this.closeConfirmation();
        }
      }, error => {
        this.toastr.error(error);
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
    this.confirmationType = '';
  }

  updateFolder(field, folder) {
    let value;
    if (field == 'Name')
      value = folder.Name;
    else if (field == 'OverwriteExistingFiles')
      value = folder.OverwriteExistingFiles;
    else
      value = folder.Description;

    this.sharedService.updateFolder(folder.FolderID, field, value).subscribe(response => {
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langFolderUpdated'));
          this.update.emit();
        } else if (response.Save == 'Failed') {
          this.toastr.error(this.translate.instant('langFolderUpdatedFailed'));
        }
      }
    }, error => {
      console.log('error', error);
      this.toastr.error(this.translate.instant('langFolderUpdatedFailed'));
    });
  }

  restoreFolder(folder) {
    this.loader.show();
    const id = folder.FolderID;
    this.sharedService.restoreFolder(folder.FolderID).subscribe(response => {
      if (response) {
        if (response.Restore == 'Success') {
          const newfolder = this.deletedFolders.filter(x => x.FolderID == id)[0];
          newfolder.Deleted = false;
          this.nonDeletedFolders.push(newfolder);
          this.folderValue = this.nonDeletedFolders;
          this.deletedFolders = this.deletedFolders.filter(x => x.FolderID != id);
          this.isFolderShowDeleted = true;
          this.isFolderDeleteFiles = false;
          if (this.deletedFolders.length == 0 && this.deletedFiles.length == 0) {
            this.isFolderShowDeleted = undefined;
          }
          this.toastr.success(this.translate.instant('langFolderRestoredSuccess'));
          this.update.emit();
        } else {
          this.toastr.error(this.translate.instant('langFolderRestoredFailed'));
        }

      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langFolderRestoredFailed'), error);
      this.loader.hide();
    });
  }

  copyFileUrl(UploadPermalink) {
    const permalink = UploadPermalink;
    let url = this.config.config.rootURL;
    url += '/v4/uploadlink?permalink=' + permalink;
    this.copyToClipboard(url);
  }

  copyToClipboard(value: string) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langLinkedCopied'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileLinkCopied'));
  }

  addFolder() {
    this.isAddFolder = true;
  }

  closeFolder() {
    this.isAddFolder = !this.isAddFolder;
    this.note = '';
  }

  uploadFiles(folder, fileList: any) {
    this.addFilesModal.addFiles(folder, this.clientId, fileList);
    this.update.emit();
  }

  fileList(folder) {
    this.listFilesModal.show(folder, this.clientId);
  }

  restoreFile(file) {
    this.loader.show();
    const id = file.FolderFileID;
    this.sharedService.restoreFile(file.FolderFileID).subscribe(response => {
      if (response) {
        if (response.Restore == 'Success') {
          const newfile = this.deletedFiles.filter(x => x.FolderFileID == id)[0];
          newfile.Deleted = false;
          this.nonDeletedFolders.filter(x => x.FolderID == newfile.FolderID)[0].Files.push({
            FolderFileID: newfile.FolderFileID,
            FileName: newfile.FileName,
            Description: newfile.Description,
            SubmitBy: newfile.SubmitBy,
            mod_date: newfile.mod_date,
            InOut: newfile.InOut,
            InOutNotes: newfile.InOutNotes,
            Deleted: false
          });
          this.folderValue = this.nonDeletedFolders;
          this.deletedFiles = this.deletedFiles.filter(x => x.FolderFileID != newfile.FolderFileID);
          this.isFolderShowDeleted = true;
          this.isFolderDeleteFiles = false;
          if (this.deletedFolders.length == 0 && this.deletedFiles.length == 0) {
            this.isFolderShowDeleted = undefined;
          }
          this.toastr.success(this.translate.instant('langFileRestoredSuccessfully'));
        } else if (response.Restore == 'Failed') {
          this.toastr.error(this.translate.instant('langFileRestoredFailed'));
        }
      }
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langFileRestoredFailed'), error);
      this.loader.hide();
    });
  }

  onUpload(event) {
    for (const file of event.files) {
      this.uploadedFiles.push(file);
    }
  }

  addFilesConfirmationModal(val) {
    if (val) {
      this.folderValue.map(x => {
        if (x.FolderID == val.FolderID) {
          x.Files.push(val);
        }
      });
    }
  }

  deleteFileConfirmation(val) {
    this.folderValue.map(x => {
      if (x.FolderID == val[0].FolderID) {
        x.Files = val;
        x.Files.filter(y => {
          if (y.Deleted == true) {
            this.deletedFiles.push({
              FolderFileID: y.FolderFileID,
              FileName: y.FileName,
              Description: y.Description,
              SubmitBy: y.SubmitBy,
              mod_date: y.mod_date,
              FolderName: x.Name,
              FolderDescription: x.Description,
              FolderID: x.FolderID,
              Deleted: y.Deleted,
              InOut: y.InOut,
              InOutNotes: y.InOutNotes,
            });
          }
        });
      }
    });

    if (this.deletedFolders.length > 0 || this.deletedFiles.length > 0) {
      this.isFolderShowDeleted = true;
    } else
      this.isFolderShowDeleted = undefined;
    if (this.deletedFiles.length > 0)
      this.isFolderDeleteFiles = true;

    this.update.emit();
  }

  confirmationEvent(val) {
    this.confirmDeleteFolder(val);
  }
}
