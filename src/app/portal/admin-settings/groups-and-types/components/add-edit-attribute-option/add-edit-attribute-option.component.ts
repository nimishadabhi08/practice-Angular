import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ObjectTypeClass, ObjectTypeIcon } from '../../account-types/models/response/account-types.model';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Type } from '../../account-types/models/type.model';

@Component({
  selector: 'add-edit-attribute-option',
  templateUrl: './add-edit-attribute-option.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditAttributeOptionModal implements OnInit {
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: ModalDirective;
  @Output() public submit = new EventEmitter();
  public containerType: string;
  public isEdit: boolean;
  public typeModel: Type;
  public typeGroup: UntypedFormGroup;

  public get typeName(): AbstractControl { return this.typeGroup.get('typeName'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) { }

  ngOnInit() {
    const deviceValidator = this.containerType === 'Device' ? [Validators.required, Validators.maxLength(256)] : [];

    this.typeGroup = this._fb.group({
      typeName: ['', [Validators.required, Validators.maxLength(256)]],
      description: [''],
    });
  }

  public show(containerType: string, type?: Type) {  
    this.reset();

    this.containerType = containerType;

    if (type) {
      this.isEdit = true;
      this.typeModel = {...type};

      this.typeGroup.patchValue({
        typeName: this.typeModel.TypeName,
        description : this.typeModel.Description
      });
    } 
    
    this.addEditTypeModal.show();
  }

  private reset() {
    this.containerType = '';
    this.isEdit = false;
    this.typeModel = null;
    this.typeGroup.reset();
  }

  public close() {
    this.addEditTypeModal.hide();
  }

  public save(closeModal: boolean) {
    this.onSubmit(closeModal);
  }

  public async onSubmit(closeModal: boolean) {
    const typeID = this.isEdit ? this.typeModel.TypeID : 0;
    this.submit.emit({closeModal: closeModal, typeGroup: this.typeGroup, typeID: typeID});
  }

}
