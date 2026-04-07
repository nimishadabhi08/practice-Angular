import { Component, Input, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { DevicesService } from '../../devices.service';
import { Utilities } from './../../../../services/utilities';
import { AppConfig } from './../../../../app.config';
import { HttpParams } from '@angular/common/http';
import { SharedService } from '../../../../shared/shared.service';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'edit-notes',
  templateUrl: './edit-notes.template.html',
  styleUrls: ['../../../portal.style.scss'],
})

export class EditNotesModalComponent {
  loading: boolean = false;
  user: any;
  deviceID: any;
  note: any;
  config: any;
  notesDescriptionLengthError: boolean = false;

  @ViewChild('editNotesModal', { static: true }) public editNotesModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    private router: Router, 
    private storageManager: LocalStoreManager, 
    private toastr: ToastrService, 
    private devicesServices: DevicesService, 
    protected utilities: Utilities,
    private sharedService: SharedService,
    private _config: AppConfig,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.config = _config.getConfig();
  }

  show(note, deviceID) {
    this.notesDescriptionLengthError = false;
    this.note = Object.assign({}, note);
    this.deviceID = deviceID;
    this.editNotesModal.show();
    this.sharedService.resetZoom();
  }

 

  checkLength() {
    if (this.note.Description == 250) {
      this.notesDescriptionLengthError = true;
    } else {
      this.notesDescriptionLengthError = false;
    }
  }

  saveNotes() {
    if (this.notesDescriptionLengthError) {
      return;
    }
    this.loader.show();
    let body = new HttpParams();

    this.note.Notes = this.note.Notes == 'null' ? '' : this.note.Notes;

    body = body.set('EditDescription', this.note.Description ? this.note.Description : '');
    body = body.set('EditNotes', this.note.Notes ? this.note.Notes : '');
    body = body.set('DeviceID', this.deviceID);

    this.devicesServices.editNotes(this.note.NoteID, body)
      .subscribe(response => {
        if (response) {
          if (response.Save == 'Success') {
            this.toastr.success(this.translate.instant('langNotesUpdateSucess'));
            this.modalSave.emit(this.note);
          } else {
            this.toastr.error(this.translate.instant('langUpdatinGNotesError'));
          }          
          this.close();
          this.loader.hide();
        }

      });
  }

  close() {
    this.editNotesModal.hide();
    this.sharedService.resetZoom();
  }
 
  options() {
    var options = this.utilities.options(this.config, this.deviceID, 'Device');
    return options;
  }

}
