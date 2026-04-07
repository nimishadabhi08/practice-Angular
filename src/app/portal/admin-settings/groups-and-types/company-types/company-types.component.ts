import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { CompanyTypesModel } from './models/response/company-types.model';
import { AddEditTypeModal } from '../components/add-edit-type/add-edit-type.component';
import { TypeService } from '../type.service';
import { AddEditClassModal } from '../components/add-edit-class/add-edit-class.component';
import { Type } from '../account-types/models/type.model';
import { TypeToMoveModal } from '../components/type-to-move/type-to-move';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { CompanyFieldAttributesModel, getGeneralFieldAttrs } from './models/response/company-field-attrs.model';
import { FieldAttribute, FieldAttributesModel } from '../models/field-attrs.model';
import { finalize, take, takeUntil } from 'rxjs/operators';
import { FieldTypeAttrChangeModel } from '../models/field-type-attr-change.model';
import { FieldTypeAttrPostModel } from '../models/field-type-attr-post.model';
import { EditFieldAttrsModalComponent } from '../components/modals/edit-field-attrs-modal/edit-field-attrs-modal.component';
import { LoaderService } from '../../../../components/loader/loader.service';
import { Subject } from 'rxjs';
import { EditStatusComponent } from '../company-statuses/edit-status/edit-status.component';
import { TranslateService } from '@ngx-translate/core';
import { CompanyActions } from './models/company-actions.enum';
import { CredentialTypesSectionComponent } from '../credential-types-section/credential-types-section.component';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { SharedService } from '../../../../shared/shared.service';
import { CompanyTypeTabsModel } from './models/response/tabs.model';


