import { Component, OnInit, ViewEncapsulation, ViewChild, OnDestroy } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { FacilityTypesModel } from './models/facility-types.model';
import { AddEditTypeModal } from '../components/add-edit-type/add-edit-type.component';
import { TypeService } from '../type.service';
import { Type } from '../account-types/models/type.model';
import { TypeToMoveModal } from '../components/type-to-move/type-to-move';
import { ContainerTypes } from '../account-types/models/container-types';
import { IconList } from '../account-types/models/icon-list';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { LoaderService } from '../../../../components/loader/loader.service';
import { CredentialTypesSectionComponent } from '../credential-types-section/credential-types-section.component';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { SharedService } from '../../../../shared/shared.service';

@Component({
  selector: 'app-facility-types',
  templateUrl: './facility-types.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class FacilityTypesComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public containerType: string = ContainerTypes.FACILITY_TYPE;
  public icon: string = IconList.FACILITY;
  public typeHeaders: string[];
  @ViewChild('addEditTypeModal', { static: true }) public addEditTypeModal: AddEditTypeModal;
  @ViewChild('typeToMoveModal', { static: true }) public typeToMoveModal: TypeToMoveModal;
  @ViewChild('credentialTypesSection') public credentialTypesSection: CredentialTypesSectionComponent;
  public typeListModel: FacilityTypesModel;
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

  public renamedContainerType: string = ContainerTypes.FACILITY_TYPE;

  constructor(
    private _toastr: ToastrService,
    private _service: TypeService,
    private loader: LoaderService,
    private sharedService: SharedService
  )
  {
    this.renamedContainerType = Helpers.renameObject(this.renamedContainerType);
    this.getOptions();
    this.getTypes();
    this.getTypeHeaders();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private getOptions(): void {
    this.options.push({
      option: `Add ${this.renamedContainerType} Type`,
      icon: 'fa fa-edit',
      value: 'true'
    },
      {
        option: 'Add Credential Type',
        icon: 'fa fa-edit',
        value: "ADD_CREDENTIAL_TYPE",
      });
  }

  public onOptionClick(option): void {
    switch (option.option) {
      case `Add ${this.renamedContainerType} Type`:
        this.addType();
        break;
      case 'Add Credential Type':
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

  private getTypeHeaders(): void {
    this.typeHeaders = [
      `${this.renamedContainerType} Types`,
      'Options'
    ];
  }

  public getTypes(): void {
    this.loader.show();
    this._service.getTypes(this.containerType).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.typeListModel = response;

      this.typeListModel.Title = Helpers.renameObject(this.typeListModel.Title);

      this.sharedService.setAdminSettingsTitle(response, "");

      this.types = [];
      for (let i = 0; i < this.typeListModel.FacilityTypes.length; i++) {
        const item = this.typeListModel.FacilityTypes[i];
        this.types.push({
          TypeName: item.FacilityType,
          TypeID: item.FacilityTypeID,
          Description: undefined,
          DeviceTypeSingular: undefined,
          Icon: undefined,
          ClassID: undefined,
          ClassName: undefined
        });
      }
    }, error => {
      this._toastr.error(`Error while getting ${this.renamedContainerType} Types.`);
      throw error;
    });
  }

  public addType(): void {
    this.addEditTypeModal.show(this.containerType);
  }

  public editType(type: Type): void {
    this.addEditTypeModal.show(this.containerType, null, type);
  }

  public deleteType(type: Type): void {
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

  private confirmDeleteType(id): void {
    const data = {
      ItemType: this.containerType,
      Data: {
        ItemTypeID: id,
        ItemTypeName: this._deleteItemTypeName
      }
    };

    this._service.deleteType(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message, null, { timeOut: 5000 });

        if (response.Message === `Please select a Facility Type to move!`) {
          const originalType = {
            OriginalTypeId: id,
            OriginalTypeName: this._deleteItemTypeName
          };

          this.typeToMoveModal.show(this.containerType, response.FacilityTypes, originalType);
        }
      } else {
        this._toastr.error('Error while deleting Type');
        console.log('response: ', response);
      }
      
      this.closeConfirmation();
    }, error => {
      this._toastr.error(`Error while deleting Type`);
      throw error;
    });
  }

  public closeConfirmation(): void {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this._confirmationType = '';
  }

  public onAddEditType(event): void {
    const data = {
      ItemType: this.containerType,
      Data: {
        FacilityTypeID: event.typeID,
        FacilityType: event.typeGroup.value.typeName
      }
    };

    this.loader.show();
    this._service.saveType(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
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

       
    }, error => {
      this._toastr.error(`Error while saving Type`);
      throw error;
    });
  }

  public onSelectedTypeToMove(event): void {
    const data = {
      ItemType: this.containerType,
      Data: {
        ItemTypeID: event.originalType.OriginalTypeId,
        ItemTypeName: event.originalType.OriginalTypeName,
        MoveToItemTypeID: event.typeToMoveGroup.value.selectedType,
        MoveToItemTypeName: event.moveToItemTypeName
      }
    };

    this._service.deleteType(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response.Success === true) {
        this.getTypes();
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while moving Type');
        console.log('response: ', response);
      }
      
      this.typeToMoveModal.close();
    }, error => {
      this._toastr.error(`Error while deleting Type`);
      throw error;
    });
  }

}
