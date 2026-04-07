import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { AccountTypesModel } from './models/response/account-types.model';
import { TypeClass, AccountTypeClassModel } from './models/response/class.model';
import { AccountTypeTabsModel } from './models/response/tabs.model';
import { AddEditTypeModal } from '../components/add-edit-type/add-edit-type.component';
import { TypeService } from '../type.service';
import { AddEditClassModal } from '../components/add-edit-class/add-edit-class.component';
import { Type } from './models/type.model';
import { TypeToMoveModal } from '../components/type-to-move/type-to-move';
import { ContainerTypes } from './models/container-types';
import { IconList } from './models/icon-list';
import { AccountFieldAttributesModel, getGeneralFieldAttrs } from './models/response/account-field-attrs.model';
import { FieldAttribute, FieldAttributesModel } from '../models/field-attrs.model';
import { finalize, take } from 'rxjs/operators';
import { FieldTypeAttrPostModel } from '../models/field-type-attr-post.model';
import { FieldTypeAttrChangeModel } from '../models/field-type-attr-change.model';
import { EditFieldAttrsModalComponent } from '../components/modals/edit-field-attrs-modal/edit-field-attrs-modal.component';
import { LoaderService } from '../../../../components/loader/loader.service';
import { CredentialTypesSectionComponent } from '../credential-types-section/credential-types-section.component';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { SharedService } from '../../../../shared/shared.service';
import { SidebarService } from '../../../../layout/sidebar/sidebar.service';

