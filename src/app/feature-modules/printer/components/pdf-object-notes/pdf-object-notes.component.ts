import { Component, Input, OnInit } from '@angular/core';
import { ObjectNote } from '../../../../shared/models/object-note.model';
declare let moment: any;


@Component({
  selector: 'pdf-object-notes',
  templateUrl: './pdf-object-notes.component.html',
  styleUrls: ['./pdf-object-notes.component.scss']
})
export class PdfObjectNotesComponent implements OnInit {
  public moment = moment;
  @Input() objectNotes: ObjectNote[];
  @Input() dateFormatForMoment: string;

  constructor() { }

  ngOnInit() {
  }

}
