import { Component, ViewChild, Output, EventEmitter, Input, AfterViewChecked } from '@angular/core';
import { DashboardService } from '../dashboard.service';
import { AddEditNotesModal } from './add-edit-notes/add-edit-notes.component';
import { NotesVM } from './notes.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { DateFormatService } from '../../services/date-format.service';
import { LoaderService } from '../../components/loader/loader.service';
declare let moment: any;

@Component({
  selector: 'app-notes',
  styleUrls: ['../dashboard.style.scss'],
  templateUrl: './notes.template.html'
})
export class NotesComponent implements AfterViewChecked {
  @ViewChild('addEditNotesModal', { static: true }) addEditNotesModal: AddEditNotesModal;
  @Output() getNotesEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() notes: NotesVM[] = [];
  loading = false;
  minimumValue = 3;
  notesCount;
  user: any;
  moment = moment;
  dateFormatForMoment: string;
  showAllNotes: boolean = false;

  constructor(
    private dashboardService: DashboardService, 
    private storageManager: LocalStoreManager,
    private _toastr: ToastrService,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
  ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.notesCount = this.minimumValue;
    this.getDateTimeFormat();
  }

  public getNotes(event?) {
    if (event) {
      event.stopPropagation();
    }

    this.getNotesEvent.emit(this.showAllNotes);
  }

  showHideAllNotes(showAll) {
    this.showAllNotes = showAll;
    this.getNotesEvent.emit(this.showAllNotes);
  }

  addNotes() {
    this.addEditNotesModal.show();
  }

  editNotes(note) {
    this.addEditNotesModal.show(note);
  }

  deleteNotes(note) {
    this.loader.show();
    this.dashboardService.deleteNotes(note.GlobalNoteID).subscribe(response => {
      this.loader.hide();
      if (response.status != 'success') {
        this._toastr.error('Error while deleting Note');
      } else {
        this.getNotes();        
        this._toastr.success('Note deleted successfully');
      }
    }, error => {
      console.log('error: ', error);
    });
  }

  seeAll(val) {
    if (val)
      this.notesCount = this.notes.length;
    else
      this.notesCount = this.minimumValue;
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;        
      });
  }

  ngAfterViewChecked() {
    const images = document.querySelectorAll('.editor-container img');
    if (images) {
      for (let i = 0; i < images.length; i++) {
          if (!images[i].classList.contains('w-100')) {
            images[i].classList.add('w-100');              
          }
      }      
    }
  }
}
