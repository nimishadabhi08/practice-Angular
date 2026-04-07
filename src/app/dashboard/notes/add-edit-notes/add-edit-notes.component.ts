import { Component, ViewChild, HostBinding, Output, EventEmitter, OnInit, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { DashboardService } from '../../dashboard.service';
import { Notes, NotesVM } from '../notes.model';
import { AppConfig } from '../../../app.config';
import { Utilities } from './../../../services/utilities';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { KEYS } from '../../../services/keys';
import { DateFormatService } from '../../../services/date-format.service';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../../components/loader/loader.service';
import { PrimeOption } from '../../../shared/models/prime-option.model';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-edit-notes',
  templateUrl: './add-edit-notes.template.html',
  styleUrls: ['../../dashboard.style.scss'],
})
export class AddEditNotesModal implements OnInit {
  @Output() UpdateNotes = new EventEmitter<any>();
  @HostBinding('class') classes = 'account-edit';
  @ViewChild('addEditNotesModal', { static: true }) public addEditNotesModal: ModalDirective;
  @ViewChild('notesTitle') notesTitle: ElementRef;
  noteVM: NotesVM = new NotesVM();
  note: Notes = new Notes();
  ClientID: number = 0;
  uploadingFile: boolean = false;
  noteId: number = 0;
  config: any;
  loading = false;
  user: any;
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  noteBit: boolean = false;
  userType: any = "1";
  isAdd: boolean = false;

  public userTypeOptions: PrimeOption[];

  constructor(
    public translate: TranslateService,
    private dashboardService: DashboardService,
    private storageManager: LocalStoreManager,
    private _config: AppConfig,
    protected utilities: Utilities,
    private _dateFormatService: DateFormatService,
    private _toastr: ToastrService,
    private loader: LoaderService,
  ) {
    this.config = _config.getConfig();
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() { }

  show(note?: NotesVM) {

    this.userTypeOptions = [];
    this.userTypeOptions.push({
      label: this.translate.instant('langAllUserTypes'),
      value: "1"
    });

    this.userTypeOptions.push({
      label: this.translate.instant('langAdminsOnly'),
      value: "2"
    });

    this.userTypeOptions.push({
      label: this.translate.instant('langAllUsersExpectAdmins'),
      value: "3"
    });

    this.loader.show();
    this.getDateTimeFormat();
    localStorage.removeItem('noteId');
    if (note) {
      note.StartDate = note.StartDate ? new Date(note.StartDate) : undefined;
      note.EndDate = note.EndDate ? new Date(note.EndDate) : undefined;
      this.noteVM = note;
      this.noteId = this.noteVM.GlobalNoteID;
      this.noteBit = note.NoteBit;
      if (this.noteVM.UserType)
        this.noteVM.UserType = this.noteVM.UserType.toString();
      localStorage.setItem('noteId', this.noteId.toString());
      this.isAdd = false;
    } else {
      this.isAdd = true;
      this.addNote();
    }



    this.loader.hide();
    this.addEditNotesModal.show();
    setTimeout(() => {
      this.notesTitle.nativeElement.focus();
    }, 1000)
  }

  private addNote() {
    this.note = new Notes();
    this.dashboardService.AddNotes(this.note).subscribe(response => {
      if (response.Status !== 'Success') {
        this._toastr.error('Error while adding Note');
      } else {
        this.noteVM = new NotesVM();
        this.noteVM.GlobalNoteID = response.NewID;
        this.noteId = this.noteVM.GlobalNoteID;
        this.noteBit = false;
        this.userType = "";
      }

    }, error => {
      this._toastr.error('Error while adding Note');
      throw error;
    });
  }

  close() {
    this.UpdateNotes.emit();
    this.addEditNotesModal.hide();
  }

  editNote(event?) {
    this.loader.show();
    if (this.noteVM.StartDate && this.noteVM.EndDate && this.noteVM.EndDate < this.noteVM.StartDate) {
      alert('End Date should be greater than Start Date');
      this.loader.hide();
    } else {
      this.note = {
        id: this.noteVM.GlobalNoteID ? this.noteVM.GlobalNoteID : undefined,
        Title: this.noteVM.Title,
        StartDate: this.noteVM.StartDate ? this.getFormattedDate(this.noteVM.StartDate) : '',
        EndDate: this.noteVM.EndDate ? this.getFormattedDate(this.noteVM.EndDate) : '',
        GlobalNote: this.noteVM.Notes,
        NoteBit: this.noteBit,
        UserType: this.noteVM.UserType
      };

      this.dashboardService.editNotes(this.note).subscribe(response => {
        if (response.status !== 'success') {
          this._toastr.error('Error while saving Note');
        }

        this.loader.hide();
        this.UpdateNotes.emit(event);
        this.close();
      }, error => {
        this._toastr.error('Error while saving Note');
        throw error;
      });
    }
  }

  options() {
    return this.utilities.options(this.config, this.noteId, 'GlobalNote');
  }

  getFormattedDate(date) {
    let da;
    if (date.getDate() < 10) {
      da = '0' + date.getDate();
    } else
      da = date.getDate();

    let ma;
    if ((date.getMonth() + 1) < 10) {
      ma = '0' + (date.getMonth() + 1);
    } else
      ma = date.getMonth() + 1;
    return date.getFullYear() + '/' + ma + '/' + da;
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

  notebit($event) {
    this.noteBit = !this.noteBit;
  }
}
