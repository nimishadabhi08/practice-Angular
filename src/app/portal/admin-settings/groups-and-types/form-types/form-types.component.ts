import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { FormTypesModel } from './models/response/form-types.model';
import { AddEditTypeModal } from '../components/add-edit-type/add-edit-type.component';
import { TypeService } from '../type.service';
import { AddEditClassModal } from '../components/add-edit-class/add-edit-class.component';
import { Type } from '../account-types/models/type.model';
import { TypeToMoveModal } from '../components/type-to-move/type-to-move';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { LoaderService } from '../../../../components/loader/loader.service';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { SharedService } from '../../../../shared/shared.service';

@Component({
  selector: 'app-form-types',
  templateUrl: './form-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class FormTypesComponent implements OnInit {
  public containerType: string = ContainerTypes.FORM_TYPE;
  public icon: string = IconList.FORM;
  public typeHeaders: string[];
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: AddEditTypeModal;
  @ViewChild('addEditClassModal', { static: true }) public addEditClassModal: AddEditClassModal;
  @ViewChild('typeToMoveModal', { static: true }) public typeToMoveModal: TypeToMoveModal;
  public typeListModel: FormTypesModel;
  public types: Type[];

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  private _confirmationType: string = '';
  private _objectID: number;
  private _deleteItemTypeName: string;

  public options: any[] = [];

  constructor(
    private _toastr: ToastrService,
    private _router: Router,
    private _service: TypeService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.getOptions();
    this.getTypes();
    this.getTypeHeaders();
  }

  ngOnInit() {
  }

  private getOptions() {
    this.options.push({
      option: `Add ${this.containerType} Type`,
      icon: 'fa fa-edit',
      value: 'true'
    });
  }

  public onOptionClick(option) {
    switch (option.option) {
      case `Add ${this.containerType} Type`:
        this.addType();
        break;
    }
  }

  private getTypeHeaders() {
    this.typeHeaders = [
      `${this.containerType} Types`,
      'Default Description',
      'Options'
    ];
  }

  public async getTypes() {
    try {
      this.loader.show();

      const response = await this._service.getTypes(this.containerType).toPromise();

      this.typeListModel = response;

      this.sharedService.setAdminSettingsTitle(response, "");

      this.types = [];
      for (let i = 0; i < this.typeListModel.FormTypes.length; i++) {
        const item = this.typeListModel.FormTypes[i];
        this.types.push({
          TypeName: item.FormType,
          TypeID: item.FormTypeID,
          Description: item.Description,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: undefined,
          ClassName: undefined
        });
      }
    } catch (error) {
      this._toastr.error(`Error while getting ${this.containerType} Types.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public addType() {
    this.addEditTypeModal.show(this.containerType);
  }

  public editType(type: Type) {
    this.addEditTypeModal.show(this.containerType, null, type);
  }

  public deleteType(type: Type) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete ${this.containerType} Type ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${this.containerType} Type`;
    this.confirmationId = type.TypeID.toString();
    this._confirmationType = 'DeleteType';
    this._objectID = type.TypeID;
    this._deleteItemTypeName = type.TypeName ? type.TypeName : '';
  }

  public confirmationEvent(val) {
    switch (this._confirmationType) {
      case 'DeleteType': this.confirmDeleteType(val);
        break;
    }
  }

  private async confirmDeleteType(id) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ItemTypeID: id,
        ItemTypeName: this._deleteItemTypeName
      }
    };

    try {
      const response = await this._service.deleteType(data).toPromise();

      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message, null, { timeOut: 5000 });

        if (response.Message === `Please select a ${this.containerType} Type to move!`) {
          const originalType = {
            OriginalTypeId: id,
            OriginalTypeName: this._deleteItemTypeName
          };

          const types = `${this.containerType}Types`;
          this.typeToMoveModal.show(this.containerType, response[types], originalType);
        }

      } else {
        this._toastr.error('Error while deleting Type');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Type');
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this._confirmationType = '';
  }

  public async onAddEditType(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        FormTypeID: event.typeID,
        FormType: event.typeGroup.value.typeName,
        Description: event.typeGroup.value.description
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveType(data).toPromise();

      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
        GlobalConstants.typeChange = true;

        if (event.closeModal) {
          this.addEditTypeModal.close();
        }

      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while saving Type.`);
        console.log('response: ', response);
      }

      
    } catch (error) {
      this._toastr.error(`Error while saving Type.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }  

  public async onSelectedTypeToMove(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ItemTypeID: event.originalType.OriginalTypeId,
        ItemTypeName: event.originalType.OriginalTypeName,
        MoveToItemTypeID: event.typeToMoveGroup.value.selectedType,
        MoveToItemTypeName: event.moveToItemTypeName
      }
    };

    try {
      const response = await this._service.deleteType(data).toPromise();

      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while moving Type');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Type');
      throw error;
    } finally {
      this.typeToMoveModal.close();
    }
  }

}
