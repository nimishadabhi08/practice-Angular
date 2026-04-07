import { Component, Input, OnInit } from '@angular/core';
import { Interaction } from '../../../../shared/models/interaction.model';
declare let moment: any;

@Component({
  selector: 'pdf-interactions',
  templateUrl: './pdf-interactions.component.html',
  styleUrls: ['./pdf-interactions.component.scss']
})
export class PdfInteractionsComponent implements OnInit {
  public moment = moment;
  @Input() interactions: Interaction[];
  @Input() dateFormatForMoment: string;

  constructor() { }

  ngOnInit() {
  }

}
