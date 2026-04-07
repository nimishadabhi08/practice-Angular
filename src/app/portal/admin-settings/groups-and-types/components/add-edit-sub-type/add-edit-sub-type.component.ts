import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { ObjectType } from '../../agreement-types/models/response/agreement-subtypes.model';
import { SubTypeModel } from '../../agreement-types/models/sub-type.model';

@Component({
  selector: 'add-edit-sub-type',
  templateUrl: './add-edit-sub-type.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditSubTypeModal implements OnInit {
  @ViewChild('addEditSubTypeModal', { static: true }) public addEditSubTypeModal: ModalDirective;
  @Output() public submit = new EventEmitter();
  public containerType: string;
  public isEdit: boolean;
  public subTypeModel: SubTypeModel;
  public subTypeGroup: UntypedFormGroup;
  public typeOptions: any[];

  public get subTypeName(): AbstractControl { return this.subTypeGroup.get('subTypeName'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) { }

  ngOnInit() {
    this.subTypeGroup = this._fb.group({
      subTypeName: ['', [Validators.required, Validators.maxLength(256)]],
      selectedType: ['', [Validators.required]]
    });
  }

  public show(containerType: string, objectTypes: any[], subtype?: SubTypeModel) {  
    this.reset();

    this.containerType = containerType;

    objectTypes.forEach((item: any) => {
      const keys: string[] = Object.keys(item);
      this.typeOptions.push({
        label: item[keys[1]],
        value: item[keys[0]]
      });
    });

    if (subtype) {
      this.isEdit = true;
      this.subTypeModel = {...subtype};

      this.subTypeGroup.patchValue({
        subTypeName: this.subTypeModel.SubTypeName,
        selectedType: this.subTypeModel.TypeID ? this.subTypeModel.TypeID : ''
      });
    } else {
      this.subTypeGroup.patchValue({
        selectedType: this.typeOptions[0].value,
      });
    }
    
    this.addEditSubTypeModal.show();
  }

  private reset() {
    this.containerType = '';
    this.isEdit = false;
    this.subTypeModel = null;
    this.typeOptions = [];
    this.subTypeGroup.reset();
  }

  public close() {
    this.addEditSubTypeModal.hide();
  }

  public save(closeModal: boolean) {
    this.onSubmit(closeModal);
  }

  public async onSubmit(closeModal: boolean) {
    const subTypeID = this.isEdit ? this.subTypeModel.SubTypeID : 0;
    this.submit.emit({closeModal: closeModal, typeGroup: this.subTypeGroup, subTypeID: subTypeID});
  }

}
