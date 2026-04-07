import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { AddEditTypeModal } from '../components/add-edit-type/add-edit-type.component';
import { TypeService } from '../type.service';
import { AddEditClassModal } from '../components/add-edit-class/add-edit-class.component';
import { Type } from '../account-types/models/type.model';
import { TypeToMoveModal } from '../components/type-to-move/type-to-move';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { FieldAttribute, FieldAttributesModel } from '../models/field-attrs.model';
import { FieldTypeAttrChangeModel } from '../models/field-type-attr-change.model';
import { FieldTypeAttrPostModel } from '../models/field-type-attr-post.model';
import { EditFieldAttrsModalComponent } from '../components/modals/edit-field-attrs-modal/edit-field-attrs-modal.component';

@Component({
  selector: 'app-credential-types',
  templateUrl: './credential-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CredentialTypesComponent implements OnInit {

  constructor(
    private _toastr: ToastrService,
    private _router: Router,
    private _service: TypeService
  ) {    
    
  }

  ngOnInit() {

  }
}
