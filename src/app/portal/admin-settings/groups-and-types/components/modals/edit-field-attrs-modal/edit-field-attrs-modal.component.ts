import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { AttributeFieldType } from '../../../enums/attr-field-type.enum';
import { FieldAttribute } from '../../../models/field-attrs.model';
import { FieldTypeAttrChangeModel } from '../../../models/field-type-attr-change.model';
import { FieldTypeAttributesModel, FieldTypeAttrsField } from '../../../models/field-type-attrs.model';

@Component({
  selector: 'app-edit-field-attrs-modal',
  templateUrl: './edit-field-attrs-modal.component.html',
  styleUrls: ['./edit-field-attrs-modal.component.scss']
})
export class EditFieldAttrsModalComponent implements OnInit {
  @ViewChild('editFieldAttrsModal', { static: true }) public modal: ModalDirective;
  @Output() fieldChange = new EventEmitter<FieldTypeAttrChangeModel>();
  fieldAttrs: FieldTypeAttributesModel;
  field: FieldAttribute;
    saving: boolean;

  constructor() { }

  ngOnInit() {
  }

  show(fieldAttrs: FieldTypeAttributesModel, field: FieldAttribute) {
    this.fieldAttrs = fieldAttrs;
    this.field = field;
    this.modal.show();
  }

  onHide() {

  }

  close() {
    this.modal.hide();
  }

  onFieldHiddenChange(field: FieldTypeAttrsField, event: any) {
    const checked = event.target.checked;
    field.Hidden = checked;

    const updatedField: FieldTypeAttrChangeModel = {
      Attribute: AttributeFieldType.HIDDEN.toString(),
      ItemTypeID: this.fieldAttrs.TypeID,
      FieldName: field.FieldName,
      FieldTitle: field.FieldTitle,
      Value: field.Hidden,
      ItemTypeName: this.field.Type,
    }

    this.fieldChange.emit(updatedField);
  }

  onFieldRequiredChange(field: FieldTypeAttrsField, event: any) {
    const checked = event.target.checked;
    field.Required = checked;

    const updatedField: FieldTypeAttrChangeModel = {
      Attribute: AttributeFieldType.REQUIRED.toString(),
      ItemTypeID: this.fieldAttrs.TypeID,
      FieldName: field.FieldName,
      FieldTitle: field.FieldTitle,
      Value: field.Required,
      ItemTypeName: this.field.Type,
    }

    this.fieldChange.emit(updatedField);
  }

  reload(fieldAttrs: FieldTypeAttributesModel) {
    this.fieldAttrs = fieldAttrs;
  }
}
