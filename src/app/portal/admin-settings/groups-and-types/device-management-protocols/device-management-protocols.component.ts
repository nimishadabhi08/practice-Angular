import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { TypeService } from '../type.service';
import { Type } from '../account-types/models/type.model';
import { DeviceManagementProtocolTypesModel } from './models/response/device-management-protocol-types.model';
import { AddEditAttributeOptionModal } from '../components/add-edit-attribute-option/add-edit-attribute-option.component';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { LoaderService } from '../../../../components/loader/loader.service';

@Component({
  selector: 'app-device-management-protocols',
  templateUrl: './device-management-protocols.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DeviceManagementProtocolsComponent implements OnInit {
  public containerType: string = ContainerTypes.DEVICE_PROTOCOL;
  public icon: string = IconList.DEVICE;
  public typeHeaders: string[];
  public subTypeHeaders: string[];
  public classHeaders: string[];
  public tabHeaders: string[];
  @ViewChild('addEditAttributeOptionModal', { static: true }) public addEditAttributeOptionModal: AddEditAttributeOptionModal;
  public typeListModel: DeviceManagementProtocolTypesModel;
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
  ) {
    this.getOptions();
   // this.getTypes();
    this.getTypeHeaders();
  }

  ngOnInit() {
  }

  private getOptions() {
    this.options.push({
      option: `Add Device Protocol`,
      icon: 'fa fa-edit',
      value: 'true'
    });
  }

  public onOptionClick(option) {
    switch (option.option) {
      case `Add Device Protocol`:
        this.addType();
        break;
    }
  }

  private getTypeHeaders() {
    this.typeHeaders = [
      'Device Protocols',
      'Options'
    ];
  }

  public async getTypes() {
    try {
      this.loader.show();

      const response = await this._service.getAttributeOptions(this.containerType).toPromise();

      this.typeListModel = response;

      this.types = [];
      for (let i = 0; i < this.typeListModel.DeviceProtocols.length; i++) {
        const item = this.typeListModel.DeviceProtocols[i];
        this.types.push({
          TypeName: item.Access,
          TypeID: item.AccessID,
          Description: undefined,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: undefined,
          ClassName: undefined
        });
      }
    } catch (error) {
      this._toastr.error(`Error while getting Device Protocols.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public addType() {
    this.addEditAttributeOptionModal.show(this.containerType);
  }

  public editType(type: Type) {
    this.addEditAttributeOptionModal.show(this.containerType, type);
  }

  public deleteType(type: Type) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Device Protocol ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${this.containerType} Device Protocol`;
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
        AccessID: id,
        Access: this._deleteItemTypeName
      }
    };

    try {
      const response = await this._service.deleteAttributeOption(data).toPromise();

      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while Device Protocol');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Device Protocol');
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
        AccessID: event.typeID,
        Access: event.typeGroup.value.typeName,
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveAttributeOption(data).toPromise();

      if (response.Success === true) {
        this.getTypes();

        if (response.Message === `${this.containerType} Saved.`) {
          this._toastr.success('Device Protocol Saved.');
        } else {
          this._toastr.success(response.Message);
        }

      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while saving Device Protocol.`);
        console.log('response: ', response);
      }

      if (event.closeModal) {
        this.addEditAttributeOptionModal.close();          
      }      
    } catch (error) {
      this._toastr.error(`Error while saving Device Protocol.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

}
