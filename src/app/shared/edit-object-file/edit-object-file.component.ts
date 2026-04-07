import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'edit-object-file',
  templateUrl: './edit-object-file.component.html',
  styleUrls: ['../../portal/portal.style.scss']
})
export class EditObjectFileComponent implements OnInit {  
  @Input() object: any;
  @Input() isUpload: boolean;
  @Input() fileName: string;
  @Input() fileNameRecover: string;
  @Output() fileNameChange: EventEmitter<string> = new EventEmitter<string>();
  @Input() fileDeleted: boolean | null;
  @Input() addPermission: boolean;
  @Input() deletePermission: boolean;
  @Input() clientId: number;
  @Input() type: string = '';
  @Output() deleteFileEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() recoverFileEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() addFileEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() turnOnIsUpload: EventEmitter<void> = new EventEmitter<void>();


  constructor(private translate: TranslateService, private toastr: ToastrService) { }

  ngOnInit() {
  }

  public deleteFile(object: any): void {
    this.deleteFileEvent.emit(object);
  }

  public recoverFile(object: any): void {
    this.recoverFileEvent.emit(object);
  }

  public addFile(event, form): void {
    this.addFileEvent.emit({event, form});
  }

  public allowAddFile(): void {
    this.turnOnIsUpload.emit();

    setTimeout(() => {
      const chooseButton = document.querySelector('.edit-object-file .ui-fileupload-buttonbar .ui-fileupload-choose').firstChild as HTMLInputElement;
      chooseButton.click();
    })
  }
  getAcceptFiles() {
    if (this.type == "Contact" || this.type == "Device")
      return ' .jpg, .jpeg,.png,.gif,.bmp';
    else
      return '';
  }
  fileChange(e) {
    if (this.type == "Contact" || this.type == "Device") {
      if (!e.files[0].type.includes('image')) {
        this.toastr.error(this.translate.instant('langUploadImageOnly'));
      }
    }
  }

  getTooltipType(type) {
    if (type == 'Add')
      return this.translate.instant('langAdd');
    else if (type == 'Delete')
      return this.translate.instant('langDelete');
    else if (type == 'Recover')
      return this.translate.instant('langRecover');
  }

  getTooltip(tooltipType) {
    var toolTipButtonType = this.getTooltipType(tooltipType);
    if (this.type == "Contact" || this.type == "Device") {
      return toolTipButtonType + ' ' + this.translate.instant('langImage');
    }
    else {
      return toolTipButtonType + ' ' + this.translate.instant('langFile');
    }
  }
}
