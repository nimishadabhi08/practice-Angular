import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { DataGrid } from '../models/response/templates.model';
import { TemplatesService } from '../service/templates.service';
import { ToastrService } from 'ngx-toastr';
import { GeneralModel } from '../models/response/general.model';
import { SaveTemplateModel } from '../models/request/save-template.model';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { EditSectionComponent } from '../../../../../shared/edit-section/edit-section.component';
import { Utilities } from '../../../../../services/utilities';
import { DirectionEnum } from '../../../../../shared/models/enums/direction.enum';
import { SectionsModel, Section } from '../models/response/sections.model';
import { FieldsModel, Field, FieldSection } from '../models/response/fields.model';
import { AppliesToModel, PurpleRadioOption, TemplateAppliesToList, CompanyItem } from '../models/response/applies-to.model';
import { NgModel } from '@angular/forms';
import { AddEditFieldComponent } from '../add-edit-field/add-edit-field.component';
import { FieldOption } from '../models/response/add-edit-field.model';
import { finalize } from 'rxjs/internal/operators/finalize';
import { MoveSectionComponent } from '../move-section/move-section.component';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { MoveSectionData, MoveSectionRequest } from '../models/request/move-section-request.model';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-edit-template',
  templateUrl: './add-edit-template.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditTemplateModal implements OnInit {
  private _incomingFieldId: number;
  private _templateList: DataGrid[];
  @ViewChild('addEditTemplateModal', { static: true }) public addEditTemplateModal: ModalDirective;
  @ViewChild('editSectionModal', { static: true }) editSectionModal: EditSectionComponent;
  @ViewChild('addEditFieldModal', { static: true }) addEditFieldModal: AddEditFieldComponent;
  @ViewChild('appliesToThirdDropdownOptionsDropdown') appliesToThirdDropdownOptionsDropdown;
  @ViewChild(MoveSectionComponent) moveSectionComponent: MoveSectionComponent;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
    current_user: any;
  directionEnum = DirectionEnum;


  isEdit: boolean;
  isAddSectionOpen: boolean;
  incomingTemplate: DataGrid;
  templateId: number;


  // Response models
  templateModel: GeneralModel;
  sectionsModel: SectionsModel;
  fieldsModel: FieldsModel;
  appliesToModel: AppliesToModel;


  // Applies To
  appliesToOptions: any[] = [];
  selectedAppliesTo: PurpleRadioOption;

  displayAppliesToCompanyDropdown: boolean;
  selectedAppliesToCompany: any = { clientName: '', clientId: 0 };

  displayAppliesToThirdDropdown: boolean;
  appliesToThirdDropdownOptions: any[] = [];
  selectedAppliesToThirdDropdown: any;


  // Save models
  saveTemplateModel: SaveTemplateModel;

  // Errors
  descriptionLengthError: boolean;


  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  messageIsHTML: boolean;
  pullDown = [];
  header: string = '';

  constructor(
    private service: TemplatesService,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    private utilities: Utilities,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
  }

  show(template?: DataGrid, templateList?: DataGrid[]): void {
    this.reset();
    this.templateId = 0;
    if (template) {
      this.templateId = template.TemplateID;
      this.isEdit = true;
      this.incomingTemplate = template;
    }

    if (templateList) {
      this._templateList = templateList;
    }

    this.getGeneral();
    this.addEditTemplateModal.show();
  }

  public async getGeneral() {
    try {
      this.templateModel = await this.service.getTemplate(this.templateId).toPromise();
      if (this.templateId == 0) {
        this.templateModel.Tabs[0].ShowInSeperateTab.Value = true;
      }

      if (this.templateModel && this.templateModel.Tabs && this.templateModel.Tabs[0].HideEmptyFields.Text)
        this.templateModel.Tabs[0].HideEmptyFields.Text = this.translate.instant('langHideEmptyFieldsOnViewing')

      if (this.templateModel && this.templateModel.Tabs && this.templateModel.Tabs[0].LockClients.Text)
        this.templateModel.Tabs[0].LockClients.Text = this.translate.instant('langHideFromCompanyUser');

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingGeneralError'));
      throw error;
    }
  }

  public async getSections() {
    try {
      const sectionsResponse = await this.service.getSections(this.templateId).toPromise();

      this.sectionsModel = sectionsResponse;

      // cut the first element, because it doesn't contain real value
      this.sectionsModel.Sections.shift();      

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingSectionError'));
      throw error;
    }
  }

  public async getFields() {
    try {
      const fieldsResponse = await this.service.getFields(this.templateId).toPromise();

      this.fieldsModel = fieldsResponse;

      // cut the first element, because it doesn't contain real value
      this.fieldsModel.Sections.forEach((section) => {
        section.Fields.shift();
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingFieldsError'));
      throw error;
    }
  }

  public async getAppliesTo() {
    try {
      const appliesToResponse = await this.service.getAppliesTo(this.templateId).toPromise();

      this.appliesToModel = appliesToResponse;

      // get appliesTo options
      this.appliesToOptions = [];
      for (let i = 0; i < this.appliesToModel.AppliesTo.Options[0].RadioOptions.length; i++) {
        const element = this.appliesToModel.AppliesTo.Options[0].RadioOptions[i];

        this.appliesToOptions.push({
          label: element.Text,
          value: element.Value
        });

        if (element.Selected) {
          this.selectedAppliesTo = element;
        }
      }

      if (!this.selectedAppliesTo) {
        this.selectedAppliesTo = this.appliesToOptions[0];
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingAppliesToError'));
      throw error;
    }
  }

  private reset() {
    this.isEdit = false;
    this.incomingTemplate = null;
    this.templateModel = null;
    this.sectionsModel = null;
    this.fieldsModel = null;
    this.selectedAppliesTo = null;
    this.selectedAppliesToCompany = { clientName: '', clientId: 0 };
    this.appliesToModel = null;
    this.saveTemplateModel = new SaveTemplateModel();
    this.isAddSectionOpen = false;

    this.displayAppliesToCompanyDropdown = false;
    this.displayAppliesToThirdDropdown = false;
    this._templateList = [];

  }

  public async onSubmit(closeModal: boolean) {
    try {
      if (!this.templateModel.Tabs[0].TemplateName.Text) {
        throw new Error('templateNameError');
      }

      const data = {
        Data: {
          TemplateID: this.templateId,
          TemplateName: this.templateModel.Tabs[0].TemplateName.Text,
          TemplateDescription: this.templateModel.Tabs[0].TemplateDescription.Text,
          HideEmptyFields: this.templateModel.Tabs[0].HideEmptyFields.Value,
          LockClients: this.templateModel.Tabs[0].LockClients.Value,
          ShowInGeneralTab: this.templateModel.Tabs[0].ShowInGeneralTab.Value,
          ShowInSeperateTab: this.templateModel.Tabs[0].ShowInSeperateTab.Value,
          HideInPublicArea: this.templateModel.Tabs[0].HideInPublicArea.Value
        }
      };

      const response = await this.service.saveTemplate(data).toPromise();

      if (response.Success === true) {
        this.isEdit = true;

        if (response.NewID && this.templateId !== response.NewID) {
          this.templateId = response.NewID;
          this.getGeneral();
        }

        this.toastr.success(response.Message);
        this._emitter.emit();

        if (closeModal) {
          this.close();
        }
      } else if (response.Success === false) {
        this.toastr.error(response.Error);
      } else {
        this.toastr.error(this.translate.instant('langSavingTemplateError'));
      }


    } catch (error) {
      if (error.message === 'templateNameError') {
        this.toastr.error(this.translate.instant('langPleaseEnterTemplateName'));        
      } else {
        this.toastr.error(this.translate.instant('langSavingTemplateError'));
      }

      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  public close() {
    this.addEditTemplateModal.hide();
  }

  public saveAndClose() {
    this.onSubmit(true);
  }

  public changeDesc() {
    if (this.templateModel.Tabs[0].TemplateDescription.Text.length > this.templateModel.Tabs[0].TemplateDescription.Maxlength) {
      this.descriptionLengthError = true;
    } else {
      this.descriptionLengthError = false;
    }
  }

  public switchAddSection() {
    this.isAddSectionOpen = !this.isAddSectionOpen;
  }

  public async addSection(sectionName: NgModel) {
    try {
      const data = {
        Data: {
          TemplateID: this.templateId,
          SectionID: 0,
          SectionName: this.saveTemplateModel.SectionName,
          Description: this.saveTemplateModel.SectionDescription
        }
      };

      const addSectionResponse = await this.service.addSection(data).toPromise();

      if (addSectionResponse.Success === true) {
        this.saveTemplateModel.SectionName = '';
        this.saveTemplateModel.SectionDescription = '';
        sectionName.reset();
        this.getSections();

        this.toastr.success(addSectionResponse.Message);
      } else {
        this.toastr.error(addSectionResponse.Message);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langAddingSectionError'));
      throw error;
    }
  }

  public deleteSection(section) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Section ${section.SectionName}?`;
    this.confirmationMessageHeader = `Delete Section`;
    this.confirmationId = section.SectionID.toString();
    this.confirmationType = 'DeleteSection';
    this.objectID = Number(section.SectionID);
    this.messageIsHTML = false;
  }

  public deleteField(field) {
    this.isConfirmation = true;
    this.confirmationMessage = `
      <p class="text-center">Are you sure you want to delete Field ${field.FieldName}?</p>
      <p class="text-center font-weight-bold">WARNING: All stored data associated with this field will be deleted from the Portal</p>`;
    this.confirmationMessageHeader = `Delete Field`;
    this.confirmationId = field.FieldID.toString();
    this.confirmationType = 'DeleteField';
    this.objectID = Number(field.FieldID);
    this.messageIsHTML = true;
  }

  public deleteAppliesTo(appliesTo: TemplateAppliesToList) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Applies To ${appliesTo.AppliesTo}?`;
    this.confirmationMessageHeader = `Delete Field`;
    this.confirmationId = appliesTo.ApplyID.toString();
    this.confirmationType = 'DeleteAppliesTo';
    this.objectID = Number(appliesTo.ApplyID);
    this.messageIsHTML = false;
  }

  private async confirmDeleteSection(id: number) {
    try {
      if (id) {
        const response = await this.service.deleteSection(id).toPromise();

        if (response.Status === 'success') {
          this.toastr.success(this.translate.instant('langSectionDeletedSuccess'));
          this.sectionsModel.Sections = this.sectionsModel.Sections.filter((i: Section) => i.SectionID != id);
        } else if (response.Status === 'failure') {
          this.toastr.error(response.Error);
        } else {
          this.toastr.error(this.translate.instant('langSectionDeletedError'));
        }

      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSectionDeletedError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDeleteField(id: number, val?) {
    try {
      if (id) {
        const deleteFieldresponse = await this.service.deleteField(id).toPromise();

        if (deleteFieldresponse.Status === 'success') {
          if (!val)
            this.toastr.success(this.translate.instant('langFieldDeletedSuccess'));

          this.fieldsModel.Sections.forEach((section: FieldSection) => {
            section.Fields = section.Fields.filter((field: Field) => field.FieldID !== Number(id));
          });
        } else {
          this.toastr.error(this.translate.instant('langDeleteFieldError'));
        }

      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langDeleteFieldError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  private async confirmDeleteAppliesTo(id: number) {
    try {
      if (id) {
        const deleteAppliesToresponse = await this.service.deleteAppliesTo(id).toPromise();

        if (deleteAppliesToresponse.Status === 'success') {
          this.toastr.success(this.translate.instant('langAppliesToDeleteSuccess'));

          this.appliesToModel.TemplateAppliesToList =
            this.appliesToModel.TemplateAppliesToList.filter((appliesTo: TemplateAppliesToList) => {
              return Number(appliesTo.ApplyID) !== Number(id);
            });
        } else {
          this.toastr.error(this.translate.instant('langAppliesToDeleteError'));
        }

      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langAppliesToDeleteError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  public editSection(section) {
    this.editSectionModal.show(this.templateId, section);
  }

  editSectionConfirm(section) {
    this.sectionsModel.Sections.filter(i => {
      if (i.SectionID === section.SectionID) {
        i.SectionName = section.SectionName;
        i.Description = section.Description;
      }
    });

    this.editSectionModal.close();
  }

  async editFieldConfirm(field) {
    // await this.confirmDeleteField(field.FieldID.toString(), true)
    await this.getFields();
    this.addEditFieldModal.close();
  }

  confirmationEvent(id: number) {
    switch (this.confirmationType) {
      case 'DeleteSection': this.confirmDeleteSection(id);
        break;

      case 'DeleteField': this.confirmDeleteField(id);
        break;

      case 'DeleteAppliesTo': this.confirmDeleteAppliesTo(id);
        break;

      case 'DeleteFieldOption': this.confirmDeleteFieldOption(id);
        break;
    }
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public async movePosition(section: Section, direction: DirectionEnum) {

    if (direction === DirectionEnum.Previous
      && this.sectionsModel.Sections[0].SectionID === section.SectionID) {
      return;
    } else if (direction === DirectionEnum.Next
      && this.sectionsModel.Sections[this.sectionsModel.Sections.length - 1].SectionID === section.SectionID) {
      return;
    }

    const currentPosition: number =
      this.utilities.getElementPositionInArray(this.sectionsModel.Sections, 'SectionID', section.SectionID) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;

    const data = this.getEditOrderData(this.templateId, Number(section.SectionID), desiredPosition);

    const editOrderResponse = await this.service.editOrder(data).toPromise();

    if (editOrderResponse.Success === true) {
      this.utilities.moveElementInArray(this.sectionsModel.Sections, currentPosition - 1, desiredPosition - 1);
      this.recalculateSectionOrders();
      this.toastr.success(editOrderResponse.Message);
    } else if (editOrderResponse === false) {
      this.toastr.error(editOrderResponse.Message);
    }


  }

  public async moveFieldPosition(section: FieldSection, fieldId: number, direction: DirectionEnum) {
    if (direction === DirectionEnum.Previous
      && section.Fields[0].FieldID === fieldId) {
      return;
    } else if (direction === DirectionEnum.Next
      && section.Fields[section.Fields.length - 1].FieldID === fieldId) {
      return;
    }

    const currentPosition: number =
      this.utilities.getElementPositionInArray(section.Fields, 'FieldID', fieldId) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;

    const data = this.getChangeFieldOrderData(this.templateId, section.SectionID, fieldId, desiredPosition);

    const editOrderResponse = await this.service.changeFieldOrder(data).toPromise();

    if (editOrderResponse.Success === true) {
      this.utilities.moveElementInArray(section.Fields, currentPosition - 1, desiredPosition - 1);
      this.recalculateFieldOrders(section);
      this.toastr.success(editOrderResponse.Message);
    } else if (editOrderResponse === false) {
      this.toastr.error(editOrderResponse.Message);
    }


  }

  private getEditOrderData(templateId: number, sectionId: number, desiredPosition: number) {
    return {
      Data: {
        TemplateID: templateId,
        SectionID: sectionId,
        OrderNumber: desiredPosition
      }
    };
  }

  private getChangeFieldOrderData(templateId: number, sectionId: number, fieldId: number, desiredPosition: number) {
    return {
      Data: {
        TemplateID: templateId,
        SectionID: sectionId,
        FieldID: fieldId,
        OrderNumber: desiredPosition
      }
    };
  }

  private recalculateSectionOrders(): void {
    for (let i = 0; i < this.sectionsModel.Sections.length; i++) {
      const element = this.sectionsModel.Sections[i];
      element.OrderNumber = i + 1;
    }
  }

  private recalculateFieldOrders(section: FieldSection): void {
    for (let i = 0; i < section.Fields.length; i++) {
      const element = section.Fields[i];
      element.OrderNumber = i + 1;
    }
  }

  public editField(sectionId: number, field: Field) {
    this.addEditFieldModal.show(this.templateId, sectionId, field);
  }

  public addField(sectionId: number) {
    this.addEditFieldModal.show(this.templateId, sectionId);
  }

  public async apply(mulitple?: boolean) {
    try {
      const data = {
        Data: {
          TemplateID: this.templateId,
          ClientID: this.displayAppliesToCompanyDropdown ? this.selectedAppliesToCompany.clientId.toString() : '0',
          AppliesTo: this.selectedAppliesTo.Value,
          AppliesToType: this.displayAppliesToThirdDropdown ? this.selectedAppliesToThirdDropdown.value : ''
        }
      };

      const response = await this.service.addAppliesTo(data).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message);
        if (!mulitple) {
          this.getAppliesTo();
        }
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langAddingAppliesToError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langAddingAppliesToError'));
      throw error;
    }
  }

  public async onSelectedAppliesToChange() {

    try {

      const data = {
        Data: {
          TemplateID: this.templateId,
          AppliesToType: this.selectedAppliesTo.Value
        }
      };

      const response = await this.service.appliesToChange(data).toPromise();

      if (response.Success && this.selectedAppliesTo.Value) {
        this.displayAppliesToCompanyDropdown = true;

        if (response.hasOwnProperty('Dropdowns') && response.Dropdowns != null) {
            this.displayAppliesToThirdDropdown = true;

            this.appliesToThirdDropdownOptions = [];
            response.Dropdowns[0].arrDDAppliesToTypes.forEach(item => {
              const keys = Object.keys(item);

              this.appliesToThirdDropdownOptions.push({
                label: item[keys[1]],
                value: item[keys[0]]
              });
              this.selectedAppliesToThirdDropdown = JSON.parse(JSON.stringify(this.appliesToThirdDropdownOptions[0]));
            });
          } else {
            this.displayAppliesToThirdDropdown = false;
          }

          if (this.selectedAppliesTo?.Value === 'Company Group'
            || this.selectedAppliesTo?.Value === 'Company Status'
            || this.selectedAppliesTo?.Value === 'Company Type') {
              this.displayAppliesToCompanyDropdown = false;
          }

      } else {
        this.displayAppliesToCompanyDropdown = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorHappendDuringOption'));
      throw error;
    }
  }

  public onDeleteFieldOption(data: any) {
    this._incomingFieldId = data.fieldId;
    this.isConfirmation = true;
    this.confirmationMessage = `
      Are you sure you want to delete Field Option ${data.Value}? 
      The deletion will take effect immediately. 
      We will also delete it from all existing filled templates that contain that value.
    `;
    this.confirmationMessageHeader = `Delete Field Option`;
    this.confirmationId = data.Value;
    this.confirmationType = 'DeleteFieldOption';
    this.messageIsHTML = false;    
  }

  public confirmDeleteFieldOption(optionValue: string | number) {
    const data = {
      ItemType: 'Template',
      Data: {
        FieldID: this._incomingFieldId,
        Value: optionValue
      }
    };

    this.service.deleteFieldOption(data).subscribe(response => {
      if (response.Success === true || response.Success === false) {
        this.toastr.success(response.Message);
        this.addEditFieldModal.addEditFieldModel.Options = 
        this.addEditFieldModal.addEditFieldModel.Options.filter(i => i.Option !== data.Data.Value);
        this.pullDown = [];
        this.addEditFieldModal.addEditFieldModel.Options.forEach((obj) => {
          this.pullDown.push({
            label: obj.Option,
            value: obj.Option,
          });
        });
        this.closeConfirmation();
      }
    }, error => {
      this.toastr.error(this.translate.instant('langDeletingFieldOptionError'));
      throw error;
    });
  }

  public onEditFieldOption(event): void {
    this.loader.show();
    const option: FieldOption = event.option;

    const data = {
      ItemType: 'Template',
      Data: {
        FieldID: event.fieldId,
        OldValue: option.OriginalOption,
        NewValue: option.Option
      }
    };

    this.service.editFieldOption(data).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.Success === true || response.Success === false) {
        this.toastr.success(response.Message);
        this.addEditFieldModal.addEditFieldModel.Options = 
          this.addEditFieldModal.addEditFieldModel.Options.map(o => {
            if (o.OriginalOption === option.OriginalOption) {
              o.OriginalOption = o.Option;
              o.Option = o.Option;
              o.IsEdit = false;
            }

            return o;
        });
      }
    }, error => {
      this.toastr.error(this.translate.instant('langEditingFieldOptionError'));
      throw error;
    });

  }

  public moveSection(section: Section): void {
    const templateOptions: PrimeOption[] = [];
    this._templateList.forEach(t => {
      templateOptions.push({
        label: t.TemplateName,
        value: t.TemplateID.toString()
      })
    })

    this.moveSectionComponent.show(Number(section.SectionID), section.SectionName, this.templateId, templateOptions);
  }

  public onMove(moveSectionData: MoveSectionData): void {
    this.loader.show();
    const data: MoveSectionRequest = {
      ItemType: '',
      Data: {
        SectionIDMove: moveSectionData.SectionIDMove,
        TemplateIDFrom: moveSectionData.TemplateIDFrom,
        TemplateIDTo: Number(moveSectionData.TemplateIDTo)
      }
    }

    this.service.moveSection(data).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.Success === false) {
        this.toastr.error(response.Message);
      }

      if (response.Success === true) {
        this.sectionsModel.Sections = this.sectionsModel.Sections.filter(s => s.SectionID !== moveSectionData.SectionIDMove);
        this.toastr.success(response.Message);
        this.moveSectionComponent.close();
      }
      
    }, error => {
      this.toastr.error(this.translate.instant('langMovingSectionError'));
      throw error;
    });
  }

  onCompanyChange(event: any) {
    if (event?.clientName) {
      this.selectedAppliesToCompany = event;
    } else {
      this.selectedAppliesToCompany = { clientName: '', clientId: 0 };
    }
    
  }

  updateCheckbox(event: any, type:string) {
    if (type == 'ShowInGeneralTab')
      this.templateModel.Tabs[0].ShowInGeneralTab.Value = event.target.checked;
    else if (type == 'ShowInSeperateTab')
      this.templateModel.Tabs[0].ShowInSeperateTab.Value = event.target.checked;
    else
      this.templateModel.Tabs[0].HideInPublicArea.Value = event.target.checked;
  }

  setHeader(flag) {
    if (!flag) {
      this.header = '';
      return;
    }
    this.header = '';
    let templateText = this.translate.instant('langAutomaticallyappliestemplateto') + " ";
    let thirdDropdownText = '';


    if (this.selectedAppliesTo?.Value) {
      templateText += this.selectedAppliesTo.Value;
    } else {
      templateText += 'N/A';
    }

    if (this.displayAppliesToThirdDropdown) {
      if (this.appliesToThirdDropdownOptionsDropdown?.selectedOption?.label) {
        thirdDropdownText = '& '
        thirdDropdownText += this.appliesToThirdDropdownOptionsDropdown?.selectedOption?.label || '';
      } else {
        thirdDropdownText += 'N/A';
      }
    }

    this.header = `${templateText} ${thirdDropdownText}`;
  }

  async onSelectedCompanyList(companyList) {
    for (const company of companyList) {
      this.selectedAppliesToCompany = company;
      await this.apply(true);
    }
    this.getAppliesTo();
    this.header = '';
  }
}
