import { Component, Input, OnInit } from '@angular/core';
import { Relationship } from '../../../../shared/models/relationship.model';

@Component({
  selector: 'pdf-relationships',
  templateUrl: './pdf-relationships.component.html',
  styleUrls: ['./pdf-relationships.component.scss']
})
export class PdfRelationshipsComponent implements OnInit {
  @Input() relationships: Relationship[];

  constructor() { }

  ngOnInit() {
  }

}
