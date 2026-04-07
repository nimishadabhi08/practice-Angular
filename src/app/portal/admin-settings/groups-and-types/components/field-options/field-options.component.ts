import { Component, OnInit, ViewEncapsulation, Input, Output, EventEmitter } from '@angular/core';
import { FieldAttribute, FieldAttributesModel } from '../../models/field-attrs.model';

@Component({
  selector: 'field-options',
  templateUrl: './field-options.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class FieldOptionsComponent implements OnInit {
  @Input() attributes: FieldAttributesModel;

  @Output() editFields = new EventEmitter<FieldAttribute>();

  constructor() { }

  ngOnInit() {
  }

}
