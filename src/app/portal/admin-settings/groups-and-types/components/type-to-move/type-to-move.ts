import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { OriginalType } from '../../account-types/models/original-type.model';
import { ContainerTypes } from '../../account-types/models/container-types';

@Component({
  selector: 'type-to-move',
  templateUrl: './type-to-move.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class TypeToMoveModal implements OnInit {
  private _originalType: OriginalType;
  @ViewChild('typeToMoveModal', { static: true }) public typeToMoveModal: ModalDirective;
  @Output() public submit = new EventEmitter();
  public containerType: string;
  public typeToMoveGroup: UntypedFormGroup;
  public typeOptions: any[];  

  constructor(
    private _fb: UntypedFormBuilder
  ) { }

  ngOnInit() {
    this.typeToMoveGroup = this._fb.group({
      selectedType: ['', [Validators.required]],
    });
  }

  public show(containerType: string, typeList: any[], originalType: OriginalType) {  
    this.reset();

    this.containerType = containerType;
    this._originalType = originalType;

    //if (containerType !== ContainerTypes.FACILITY_TYPE) {
    //  typeList.shift();
    //}

    typeList.forEach(item => {
      const values = Object.values(item);

      this.typeOptions.push({
        label: values[1],
        value: values[0]
      });
    });

    this.typeToMoveGroup.patchValue({
      selectedType: this.typeOptions[0].value
    });

    this.typeToMoveModal.show();
  }

  private reset() {
    this._originalType = null;
    this.typeToMoveGroup.reset();
    this.containerType = '';
    this.typeOptions = [];
  }

  public close() {
    this.typeToMoveModal.hide();
  }

  public async onSubmit() {
    const moveToItemTypeName: string = this.typeOptions.find(i => i.value === this.typeToMoveGroup.value.selectedType).label;
    this.submit.emit({typeToMoveGroup: this.typeToMoveGroup, originalType: this._originalType, moveToItemTypeName: moveToItemTypeName});
  }

}
