import { Component, OnInit, ViewEncapsulation, ViewChild, Input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { TypeService } from '../type.service';
import { Type } from '../account-types/models/type.model';
import { FieldValue } from './models/fieldvalue.model';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-object-field-values',
  templateUrl: './object-field-values.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class ObjectFieldValuesComponent implements OnInit {

  @ViewChild('editFieldValueModal', { static: true }) public editFieldValueModal: ModalDirective;

  @Input() itemType: string;
  @Input() fieldType: string;
  @Input() fieldTypeLabel: string;
  @Input() gridTypeHeader: string = "Value";

  public loading: boolean;
  public fieldValues: FieldValue[];
  public fieldValue: FieldValue;

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  private _confirmationType: string = '';
  private _deleteItemTypeName: string;

  public options: any[] = [];

  public fieldGroup: UntypedFormGroup;

  public get fieldName(): AbstractControl { return this.fieldGroup.get('fieldName'); }

  constructor(
    private _fb: UntypedFormBuilder,
    private _toastr: ToastrService,
    private _router: Router,
    private _service: TypeService
  ) {

    
  }

  ngOnInit() {

    this.fieldGroup = this._fb.group({
      fieldName: ['', [Validators.required, Validators.maxLength(256)]],
    });

    this.getFieldValues();
  }

  public async getFieldValues() {
    try {
      this.loading = true;

      const response = await this._service.getObjectFieldValues(this.itemType, this.fieldType).toPromise();

      if (response.Error) {
        this._toastr.error(response.Error);
      } else {
        this.fieldValues = response;
      }
    } catch (error) {
      this._toastr.error("Error while getting " + this.itemType + " " + this.fieldType + ".");
      throw error;
    } finally {
      this.loading = false;
    }
  }

  public editFieldValue(fieldValue: FieldValue) {
    if (fieldValue) {
      
      this.fieldValue = { ...fieldValue };

      this.fieldGroup.patchValue({
        fieldName: this.fieldValue.Value
      });

      this.editFieldValueModal.show();
    }
  }

  public close() {
    this.editFieldValueModal.hide();
  }

  async save(closeModal) {
    const data = {
      Data: {
        ItemType: this.itemType,
        FieldType: this.fieldType,
        OldValue: this.fieldValue.Value,
        NewValue: this.fieldGroup.value.fieldName
      }
    };

    try {
      this.loading = true;

      const response = await this._service.updateObjectFieldValue(data).toPromise();

      if (response.Success === true) {
        this.getFieldValues();
        this._toastr.success(response.Message);

        if (closeModal) {
          this.close();
        }
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while updating value.`);
        console.log('response: ', response);
      }


    } catch (error) {
      this._toastr.error(`Error while updating value.`);
      throw error;
    } finally {
      this.loading = false;
    }
  }

  //public deleteType(type: Type) {
  //  this.isConfirmation = true;
  //  this.confirmationMessage = `Are you sure you want to delete Skill Type ${type.TypeName}?`;
  //  this.confirmationMessageHeader = `Delete ${this.containerType} Skill Type`;
  //  this.confirmationId = type.TypeID.toString();
  //  this._confirmationType = 'DeleteType';
  //  this._objectID = type.TypeID;
  //  this._deleteItemTypeName = type.TypeName ? type.TypeName : '';
  //}

  //public confirmationEvent(val) {
  //  switch (this._confirmationType) {
  //    case 'DeleteType': this.confirmDeleteType(val);
  //      break;
  //  }
  //}

  //private async confirmDeleteType(id) {
  //  const data = {
  //    ItemType: this.containerType,
  //    Data: {
  //      SkillTypeID: id,
  //      SkillType: this._deleteItemTypeName
  //    }
  //  };

  //  try {
  //    const response = await this._service.deleteAttributeOption(data).toPromise();

  //    if (response.Success === true) {
  //      this.getTypes();
  //      this._toastr.success(response.Message);
  //    } else if (response.Success === false) {
  //      this._toastr.error(response.Message);
  //    } else {
  //      this._toastr.error('Error while Skill Type');
  //      console.log('response: ', response);
  //    }

  //  } catch (error) {
  //    this._toastr.error('Error while deleting Skill Type');
  //    throw error;
  //  } finally {
  //    this.closeConfirmation();
  //  }
  //}

  //public closeConfirmation() {
  //  this.isConfirmation = false;
  //  this.confirmationMessage = '';
  //  this.confirmationMessageHeader = '';
  //  this.confirmationId = '';
  //  this._confirmationType = '';
  //}

}
