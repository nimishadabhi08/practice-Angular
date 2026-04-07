import { Component, ViewChild, Output, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { FileUpload } from 'primeng/fileupload';
import { LoaderService } from '../../components/loader/loader.service';
import { SharedService } from '../shared.service';


@Component({
  selector: 'add-files',
  templateUrl: './add-files.template.html',
})

export class AddFilesModalComponent {
  uploadedFiles: any[] = [];
  folderInfo: any;
  clientId: any;
  form: any;
  loading: boolean = false;

  uploadFileCount = 0;
  fileList: any;

  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('addFilesModal', { static: true }) public addFilesModal: ModalDirective;
  @ViewChild('form', { static: true }) public formUpload: FileUpload;

  constructor(
    protected sharedService: SharedService, 
    public toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService
  ) { }


  doUploadFile() {
    var self = this;
    var doNext = function () {
      self.uploadFileCount++;
      self.doUploadFile();
    }
    if (this.uploadFileCount < this.fileList.length) {
      let status = true;
      this.uploadedFiles.filter(x => {
        if (x.toUpperCase() == this.fileList[this.uploadFileCount].name.toUpperCase())
          status = false;
      });
      if (status) {
        let url = `${'&ItemID='}${this.folderInfo.ItemID}`;
        url += `${'&ClientID='}${this.clientId}`;
        url += `${'&FolderID='}${this.folderInfo.FolderID}`;
        url += `${'&FolderTypeID='}${'1'}`;
        url += `${'&JSON='}${'1'}`;
        const formData: FormData = new FormData();
        formData.append('file', this.fileList[this.uploadFileCount], this.fileList[this.uploadFileCount].name);
        this.sharedService.uploadFile(url, formData).subscribe(response => {
          if (response) {
            if (response.Error) {
              this.toastr.error(response.Error, "Error", {
                enableHtml: true
              });
              doNext();
            } else {
              this.uploadedFiles.push(response.FileName);
              this.modalSave.emit(response);
              this.toastr.success(response.FileName + " " + this.translate.instant('langUploadSuccess'));
              doNext();
            }
            /*this.loader.hide();*/
          } else {
            this.toastr.error(this.translate.instant('langFileUploadFailed'));
            //this.loader.hide();
            doNext();
          }
        }, error => {
          this.toastr.error(this.translate.instant('langFileUploadFailed'));
          //this.loader.hide();
          doNext();
        });
      }
      else
        doNext();
    }
    else {
      this.getFolderGallery(this.folderInfo, this.clientId);
      this.loader.hide();
    }
  }

  show(folder, clientId) {
    if (this.form)
      this.form.clear();
    this.clientId = clientId;
    if (this.clientId == "" || this.clientId == null)
      this.clientId = 0;

    this.folderInfo = folder;
    this.uploadedFiles = [];
    this.addFilesModal.show();    
  }

  addFiles(folder,clientID,files){
    if (this.form)
      this.form.clear();
    this.clientId = clientID;
    if (this.clientId == "" || this.clientId == null)
      this.clientId = 0;
    this.folderInfo = folder;
    this.uploadedFiles = [];
    this.uploadFiles(files);
  }

  uploadFiles(files){
    this.loader.show();
    this.fileList = files;
    this.uploadFileCount = 0;
    if (this.fileList.length > 0)
      this.doUploadFile();
  }

  onUpload(event, form) {
    this.fileList = event.files;
    this.form = form;
    this.uploadFileCount = 0;
    if (this.fileList.length > 0)
      this.doUploadFile();
  }

  close() {
    if (this.form)
      this.form.clear();
    this.addFilesModal.hide();
  }

  getFolderGallery(folder, clientId) {
    if (!folder.gallery) {
      this.loader.show();
      this.sharedService.getFolderGallery(folder.ItemID, clientId, folder.ItemType, folder.FolderID).subscribe(res => {
        if (res.files) {
          folder.gallery = res.files;
          this.loader.hide();
        }
      });
    }
  }
}
