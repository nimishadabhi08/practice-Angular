import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { TypeService } from '../type.service';
import { Type } from '../account-types/models/type.model';
import { AddEditAttributeOptionModal } from '../components/add-edit-attribute-option/add-edit-attribute-option.component';
import { ServerServicesTypesModel } from './models/response/server-services-types.model';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { LoaderService } from '../../../../components/loader/loader.service';

@Component({
  selector: 'app-server-services',
  templateUrl: './server-services.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ServerServicesComponent implements OnInit {
  public containerType: string = ContainerTypes.SERVER_SERVICE;
  public icon: string = IconList.IP_NETWORK;
  public typeHeaders: string[];
  public subTypeHeaders: string[];
  public classHeaders: string[];
  public tabHeaders: string[];
  @ViewChild('addEditAttributeOptionModal', { static: true }) public addEditAttributeOptionModal: AddEditAttributeOptionModal;
  public typeListModel: ServerServicesTypesModel;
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
    this.getTypes();
    this.getTypeHeaders();
  }

  ngOnInit() {
  }

  private getOptions() {
    this.options.push({
      option: `Add Service`,
      icon: 'fa fa-edit',
      value: 'true'
    });
  }

  public onOptionClick(option) {
    switch (option.option) {
      case `Add Service`:
        this.addType();
        break;
    }
  }

  private getTypeHeaders() {
    this.typeHeaders = [
      'Services',
      'Description',
      'Options'
    ];
  }

  public async getTypes() {
    try {
      this.loader.show();

      const response = await this._service.getAttributeOptions(this.containerType).toPromise();

      this.typeListModel = response;

      this.types = [];
      for (let i = 0; i < this.typeListModel.ServerServices.length; i++) {
        const item = this.typeListModel.ServerServices[i];
        this.types.push({
          TypeName: item.ServiceName,
          TypeID: item.ServiceNameID,
          Description: item.ServiceNameDescription,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: undefined,
          ClassName: undefined
        });
      }
    } catch (error) {
      this._toastr.error(`Error while getting Services.`);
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
    this.confirmationMessage = `Are you sure you want to delete Service ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${this.containerType} Service`;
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
        ServiceNameID: id,
        ServiceName: this._deleteItemTypeName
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
        this._toastr.error('Error while Service');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Service');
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
        ServiceNameID: event.typeID,
        ServiceName: event.typeGroup.value.typeName,
        ServiceNameDescription: event.typeGroup.value.description,
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveAttributeOption(data).toPromise();

      if (response.Success === true) {
        this.getTypes();

        if (response.Message === `${this.containerType} Saved.`) {
          this._toastr.success('Services Saved.');
        } else {
          this._toastr.success(response.Message);
        }

      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while saving Service.`);
        console.log('response: ', response);
      }

      if (event.closeModal) {
        this.addEditAttributeOptionModal.close();          
      }
    } catch (error) {
      this._toastr.error(`Error while saving Service.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

}
