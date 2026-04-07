import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { TypeService } from '../type.service';
import { Type } from '../account-types/models/type.model';
import { AddEditAttributeOptionModal } from '../components/add-edit-attribute-option/add-edit-attribute-option.component';
import { SkillTypesModel } from './models/response/skill-types.model';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { LoaderService } from '../../../../components/loader/loader.service';
import { SharedService } from '../../../../shared/shared.service';

@Component({
  selector: 'app-skill-types',
  templateUrl: './skill-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SkillTypesComponent implements OnInit {
  public containerType: string = ContainerTypes.SKILL_TYPE;
  public icon: string = IconList.FACILITY;
  public typeHeaders: string[];
  public subTypeHeaders: string[];
  public classHeaders: string[];
  public tabHeaders: string[];
  @ViewChild('addEditAttributeOptionModal', { static: true }) public addEditAttributeOptionModal: AddEditAttributeOptionModal;
  public typeListModel: SkillTypesModel;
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
      option: `Add Skill Type`,
      icon: 'fa fa-edit',
      value: 'true'
    });
  }

  public onOptionClick(option) {
    switch (option.option) {
      case `Add Skill Type`:
        this.addType();
        break;
    }
  }

  private getTypeHeaders() {
    this.typeHeaders = [
      'Skill Types',
      'Options'
    ];
  }

  public async getTypes() {
    try {
      this.loader.show();

      const response = await this._service.getAttributeOptions(this.containerType).toPromise();

      this.typeListModel = response;

      this.sharedService.setAdminSettingsTitle(response, "");

      this.types = [];
      for (let i = 0; i < this.typeListModel.SkillTypes.length; i++) {
        const item = this.typeListModel.SkillTypes[i];
        this.types.push({
          TypeName: item.SkillType,
          TypeID: item.SkillTypeID,
          Description: undefined,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: undefined,
          ClassName: undefined
        });
      }
    } catch (error) {
      this._toastr.error(`Error while getting Skill Types.`);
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
    this.confirmationMessage = `Are you sure you want to delete Skill Type ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${this.containerType} Skill Type`;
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
        SkillTypeID: id,
        SkillType: this._deleteItemTypeName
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
        this._toastr.error('Error while Skill Type');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Skill Type');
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
        SkillTypeID: event.typeID,
        SkillType: event.typeGroup.value.typeName,
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveAttributeOption(data).toPromise();

      if (response.Success === true) {
        this.getTypes();

        if (response.Message === `${this.containerType} Saved.`) {
          this._toastr.success('Skill Type Saved.');
        } else {
          this._toastr.success(response.Message);
        }

      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while saving Skill Type.`);
        console.log('response: ', response);
      }

      if (event.closeModal) {
        this.addEditAttributeOptionModal.close();          
      }
    } catch (error) {
      this._toastr.error(`Error while saving Skill Type.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

}