@Component({
  selector: 'app-company-types',
  templateUrl: './company-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CompanyTypesComponent implements OnInit {
  public containerType: string = ContainerTypes.COMPANY_TYPE;
  public icon: string = IconList.COMPANY;
  public typeHeaders: string[];
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: AddEditTypeModal;
  @ViewChild('addEditClassModal', { static: true }) public addEditClassModal: AddEditClassModal;
  @ViewChild('typeToMoveModal', { static: true }) public typeToMoveModal: TypeToMoveModal;
  @ViewChild('editFieldAttrs', { static: true }) public editFieldAttrsModal: EditFieldAttrsModalComponent;
  @ViewChild('editStatusComponent', { static: true }) public editStatusComponent: EditStatusComponent;
  @ViewChild('credentialTypesSection') public credentialTypesSection: CredentialTypesSectionComponent;
  @ViewChild('companyStatusMoveModal', { static: true }) public companyStatusMoveModal: ModalDirective;

  public typeListModel: CompanyTypesModel;
  public types: Type[];
  public statuses: any[] = [];

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  private _confirmationType: string = '';
  private _objectID: number;
  private _deleteItemTypeName: string;

  public options: any[] = [];
  fieldAttributes: FieldAttributesModel;

  IconList = IconList;

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public isGroupTab: boolean = false;
  public isAssignmentTab: boolean = false;

  public selectedCompanyStatus: any;
  public companyStatusToMove: any;
  public companyStatusToMoveArray: any[] = [];
  public selectCompanyStatusError: boolean = false;
  public tabHeaders: string[];
  public renamedContainerType: string = ContainerTypes.COMPANY_TYPE;
  public companyTypeTabsModel: CompanyTypeTabsModel;
  constructor(
    private _toastr: ToastrService,
    private _router: Router,
    private _service: TypeService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService : SharedService
  ) {
    this.renamedContainerType = Helpers.renameObject(this.renamedContainerType);
    this.getOptions();
    this.getTypes();
    this.getTypeHeaders();
    this.getTabHeaders();
    // this.getStatuses();
  }

  ngOnInit() {
    // this.getFieldAttributes();
  }

  private getOptions() {
    this.options.push(
      {
        option: Helpers.renameObject(this.translate.instant('langAddCompanyType')),
        icon: 'fa fa-edit',
        value: CompanyActions.ADD_COMPANY_TYPE,
      },
      {
        option: Helpers.renameObject(this.translate.instant('langAddCompanyStatus')),
        icon: 'fa fa-edit',
        value: CompanyActions.ADD_COMPANY_STATUS,
      },
      {
        option: 'Add Credential Type',
        icon: 'fa fa-edit',
        value: "ADD_CREDENTIAL_TYPE",
      }

    );
  }

  public onOptionClick(option) {
    switch (option.value) {
      case CompanyActions.ADD_COMPANY_TYPE:
        this.addType();
        break;
      case CompanyActions.ADD_COMPANY_STATUS:
        this._toastr.warning(this.translate.instant('langAddCompanyStatusMessage'));
        break;
      case 'ADD_CREDENTIAL_TYPE':
        this.addCredentialType();
        break;
    }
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

  private getTypeHeaders() {
    this.typeHeaders = [
      `${this.renamedContainerType} Types`,
      'Options'
    ];
  }

  public async getTypes() {
    try {
      this.loader.show();

      const response = await this._service.getTypes(this.containerType).toPromise();
      this.typeListModel = response;

      this.typeListModel.Title = Helpers.renameObject(this.typeListModel.Title);


      this.sharedService.setAdminSettingsTitle(response, "");

      this.types = [];
      for (let i = 0; i < this.typeListModel.CompanyTypes.length; i++) {
        const item = this.typeListModel.CompanyTypes[i];
        this.types.push({
          TypeName: item.ClientType,
          TypeID: item.ClientTypeID,
          Description: undefined,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: undefined,
          ClassName: undefined
        });
      }
    } catch (error) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Types.`);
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
    this.confirmationMessage = `Are you sure you want to delete ${this.renamedContainerType} Type ${type.TypeName}?`;
    this.confirmationMessageHeader = `Delete ${this.renamedContainerType} Type`;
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
      ItemType: 'Client',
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

        if (response.Message === `Please select a Client Type to move!`) {
          const originalType = {
            OriginalTypeId: id,
            OriginalTypeName: this._deleteItemTypeName
          };

          this.typeToMoveModal.show(this.containerType, response.ClientTypes, originalType);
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
      ItemType: 'Client',
      Data: {
        ClientTypeID: event.typeID,
        ClientType: event.typeGroup.value.typeName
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

  async onEditFields(field: FieldAttribute) {
    this.loader.show();
    this._service.getObjectTypeFieldAttrs('Company', field.TypeID.toString(), field.Type).pipe(
      take(1),
      finalize(() => this.loader.hide())
    ).subscribe((fieldAttrs) => {
      fieldAttrs.TypeID = field.TypeID.toString();
      this.editFieldAttrsModal.show(fieldAttrs, field);
    },
      (err) => {
        console.error(err);
      })
  }

  onFieldChange(field: FieldTypeAttrChangeModel) {
    this.loader.show();

    const data: FieldTypeAttrPostModel = {
      ItemType: 'Company',
      Data: {
        AttributeType: field.Attribute,
        ItemTypeID: parseInt(field.ItemTypeID),
        FieldName: field.FieldName,
        FieldTitle: field.FieldTitle,
      }
    }

    this._service.saveObjectTypeField(data).pipe(
      take(1),
      finalize(() => this.loader.hide())
    ).subscribe((res) => {
      if (res.Success === true) {
        this._toastr.success(res.Message);
        this.getFieldAttributes();
      }
      else {
        this._toastr.error(res.Message);
        this._service.getObjectTypeFieldAttrs('Company', field.ItemTypeID, field.ItemTypeName).pipe(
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

  getStatuses() {
    this.loader.show();
    this.statuses = [];
    this._service.getStatuses().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      response.forEach(status => {
        this.statuses.push({
          TypeName: status.status
        });
      });
    }, error => {
      this._toastr.error('Error while getting Company Statuses');
      throw error;
    });
  }

  public openEditStatusModal(event) {
    this.editStatusComponent.show(event);
  }

  public saveStatus(event: any) {

    const data = {
      Data: {
        OldStatus: event.oldStatus,
        NewStatus: event.form.value.status
      }
    };

    this._service.updateStatus(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.length > 0) {
        this._toastr.success('Company status updated successfully');
        this.statuses = [];
        this.getStatuses();
        this.editStatusComponent.close();
      } else {
        this._toastr.error('Error while updating Status');
      }
    }, error => {
      this._toastr.error('Error while updating Status');
      throw error;
    });
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  deleteCompanyStatus(data, isMoveTo = false) {
    if (isMoveTo && this.companyStatusToMove == "0") {
      this.selectCompanyStatusError = true;
      return;
    }
    else
      this.selectCompanyStatusError = false;

    var obj = {
      ItemType: 'Company',
      Data: {
        CompanyStatus: data.TypeName,
        MoveToCompanyStatus: this.companyStatusToMove
      }
    }

    this._service.deleteCompanyStatus(obj).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response) {
        if (response.Success) {
          this._toastr.success(this.translate.instant('langCompanyStatusDeleteSuccess'));
          this.companyStatusMoveModal.hide();
          this.statuses = [];
          this.companyStatusToMoveArray = [];
          this.companyStatusToMove = null;
          this.getStatuses();
        }
        else {

          this.selectedCompanyStatus = data;

          this.companyStatusToMoveArray = [];
          response.CompanyStatus.forEach(item => {
            this.companyStatusToMoveArray.push({
              label: item.Status,
              value: item.StatusID
            });
          });

          this.companyStatusToMove = this.companyStatusToMoveArray[0].value;
          this.companyStatusMoveModal.show();
        }
      } else {
        this._toastr.error(this.translate.instant('langCompanyStatusDeleteError'));
      }
    }, error => {
      this._toastr.error(this.translate.instant('langCompanyStatusDeleteError'));
      throw error;
    });
  }

  closecompanyStatus() {
    this.selectedCompanyStatus = null;
    this.companyStatusToMoveArray = [];
    this.companyStatusToMove = null;
    this.companyStatusMoveModal.hide();
  }

  changeCompanyStatus(event) {
    this.selectCompanyStatusError = false;
  }


  public async getTabs() {
    try {
      this.loader.show();
      const response = await this._service.getTabs(this.containerType).toPromise();
      this.companyTypeTabsModel = response;
      debugger;
    } catch (error) {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Type Tabs.`);
      throw error;
    } finally {
      this.loader.hide();
    }
  }


  private getTabHeaders() {
    var typeHeader = Helpers.renameObject("Company Type");
    this.tabHeaders = [
      typeHeader,
      'Relationships',
      'Notes - Editor',
      'Folders',
      'Interaction',
      'Credentials',
      'Sheets',
      'Drawings'
    ];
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
}
