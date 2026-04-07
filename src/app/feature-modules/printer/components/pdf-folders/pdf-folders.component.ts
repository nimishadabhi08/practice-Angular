import { Component, Input, OnInit } from '@angular/core';
import { Folder } from '../../../../shared/models/folder.model';
declare let moment: any;

@Component({
  selector: 'pdf-folders',
  templateUrl: './pdf-folders.component.html',
  styleUrls: ['./pdf-folders.component.scss']
})
export class PdfFoldersComponent implements OnInit {
  public moment = moment;
  @Input() folders: Folder[];
  @Input() dateFormatForMoment: string;

  constructor() { }

  ngOnInit() {
  }

}
