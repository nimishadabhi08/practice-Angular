import { Component, OnInit, Input, Output, EventEmitter, HostListener, ViewChild, HostBinding } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { SharedService } from '../shared.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import htmldiff from '../../../assets/script/htmldiff.js';
declare let moment: any;

@Component({
  selector: 'note-revisions',
  templateUrl: './note-revisions.component.html',
  styleUrls: ['./note-revisions.component.scss']
})



export class NoteRevisionsComponent implements OnInit {
  @HostBinding('style.z-index') zIndex = 3;
  @ViewChild('noteRevisionModal', { static: true }) public noteRevisionModal: ModalDirective;

  @Input() notes: any;
  @Input() itemType: any;
  @Input() itemId: any;
  @Input() clientId: any;

  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  revisedText: any;
  showRevisedText: boolean = false;

  moment = moment;

  @Input() dateFormatForMoment: string;

  selectedRevision: any = "";
  current_user: any;
  compareRevision: boolean = false;
  firstCompareValue: any = "";
  secondCompareValue: any = "";
  comparisionValue: any;
  constructor(
    private toastr: ToastrService,
    private sanitizer: DomSanitizer,
    private sharedService: SharedService,
    private translate: TranslateService,
    private storageManager: LocalStoreManager,
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    var self = this;
    setTimeout(function () {
      self.noteRevisionModal.show();
    },500)
  }

  show(notes, itemType, itemId, clientId) {
    //this.notes = notes;
    //this.itemType = itemType;
    //this.itemId = itemId;
    //this.clientId = clientId;
    //this.noteRevisionModal.show();
  }

  onChange(val,type?) {

    var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == val)
    if (!type) {
      if (revision.length > 0) {
        this.revisedText = this.sanitizer.bypassSecurityTrustHtml(revision[0].RevisionText);
      }
      else
        this.revisedText = "";

      this.showRevisedText = true;


      const successMessageList = document.querySelectorAll('.copySuccessMessage');
      successMessageList.forEach(i => {
        if (i && !i.classList.contains('d-none')) {
          i.classList.add('d-none');
        }
      });
    }
    else {
      this.comparisionValue = '';
      if (type == 'firstCompareValue') 
        this.firstCompareValue = this.sanitizer.bypassSecurityTrustHtml(revision[0].RevisionText);
      else
        this.secondCompareValue = this.sanitizer.bypassSecurityTrustHtml(revision[0].RevisionText);
    }
    
  }

  copyTextToClipboard(event, htmlString: string) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = htmlString;
    
    const selBox = document.createElement('textarea');
    selBox.style.position = 'fixed';
    selBox.style.left = '0';
    selBox.style.top = '0';
    selBox.style.opacity = '0';
    selBox.value = wrapper.firstElementChild.innerHTML;
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);

    const clickedButton = event.target;
    const successMessage = clickedButton.nextElementSibling;
    successMessage.classList.remove('d-none');

    this.toastr.success('Copy to clipboard');
  }

  close() {
    this.noteRevisionModal.hide();
    this._emitter.emit("");
  }

  restoreRevision() {

    var revision = this.selectedRevision.split("-");

    if (revision.length > 0) {
      this.sharedService.restoreNoteRevision(
        revision[1], this.itemId, this.itemType, revision[0]).subscribe(response => {
          if (response) {
            if (response.Status && response.Status == false) {
              this.toastr.error(response.Message);
            }
            else {
              this.toastr.success(response.Message);
              this._emitter.emit(this.selectedRevision);
            }
          }

        }, error => {
          console.log('error: ', error);
          this.toastr.error(this.translate.instant('langRestoreNotesError'));
        });
    }
  }

  compareRevisions() {
    this.compareRevision = true;
  }
  compare() {
    if (this.firstCompareValue && this.secondCompareValue) 
      this.comparisionValue = htmldiff(this.firstCompareValue['changingThisBreaksApplicationSecurity'], this.secondCompareValue['changingThisBreaksApplicationSecurity']);
    }


  closeCompare() {
    this.firstCompareValue = '';
    this.secondCompareValue = '';
    this.compareRevision = false;
    this.comparisionValue = '';
  }
}