@Component({
  selector: 'app-account-types',
  templateUrl: './account-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AccountTypesComponent implements OnInit {
  public containerType: string = ContainerTypes.ACCOUNT_TYPE;
  public icon: string = IconList.ACCOUNT;
  public typeHeaders: string[];
  public classHeaders: string[];
  public tabHeaders: string[];
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: AddEditTypeModal;
  @ViewChild('addEditClassModal', { static: true }) public addEditClassModal: AddEditClassModal;
  @ViewChild('typeToMoveModal', { static: true }) public typeToMoveModal: TypeToMoveModal;
  @ViewChild('editFieldAttrs', { static: true }) public editFieldAttrsModal: EditFieldAttrsModalComponent;
  @ViewChild('credentialTypesSection') public credentialTypesSection: CredentialTypesSectionComponent;
  public accountTypesModel: AccountTypesModel;
  public types: Type[];
  public accountTypeClassModel: AccountTypeClassModel;
  public accountTypeTabsModel: AccountTypeTabsModel;
  public fieldAttributes: FieldAttributesModel;

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  private _confirmationType: string = '';
  private _objectID: number;
  private _deleteItemTypeName: string;
  private _deleteClassName: string;

  public renamedContainerType: string = ContainerTypes.ACCOUNT_TYPE;

  public options: any[] = [];
  constructor(
    private _toastr: ToastrService,
    private _router: Router,
    private _service: TypeService,
    private loader: LoaderService,
    private sharedService: SharedService,
    private sidebarService: SidebarService
  ) {
    this.renamedContainerType = Helpers.renameObject(this.renamedContainerType);
    this.getOptions();
    this.getTypes();
    this.getTypeHeaders();
    this.getClassHeaders();
    this.getTabHeaders();
  }

  ngOnInit() {
   // this.getFieldAttributes();
  }

  private getOptions() {
    this.options.push({
      option: `Add ${this.renamedContainerType} Type`,
      icon: 'fa fa-edit',
      value: 'true'
    },
      {
        option: 'Add Class',
        icon: 'fa fa-edit',
        value: 'true'
      },
      {
        option: 'Add Credential Type',
        icon: 'fa fa-edit',
        value: "ADD_CREDENTIAL_TYPE",
      });
  }

  addCredentialType() {

    const elements = document.getElementsByClassName('nav-link active');
    for (let i = 0; i < elements.length; i++) {
      elements[i].className = 'nav-link';
    }
    const tabElements = document.getElementsByClassName('tab-pane btn-eye active');
    for (let i = 0; i < tabElements.length; i++) {
      tabElements[i].className = 'tab-pane btn-eye';
    }

    if (document.getElementById('tab-credential_type-detail'))
      document.getElementById('tab-credential_type-detail').className = 'nav-link show active';
    if (document.getElementById('tab-credential-types'))
      document.getElementById('tab-credential-types').className = 'tab-pane show active';
    this.credentialTypesSection.getCredentials();
    this.credentialTypesSection.addCredential();
  }

  public onOptionClick(option) {
    switch (option.option) {
      case `Add ${this.renamedContainerType} Type`:
        this.addAccountType();
        break;

      case 'Add Class':
        this.addEditClass();
        break;
      case 'Add Credential Type':
        this.addCredentialType();
        break;
    }
  }

  private getTypeHeaders() {
    this.typeHeaders = [
      `${this.renamedContainerType} Types`,
      'Default Description',
      `Class<a
        href="http://kb.siportal.com/?U=15690106494041"
        target="_blank">(?)</a>`,
      'Options'
    ];
  }

  private getClassHeaders() {
    this.classHeaders = [
      'Class',
      'Description',
      'Icon',
      'Options'
    ];
  }

  private getTabHeaders() {
    var typeHeader = Helpers.renameObject("Account Type");
    this.tabHeaders = [
      typeHeader,
      'Contact Info',
      'Relationships',
      'Notes - Editor',
      'Folders',
      'Interaction',
      'Credentials',
      'Sheets',
      'Drawings'
    ];
  }

  public async getTypes() {
    try {
      this.loader.show();
      const response = await this._service.getTypes(this.containerType).toPromise();

      this.accountTypesModel = response;
      this.accountTypesModel.Title = Helpers.renameObject(this.accountTypesModel.Title)

      this.sharedService.setAdminSettingsTitle(response, "");

      this.types = [];
      for (let i = 0; i < this.accountTypesModel.AccountTypes.length; i++) {
        const item = this.accountTypesModel.AccountTypes[i];
        this.types.push({
          TypeName: item.AccountType,
          TypeID: item.AccountTypeID,
          Description: item.Description,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: Number(item.ClassID),
          ClassName: item.ClassName
        });
      }
    } catch (error) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Types.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getClass() {
    try {
      this.loader.show();
      const response = await this._service.getClasses(this.containerType).toPromise();
      this.accountTypeClassModel = response;
    } catch (error) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Type Class.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getTabs() {
    try {
      this.loader.show();
      const response = await this._service.getTabs(this.containerType).toPromise();
      this.accountTypeTabsModel = response;
    } catch (error) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Type Tabs.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getFieldAttributes() {
    try {
      this.loader.show();
      const response = await this._service.getFieldAttributes(this.containerType).toPromise();
      this.fieldAttributes = getGeneralFieldAttrs(response);
    }
    catch (err) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Field Attributes.`);
      throw err;
    }
    finally {
      this.loader.hide();
    }
  }

  public addAccountType() {
    this.addEditTypeModal.show(this.containerType, this.accountTypesModel.Dropdowns[1].ObjectTypeClasses);
  }

  public editType(type: Type) {
    this.addEditTypeModal.show(this.containerType, this.accountTypesModel.Dropdowns[1].ObjectTypeClasses, type);
  }

  public deleteType(type: Type) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete ${this.renamedContainerType} Type ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${this.renamedContainerType} Type`;
    this.confirmationId = type.TypeID.toString();
    this._confirmationType = 'DeleteType';
    this._objectID = type.TypeID;
    this._deleteItemTypeName = type.TypeName ? type.TypeName : '';
  }

  public deleteClass(accountTypeClass: TypeClass) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Class ${accountTypeClass.Name}?`;
    this.confirmationMessageHeader = `Delete ${this.renamedContainerType} Type`;
    this.confirmationId = accountTypeClass.ClassID.toString();
    this._confirmationType = 'DeleteClass';
    this._objectID = Number(accountTypeClass.ClassID);
    this._deleteClassName = accountTypeClass.Name ? accountTypeClass.Name : '';
  }

  public confirmationEvent(val) {
    switch (this._confirmationType) {
      case 'DeleteType': this.confirmDeleteType(val);
        break;

      case 'DeleteClass': this.confirmDeleteClass(val);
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

        if (response.Message === `Please select a ${this.renamedContainerType} Type to move!`) {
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

  private async confirmDeleteClass(id) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ClassID: id,
        ClassName: this._deleteClassName
      }
    };

    try {
      const response = await this._service.deleteClass(data).toPromise();

      if (response.Success === true) {
        this.getClass();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while deleting Class');
      }

    } catch (error) {
      this._toastr.error('Error while deleting Class');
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

  public addEditClass(accountTypeClass?: TypeClass) {
    if (accountTypeClass) {
      this.addEditClassModal.show(this.containerType, accountTypeClass);
    } else {
      this.addEditClassModal.show(this.containerType);
    }
  }

  public async onAddEditType(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        AccountTypeID: event.typeID,
        AccountType: event.typeGroup.value.typeName,
        Description: event.typeGroup.value.description,
        ClassID: event.typeGroup.value.selectedClass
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

  public async onAddEditClass(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ClassID: event.classID,
        Name: event.classGroup.value.className,
        Description: event.classGroup.value.description,
        Icon: event.classGroup.value.icon,
        ListAllInLeftMenuByDefault: event.ListAllInLeftMenuByDefault
      }
    };

    try {
      this.loader.show();

      const response = await this._service.saveClass(data).toPromise();

      if (response.Success === true) {
        this.getClass();
        this.sidebarService.forceLeftMenuRefresh();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while saving Class.`);
        console.log('response: ', response);
      }

      if (event.closeModal) {
        this.addEditClassModal.close();
      }
    } catch (error) {
      this._toastr.error(`Error while saving Class.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async switchTab(event) {
    const data = {
      ItemType: this.containerType,
      Data: {
        ItemTypeID: event.ItemTypeID,
        TabName: event.TabName,
        Hide: event.Hide
      }
    };

    try {
      this.loader.show();

      const response = await this._service.switchTab(data).toPromise();

      if (response.Success === true) {
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(`Error while updating Type Tab.`);
        console.log('response: ', response);
      }
    } catch (error) {
      this._toastr.error(`Error while updating Type Tab.`);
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

  async onEditFields(field: FieldAttribute) {
    this._service.getObjectTypeFieldAttrs('Account', field.TypeID.toString(), field.Type).pipe(
      take(1),
    ).subscribe((fieldAttrs) => {
      fieldAttrs.TypeID = field.TypeID.toString();
      this.editFieldAttrsModal.show(fieldAttrs, field);
    },
      (err) => {
        console.error(err);
      })
  }

  onFieldChange(field: FieldTypeAttrChangeModel) {
    const data: FieldTypeAttrPostModel = {
      ItemType: 'Account',
      Data: {
        AttributeType: field.Attribute,
        ItemTypeID: parseInt(field.ItemTypeID),
        FieldName: field.FieldName,
        FieldTitle: field.FieldTitle,
      }
    }

    this._service.saveObjectTypeField(data).pipe(
      take(1),
    ).subscribe((res) => {
      if (res.Success === true) {
        this._toastr.success(res.Message);
        this.getFieldAttributes();
      }
      else {
        this._toastr.error(res.Message);
        this._service.getObjectTypeFieldAttrs('Account', field.ItemTypeID, field.ItemTypeName).pipe(
          take(1),
        ).subscribe((fieldAttrs) => {
          fieldAttrs.TypeID = field.ItemTypeID;
          this.editFieldAttrsModal.reload(fieldAttrs);
        },
          (err) => {
            console.error(err);
          })
      }
    },
      (err) => {
        this._toastr.error(err);
        console.error(err);
      })
  }
  changeLeftMenuByDefault(event) {
    var data = { ItemType: this.containerType, Data: { ListAllInLeftMenuByDefault: event.target.checked} }
    this.sharedService.updateObjectTypeListAllInLeftMenuByDefault(data).subscribe((res) => {
      if (res && res.Success) {
          if (event.target.checked)
           this._toastr.success(res.Message);
          else
           this._toastr.warning(res.Message);

        this.sidebarService.forceLeftMenuRefresh();
      }
    });
  }
}
