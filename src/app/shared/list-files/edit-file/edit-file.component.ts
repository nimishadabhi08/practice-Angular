import { Component, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../shared.service';

@Component({
    selector: 'edit-file',
    templateUrl: './edit-file.template.html',
})

export class EditFileComponent {
    router: Router;
    file: any = {
        FileName: '',
        Description: ''
    };
    isRename: boolean;
    @ViewChild('editFileModal', { static: true }) public editFileModal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    constructor(router: Router, public sharedService: SharedService, 
        private toastr: ToastrService,private translate: TranslateService) {
        this.router = router;
    }

    show(file, isRename) {
        this.file = Object.assign({}, file);
        this.isRename = isRename;
        this.editFileModal.show();
    }

    close() {
        this.editFileModal.hide();
    }

    updateFile() {
        if (this.isRename) {
            this.sharedService.renameFile(this.file.FolderFileID, this.file.FileName).subscribe(response => {
                if (response.Save == 'Success') {
                    this.toastr.success(this.translate.instant('langFileNameUpdateSuccess'));
                    this.modalSave.emit(this.file);
                } else if (response.Save == 'Failed') {
                    this.toastr.error(this.translate.instant('langFileNameUpdateFailed'));
                }
                this.close();
            }, error => {
                console.log('error', error);
                this.toastr.error(error);
            });
        } else {
            this.sharedService.editFile(this.file.FolderFileID, this.file.Description).subscribe(response => {
                if (response.Save == 'Success') {
                    this.toastr.success(this.translate.instant('langFileDescriptionUpdateSuccess'));
                    this.modalSave.emit(this.file);
                } else if (response.Save == 'Failed') {
                    this.toastr.error(this.translate.instant('langFileDescriptionUpdateFailed'));
                }
                this.close();
            }, error => {
                console.log('error', error);
                this.toastr.error(error);
            });
        }
    }
}
