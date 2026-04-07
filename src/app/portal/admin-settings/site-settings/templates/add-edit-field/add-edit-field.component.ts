import { Component, OnInit, ViewChild, Output, EventEmitter, Input,ElementRef, ChangeDetectorRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { TemplatesService } from '../service/templates.service';
import { ToastrService } from 'ngx-toastr';
import { Field } from '../models/response/fields.model';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import {
  AddEditFieldModel,
  TemplateSection,
  FieldType,
  DropdownIcon,
  Icon,
  FieldOption
} from '../models/response/add-edit-field.model';
import { NgForm } from '@angular/forms';
import { DirectionEnum } from '../../../../../shared/models/enums/direction.enum';
import { Utilities } from '../../../../../services/utilities';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { DateFormatService } from '../../../../../services/date-format.service';
import { DatePipe } from '@angular/common';
import { Subscription, timer } from 'rxjs';
import { SharedService } from '../../../../../shared/shared.service';
import { query } from '@angular/animations';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import Swal from 'sweetalert2'
@Component({
  selector: 'add-edit-field',
  templateUrl: './add-edit-field.component.html'
})
export class AddEditFieldComponent implements OnInit {
  @ViewChild('addEditFieldModal', { static: true }) public addEditFieldModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  @Output() deleteFieldOption: EventEmitter<any> = new EventEmitter<any>();
  @Output() editFieldOptionEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() pullDown = [];
  actionsByElement = new Map<HTMLElement, Subscription>();
  @ViewChild('searchIcon', { static: false }) searchIcon: ElementRef;

  isAdd: boolean;
  directionEnum = DirectionEnum;
  enableWorkflow: boolean = false;
  showEnableWorkflow: boolean = false;

  public yesSections: any[] = [];
  public noSections: any[] = [];

  public workflowSections: any = {};

  addEditFieldModel: AddEditFieldModel;

  templateId: number;
  sectionId: number;
  fieldId: number;
  fieldName: string;
  fieldDescription: string;
  pullDownValue: string;

  sectionOptions: any[] = [];
  selectedSection: string;

  fieldTypeOptions: any[] = [];
  selectedFieldType: string;

  iconOptions: any[] = [];
  selectedIcon: string;

  nameError: boolean;
  sectionError: boolean;
  fieldTypeError: boolean;
  pullDownValueError: boolean;

  fieldkeyName: string = "";
  fieldkeyValue: string = "";
  field: any;

  createOtherOption: boolean = false;
  selectedPullDownOption: any = "";
  isValueAdd: boolean = false;
  iconPreview: any = "";

  defaultFieldValue: any;
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;
  weekDay: any;
  weekendValueSelected = [];
  valueFrom: any;
  valueTo: any;
  isMultiSelectShow: boolean = true;
  key: any;
  value: any;
  keyValueArray = [];
  isAddkeyValue: boolean = false;
  isKeyValueUpdate: boolean = false;
  keyValueUpdateIndex: any;
  keyValueId = 1;
  searchIconList: any = [];
  iconSelected: string;

  searchResult = [];
  filterObjectsForView = [];
  debounce: any = null;
  searchValue: any = "";
  public objectTypeOptions: PrimeOption[];
  public objectOptions: PrimeOption[];
  objectType: any;
  objectOptionsArray = [];
  filterObjects = [];
  HideSectionsIfNoValueSelected: boolean = false;

  constructor(
    private service: TemplatesService,
    private toastr: ToastrService,
    private utilities: Utilities,
    private loader: LoaderService,
    private translate: TranslateService,
    private _dateFormatService: DateFormatService,
    private datePipe: DatePipe,
    private sharedService: SharedService,
    private cdr: ChangeDetectorRef
  ) {
    this.weekDay  = Utilities.weekDayList();
  }

  ngOnInit() {
  }

  public show(templateId: number, sectionId?: number, field?: Field, isAdd?: boolean) {
    this.reset();
    this.isAdd = field ? false : true;
    this.templateId = templateId;
    this.sectionId = sectionId ? sectionId : 0;
    this.field = field;
    this.fieldId = field ? Number(field.FieldID) : 0;
    this.fieldName = field ? field.FieldName : '';
    this.fieldDescription = field ? field.Description : '';
    this.HideSectionsIfNoValueSelected = field ? field['HideSectionsIfNoValueSelected'] : false;
    this.getFieldInfo(this.fieldId, templateId);
  }

  private reset(): void {
    this.isAdd = false;
    this.templateId = 0;
    this.sectionId = 0;
    this.fieldId = 0;
    this.fieldName = '';
    this.fieldDescription = '';
    this.pullDownValue = '';
    this.sectionOptions = [];
    this.fieldTypeOptions = [];
    this.iconOptions = [];
    this.nameError = false;
    this.sectionError = false;
    this.fieldTypeError = false;
    this.pullDownValueError = false;
    this.createOtherOption = false;
    this.defaultFieldValue = '';
    this.pullDown = [];
    this.keyValueId = 1;
    this.searchIconList = [];
    this.searchIcon.nativeElement.value = '';
  }

  private async getFieldInfo(fieldId: number, templateId: number) {
    try {
      this.loader.show();
      const response = await this.service.getFieldInfo(fieldId, templateId).toPromise();
      this.addEditFieldModel = response;
      if (this.addEditFieldModel?.Options) {
        this.addEditFieldModel.Options = this.addEditFieldModel.Options.map((o, i) => {
          return {
            ...o,
            default: false,
            index: i
          }
        });
      }
      this.addEditFieldModel.Dropdowns[1].TemplateSections.forEach((templateSection: TemplateSection) => {
        this.sectionOptions.push({
          label: templateSection.SectionName,
          value: templateSection.SectionID
        });

        if (templateSection.Selected) {
          this.selectedSection = templateSection.SectionID;
        }
      });

      if (this.isAdd) {
        this.selectedSection = this.sectionId.toString();
      }

      this.addEditFieldModel.Dropdowns[0].FieldTypes.forEach((fieldType: FieldType) => {
        this.fieldTypeOptions.push({
          label: fieldType.FieldTypeName,
          value: fieldType.FieldTypeID
        });

        if (fieldType.Selected) {
          this.selectedFieldType = fieldType.FieldTypeID.toString();
        }
      });

      //this.addEditFieldModel.Dropdowns[2].Icons.forEach((icon: DropdownIcon) => {
      //  this.iconOptions.push({
      //    label: icon.IconName,
      //    value: icon.IconID
      //  });

      //  if (icon.Selected) {
      //    this.selectedIcon = icon.IconID;
      //  }
      //});

      //var self = this;
      //this.iconOptions.forEach(function (item, i) {
      //  if (item.value === "") {
      //    self.iconOptions.splice(i, 1);
      //    self.iconOptions.unshift(item);
      //  }
      //});

      this.selectedIcon = this.getIcon(null, this.addEditFieldModel.Icon);
      this.iconPreview = this.addEditFieldModel.Icon;

      if (!this.selectedIcon) {
        this.selectedIcon = "";
      }

      if (this.selectedFieldType == "keyvalue") {
        var option = Helpers.getKeyValueName(this.addEditFieldModel.Options);
        if (option != null) {
          if (option.Key)
            this.fieldkeyName = option.Key;
          if (option.Value)
            this.fieldkeyValue = option.Value;
        }
      }

      this.addEditFieldModel.Options.map(o => {
        o.IsEdit = false;
        o.OriginalOption = o.Option;
      });

      // Remove --OPTION-- for multiSelect
      if ((this.selectedFieldType === 'multiSelect' || this.selectedFieldType === 'option') && this.addEditFieldModel.Options.find(o => o.Option === '--OTHER--')) {
        this.addEditFieldModel.Options = this.addEditFieldModel.Options.filter(o => o.Option !== '--OTHER--');
        this.createOtherOption = true;
      }

      this.addEditFieldModal.show();
      if (this.selectedFieldType == "bool"
        || this.selectedFieldType == "option") {

        this.showEnableWorkflow = true;

        if (this.addEditFieldModel.YesNoSections != ""
          || this.addEditFieldModel.PullDownSections != "")
          this.enableWorkflow = true;
        else
          this.enableWorkflow = false;

        if (this.selectedFieldType == "bool")
          this.generateYesNoWorkFlowOptions();
        else {
          this.generateWorkFlowOptions();
        }
      }
      else {
        this.showEnableWorkflow = false;
        this.enableWorkflow = false;
      }
      this.filterObjectsForView = [];
      this.filterObjects = [];
      if (this.addEditFieldModel['Objects'] && this.addEditFieldModel['Objects'].length > 0) {
        this.filterObjectsForView = this.addEditFieldModel['Objects'];
        this.filterObjectsForView.forEach((data) => {
          var obj = { "object": data.ObjectCategory, "id": data.ObjectID }
          this.filterObjects.push(obj);
        });
      }


      this.setDefaultValueToField(response);
      this.addEditFieldModal.show();

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingFieldError'));
      this.close();
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public close() {
    this.selectedSection = "";
    this.selectedIcon = "";
    this.addEditFieldModal.hide();
  }

  public async updateField(form: NgForm) {
    try {

      this.nameError = false;
      this.sectionError = false;
      this.fieldTypeError = false;

      if (!this.fieldName) {
        this.nameError = true;
      }

      if (this.selectedSection === '0') {
        this.sectionError = true;
      }

      if (!this.selectedFieldType || this.selectedFieldType === '0') {
        this.fieldTypeError = true;
      }

      if (this.nameError || this.sectionError || this.fieldTypeError) {
        return;
      }

      var yesNoSections = {
        YesSections: [],
        NoSections: []
      };

      var yesNoSectionsString = "";
      var pullDownSectionString = "";

      if (this.showEnableWorkflow && this.enableWorkflow) {

        if (this.selectedFieldType == "option") {

          var workFlowSections = {};

          this.addEditFieldModel.Options.forEach(option => { // Read All Options
            if (this.workflowSections.hasOwnProperty(this.parseOption(option.Option))) { // Check If Any Option have value
              workFlowSections[this.parseOption(option.Option)] = [];
              this.workflowSections[this.parseOption(option.Option)].forEach(i => {
                if (i.checked) {
                  workFlowSections[this.parseOption(option.Option)].push({
                    id: i.value,
                    hide: i.hide
                  })
                }
              })
            }
          });


          pullDownSectionString = JSON.stringify(workFlowSections);
          if (pullDownSectionString == "{}")
            pullDownSectionString = "";
        }
        else {
          this.yesSections.forEach(i => {
            if (i.checked)
              yesNoSections.YesSections.push({
                id: i.value,
                hide: i.hide
              });
          })

          this.noSections.forEach(i => {
            if (i.checked)
              yesNoSections.NoSections.push({
                id: i.value,
                hide: i.hide
              });
          });

          yesNoSectionsString = JSON.stringify(yesNoSections);
        }

      }
      var defaultValue = this.defaultFieldValue;
      if (this.selectedFieldType == 'timerange') {
        defaultValue = this.valueFrom + "<ac>" + this.valueTo;
      }
      else if (this.selectedFieldType == 'date') {
        defaultValue = this.datePipe.transform(this.defaultFieldValue, 'yyyy-MM-dd hh:mm:ss');
      }
      else if (this.selectedFieldType == 'keyvalue') {
        defaultValue = JSON.stringify(this.keyValueArray);
      }
      else if (this.selectedFieldType == 'multiSelect' || this.selectedFieldType == 'weekday') {
        var value = [];
        for (const x of defaultValue) {
          value.push(x.value);
         }
        defaultValue = value.toString();
      } else if(this.selectedFieldType == 'option') {
        if (this.addEditFieldModel?.Options?.length) {
          defaultValue = this.addEditFieldModel.Options.find((o:any) => o.default === true)?.Option || null;
        }
      }
      const data = {
        Data: {
          TemplateID: this.templateId,
          SectionID: this.selectedSection,
          FieldID: this.fieldId,
          FieldName: this.fieldName,
          Description: this.fieldDescription,
          FieldType: this.selectedFieldType,
          Required: this.addEditFieldModel.Required.Value,
          FieldIcon: this.selectedIcon,
          Options: this.getPullDownOptions(),
          YesNoSections: yesNoSectionsString,
          PullDownSections: pullDownSectionString,
          AllowHTML: false,
          DefaultValue: defaultValue,
          FilterObjects: this.addEditFieldModel['FilterObjects'] ? this.addEditFieldModel['FilterObjects'].Value : false,
          Objects: this.filterObjects ? JSON.stringify(this.filterObjects) : JSON.stringify([]),
          HideSectionsIfNoValueSelected: this.HideSectionsIfNoValueSelected,
          IncludeTime: this.addEditFieldModel['IncludeTime'] ? this.addEditFieldModel['IncludeTime'].Value : false,
        }
      };

      if (this.selectedFieldType == "ntext")
        data.Data.AllowHTML = this.addEditFieldModel.AllowHTML.Value;

      if (this.selectedFieldType == "keyvalue") {
        if (this.fieldkeyName == "")
          this.fieldkeyName = "Key";
        if (this.fieldkeyValue == "")
          this.fieldkeyValue = "Value";
        var option = {
          Key: this.fieldkeyName.replace(/,/g, "-"),
          Value: this.fieldkeyValue.replace(/,/g, "-")
        }

        data.Data.Options = JSON.stringify(option);
      }

      const response = await this.service.editField(data).toPromise();

      if (response.Success === true) {
        form.resetForm();
        this.toastr.success(response.Message);
        this.modalSave.emit(data.Data);
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langEditingFieldError'));
      }


    } catch (error) {
      this.toastr.error(this.translate.instant('langEditingFieldError'));
      throw error;
    }
  }

  //public selectIcon(icon: Icon) {
  //  const searchString = 'fa ';
  //  const index = icon.Value.indexOf(searchString);
  //  if (index === -1) {
  //    console.log('Error while selecting icon.');
  //    return;
  //  }

  //  const slicedIconName: string = icon.Value.slice(0, index) + icon.Value.slice(index + searchString.length);
  //  const clickedIcon: DropdownIcon = this.addEditFieldModel.Dropdowns[2].Icons.find(option => option.IconName === slicedIconName);

  //  this.selectedIcon = clickedIcon.IconID;
  //}

  public onSectionChange(event) {
    if (event.value !== '0') {
      this.sectionError = false;
    } else {
      this.sectionError = true;
    }

    //this.generateYesNoWorkFlowOptions(true);
    //this.generateWorkFlowOptions("", true);
  }

  public onFieldChange(event) {
    if (event.value !== '0') {
      this.fieldTypeError = false;
    } else {
      this.fieldTypeError = true;
    }

    if (this.selectedFieldType === 'bool') {
      //this.enableWorkflow = true;
      this.showEnableWorkflow = true;
      this.generateYesNoWorkFlowOptions();
    }
    else if (this.selectedFieldType == "option") {
      //this.enableWorkflow = true;
      this.showEnableWorkflow = true;
      this.generateWorkFlowOptions();
    }
    else {
      this.enableWorkflow = false;
      this.showEnableWorkflow = false;
    }
    this.defaultFieldValue = '';
  }

  public addPullDownValue() {
    this.isValueAdd = true;
    this.isMultiSelectShow = false;
    document.getElementById("elementId").focus();
    if (this.addEditFieldModel.Options.filter(o => o.Option.toString().trim() === this.pullDownValue.toString().trim()).length > 0) {
      this.toastr.error(this.translate.instant('langSpecifiedValueAlreadyExists'));
      return;
    }

    if (this.utilities.isNullOrWhiteSpace(this.pullDownValue)) {
      this.pullDownValueError = true;
    } else {
      this.pullDownValueError = false;

      this.addEditFieldModel.Options.push({
        Option: this.pullDownValue,
        OriginalOption: this.pullDownValue
      });

      this.generateWorkFlowOptions(this.pullDownValue);
      this.pullDown = [{ label: 'Select an option', value: '' }];
        this.pullDown.push({
          label: this.pullDownValue,
          value: this.pullDownValue
        });
      this.pullDownValue = '';
      setTimeout(() => {                    
        this.isMultiSelectShow = true;
      }, 300);
    }
  }

  public deletePullDownValue(pullDownValue: FieldOption): void {
    this.deleteFieldOption.emit({ fieldId: this.fieldId, Value: pullDownValue.Option });
    if (this.workflowSections.hasOwnProperty(this.parseOption(pullDownValue.Option))) {
      delete this.workflowSections[this.parseOption(pullDownValue.Option)];
      if (this.selectedPullDownOption == this.parseOption(pullDownValue.Option))
        this.selectedPullDownOption = "";
    }
  }

  private getPullDownOptions(): string {
    let options = '';

    if (this.addEditFieldModel.Options.length === 0) {
      return options;
    }

    this.addEditFieldModel.Options.forEach(i => {
      options += i.Option + '<ac>';
    });

    if ((this.selectedFieldType === 'multiSelect' || this.selectedFieldType === 'option') && this.createOtherOption) {
      options += '--OTHER--<ac>';
    }

    options = options.substring(0, options.length - 4);

    return options;
  }

  public movePosition(pullDownOption: any, direction: DirectionEnum) {

    if (direction === DirectionEnum.Previous
      && this.addEditFieldModel.Options[0].Option === pullDownOption.Option) {
      return;
    } else if (direction === DirectionEnum.Next
      && this.addEditFieldModel.Options[this.addEditFieldModel.Options.length - 1].Option === pullDownOption.Option) {
      return;
    }

    const currentPosition: number =
      this.utilities.getElementPositionInArray(this.addEditFieldModel.Options, 'Option', pullDownOption.Option) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;
    this.utilities.moveElementInArray(this.addEditFieldModel.Options, currentPosition - 1, desiredPosition - 1);

    if (this.addEditFieldModel?.Options?.length) {
      this.addEditFieldModel.Options.forEach((o:any, i) => o.index = i);
    } 
  }

  public allowEditFieldOption(option: FieldOption): void {
    if (option.IsEdit) {
      option.Option = option.OriginalOption;
    }

    option.IsEdit = !option.IsEdit;
  }

  public editFieldOption(option: FieldOption) {
    if (this.utilities.isNullOrWhiteSpace(option.Option)) {
      this.toastr.error(this.translate.instant('langOptionCannotBeEmpty'));
      return;
    }

    if (this.addEditFieldModel.Options.filter(o => o.OriginalOption.toString().trim() === option.Option.trim()).length > 0) {
      this.toastr.error(this.translate.instant('langSpecifiedValueAlreadyExists'));
      return;
    }

    this.editFieldOptionEvent.emit({ fieldId: this.fieldId, option: option });

    if (this.workflowSections.hasOwnProperty(option.OriginalOption)) {
      this.workflowSections[this.parseOption(option.Option)] = [];
      this.workflowSections[this.parseOption(option.Option)] = this.workflowSections[option.OriginalOption]
      delete this.workflowSections[this.parseOption(option.OriginalOption)];
      if (this.selectedPullDownOption == this.parseOption(option.OriginalOption))
        this.selectedPullDownOption = this.parseOption(option.Option);
    }
  }

  changeWorkflow() {
    if (this.selectedSection == "0" || this.selectedSection == null || this.selectedSection == '') {
      this.enableWorkflow = false;
      $('#enableWorkflow').prop('checked', false);
      this.toastr.error(this.translate.instant('langPleaseSelectSection'));
      return;
    }

    if (this.selectedFieldType == "bool") {
      this.generateYesNoWorkFlowOptions();
    }
    else
      this.generateWorkFlowOptions();
  }

  generateYesNoWorkFlowOptions(change = false) {
    this.yesSections = [];
    this.noSections = [];

    if (this.enableWorkflow) {

      var yesNoSections = {
        YesSections: [],
        NoSections: []
      };

      if (this.addEditFieldModel.YesNoSections != null
        && this.addEditFieldModel.YesNoSections != "") {
        var numYesSection = JSON.parse(this.addEditFieldModel.YesNoSections).YesSections.findIndex(
          value => { return typeof value == "object" });

        var numNoSection = JSON.parse(this.addEditFieldModel.YesNoSections).NoSections.findIndex(
          value => { return typeof value == "object" });

        if (numNoSection >= 0 || numYesSection >= 0) {
          yesNoSections = JSON.parse(this.addEditFieldModel.YesNoSections);
        }
      }

      else {
        //this.sectionOptions.forEach(section => {
        //  yesNoSections.YesSections.push(section.value);
        //  yesNoSections.NoSections.push(section.value);
        //})
      }

      this.sectionOptions.forEach(section => {
        if (section.value != "0" && section.value != "") {
          var disable = false;
          var check = false;
          var hide = "0";

          yesNoSections.YesSections.forEach(i => {
            if (section.value == i.id) {
              check = true;
              hide = i.hide;
            }
          });

          this.yesSections.push({
            value: section.value,
            label: section.label,
            checked: check,
            disable: disable,
            hide: hide,
          });
          check = false;
          yesNoSections.NoSections.forEach(i => {
            if (section.value == i.id) {
              check = true;
              hide = i.hide;
            }
          });

          this.noSections.push({
            value: section.value,
            label: section.label,
            checked: check,
            disable: disable,
            hide: hide,
          });
        }
      });
    }
  }

  generateWorkFlowOptions(option = "", change = false) {
    if (option) {
      this.workflowSections[this.parseOption(option)] = [];
      this.sectionOptions.forEach(section => {
        if (section.value != "0" && section.value != "") {
          var disable = false;
          var check = false;
          var hide = "0";

          this.workflowSections[this.parseOption(option)].push({
            value: section.value,
            label: section.label,
            checked: check,
            disable: disable,
            hide: hide,
          });
        }

      });
    }
    else {
      this.workflowSections = {};
      var workflowSections = {};

      if (this.enableWorkflow) {

        if (this.addEditFieldModel.PullDownSections != null
          && this.addEditFieldModel.PullDownSections != ""
          && this.addEditFieldModel.PullDownSections != "{}") {

          workflowSections = JSON.parse(this.addEditFieldModel.PullDownSections);

        }

        this.addEditFieldModel.Options.forEach(option => { // Read All Options
          if (workflowSections.hasOwnProperty(this.parseOption(option.Option))) { // Check If Any Option have value
            this.workflowSections[this.parseOption(option.Option)] = [];
            // Loop through all option configuration.

            this.sectionOptions.forEach(section => {
              if (section.value != "0" && section.value != "") {
                var disable = false;
                var check = false;
                var hide = "0";

                workflowSections[this.parseOption(option.Option)].forEach(i => {
                  if (section.value == i.id) {
                    check = true;
                    hide = i.hide;
                  }
                });

                this.workflowSections[this.parseOption(option.Option)].push({
                  value: section.value,
                  label: section.label,
                  checked: check,
                  disable: disable,
                  hide: hide,
                });
              }

            });
          }
          else {
            this.workflowSections[this.parseOption(option.Option)] = [];
            this.sectionOptions.forEach(section => {
              if (section.value != "0" && section.value != "") {
                var disable = false;
                var check = false;
                var hide = "0";

                this.workflowSections[this.parseOption(option.Option)].push({
                  value: section.value,
                  label: section.label,
                  checked: check,
                  disable: disable,
                  hide: hide,
                });
              }

            });
          }
        })
      }
    }
  }

  parseOption(option) {
    return escape(option);
  }

  onChangeIcon(x) {

    var icon = x.target.value;

    if (icon) {
      icon = icon.replace(/"/g, "");

      if (icon.indexOf("<i class=") >= 0) {
        icon = icon.replace("<i class=", "");
      }

      if (icon.indexOf("></i>") >= 0) {
        icon = icon.replace("></i>", "");
      }

      this.iconPreview = icon;
    }
    else
      this.iconPreview = "";
  }

  getDateTimeFormat() {
      this._dateFormatService.getDateFormat()
        .subscribe(response => {
          this.dateFormatForMoment = response.DatePickerFormat;
          this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        });
  }


  isDefaultValueShow() {
    if ( this.selectedFieldType == 'decimal' || this.selectedFieldType == 'int'
      || this.selectedFieldType == 'hyperlink'  || this.selectedFieldType == 'rtext' || this.selectedFieldType == 'ntext' )
      return true;
    else
      return false;
  }
 
  //onmultiSelectChange(field) {
  //  var value = [];
  //  for (const x of field.value) {
  //    value.push(x.value);
  //  }
  //  this.defaultFieldValue = value.toString();
  //}

  onTimeRangeChange(data,type) {
    if (type == 'valueFrom') 
      this.valueFrom = data;
    else
      this.valueTo = data;
  }

  addKey() {
    this.keyValueArray.push({
      key: this.key,
      value: this.value,
      keyId: this.keyValueId
    });
    this.keyValueId++;
    this.isAddkeyValue = false;
    this.key = '';
    this.value = '';
    this.toastr.success(this.translate.instant('langKeyAddedSuccess'));
  }

  deleteKey(val) {
    this.keyValueArray = this.keyValueArray.filter(x => (x.key != val.key && x.value != val.value));
  }

  updateKey() {
    if (this.keyValueArray) {
      this.keyValueArray[this.keyValueUpdateIndex].key = this.key;
      this.keyValueArray[this.keyValueUpdateIndex].value = this.value;
      this.isAddkeyValue = false;
      this.key = '';
      this.value = '';
      this.isKeyValueUpdate = null;
      this.isKeyValueUpdate = false;
    }
  }

  editKey(data, indexToEdit) {
    this.isAddkeyValue = true;
    this.isKeyValueUpdate = true;
    this.keyValueUpdateIndex = indexToEdit;
    this.key = data.key;
    this.value = data.value;
  }

 
  async onFilterObjectsChange() {
    var fieldID = this.addEditFieldModel.Dropdowns[0].FieldTypes.find((obj) => obj.FieldTypeID == this.selectedFieldType);
    const response = await this.service.getTemplateFormPortalObjectFilterObjectOptions(this.templateId, fieldID.FieldTypeID).toPromise();
    if (response.Success === true) {
    } else if (response.Success === false) {
      this.toastr.error(response.Message);
    } else {
      this.toastr.error(this.translate.instant('langEditingFieldError'));
    }


  } catch(error) {
    this.toastr.error(this.translate.instant('langEditingFieldError'));
    throw error;
  }

  searchAllObjects(val) {
    this.sharedService.search(this.searchValue).subscribe(response => {
      if (response) {
        this.searchResult = response;
      }
    }, error => {
      console.log('error', error);
    });
  }

  addObject(data) {
    var obj = { "object": data.itemType, "id": data.id }
    var viewObject = { 'ObjectCategory': data.itemType, 'ObjectID': data.id, 'ObjectName': data.name}
    this.filterObjects.push(obj);
    this.filterObjectsForView.push(viewObject);
    this.searchResult = [];
    this.searchValue = '';
  }

  deleteObject(value) {
    this.filterObjectsForView = this.filterObjectsForView.filter(x => x.ObjectID != value);
    this.filterObjects = this.filterObjects.filter(x => x.id != value);
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(1000).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  handleSearchingIcon() {
    if (this.searchIcon.nativeElement.value) {
      this.loader.show();
      var body = { query: '{search(version: \"6.4.0\", query: \"' + this.searchIcon.nativeElement.value + '\") { id, label}}' }
      this.sharedService.getFontawesomeIcon(body).subscribe((response) => {
        this.searchIconList = response.data['search'];
        this.loader.hide();
      });
    }
    else {
      this.searchIconList
    }
  }

  public selectIcon(type, id, isBrand = false) {
    this.selectedIcon = this.getIcon(type, id, isBrand);
    this.searchIconList = [];
  }

  getIcon(type, icon, isBrand = false) {
    if (isBrand)
      return 'fa-brands fa-' + icon;
    if (type)
      return type + ' fa-' + icon;
    if (icon) {
      if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
        return this.getIconFAS(icon);
      } else {
        return "fas " + this.getIconFAS(icon);
      }
    }
    else
      return ""
  }

  getIconFAS(icon) {
    return icon.replace('fa ', 'fas ');
  }
  
  filterObjectsChecked() {
    this.filterObjects = [];
    this.filterObjectsForView = [];
  }

  setDefaultValueToField(response) {
    if (response && response.DefaultValue && (response.DefaultValue != '' || response.DefaultValue != null)) {
      if (this.selectedFieldType == 'bool')
        this.defaultFieldValue = (response.DefaultValue == '0' || response.DefaultValue == false || response.DefaultValue == 'false') ? false : true;

      else if (this.selectedFieldType == 'decimal' || this.selectedFieldType == 'int'
        || this.selectedFieldType == 'hyperlink' || this.selectedFieldType == 'rtext' || this.selectedFieldType == 'ntext')
        this.defaultFieldValue = response.DefaultValue;

      else if (this.selectedFieldType == 'date') {
        this.defaultFieldValue = response.DefaultValue ? new Date(response.DefaultValue) : null;
      }
      else if (this.selectedFieldType == 'keyvalue') {
        this.isAddkeyValue = true;
        this.keyValueArray = response.DefaultValue ? response.DefaultValue : [];
      }
      else if (this.selectedFieldType == 'weekday') {
        var MFieldValue = [];

        var selectedValues = response.DefaultValue.toString().includes(',') ? response.DefaultValue.split(',') : response.DefaultValue.toString();

        if (selectedValues.length <= 1) {
          var existing = Utilities.weekDayList().filter(i => i.value.toString() === selectedValues);
          if (existing.length > 0) {
            MFieldValue.push({
              label: existing[0].label,
              value: existing[0].value
            });
          }
        }
        else {
          selectedValues = selectedValues.sort();
          for (const x of selectedValues) {
            var existing = Utilities.weekDayList().filter(i => i.value.toString() === x);
            if (existing.length > 0) {
              MFieldValue.push({
                label: existing[0].label,
                value: existing[0].value
              });
            }
          }
        }
        this.defaultFieldValue = MFieldValue;
      }
      else if (this.selectedFieldType === 'option' || this.selectedFieldType === 'multiSelect') {
        if (response.Options) {
          this.pullDown = [{ label: 'Select an option', value: '' }];
          response.Options.forEach((option) => {
            this.pullDown.push({
              label: option.Option,
              value: option.Option
            });
          });
        }
        if (this.selectedFieldType === 'option') {
          this.defaultFieldValue = response.DefaultValue;
          if (this.addEditFieldModel?.Options?.length && response.DefaultValue) {
            this.addEditFieldModel.Options.forEach((o:any) => o.default = o?.Option === response.DefaultValue);
          }
        }
        else {
          var MFieldValue = [];
          const multiSelectArray = response.DefaultValue.split(',');
          if (multiSelectArray) {
            multiSelectArray.forEach((value) => {
              MFieldValue.push({
                label: value,
                value: value
              })
            });
            this.defaultFieldValue = MFieldValue;
            this.isMultiSelectShow = true;
          }
        }

      }
      else if (this.selectedFieldType == 'timerange') {
        var timeRange = response.DefaultValue?response.DefaultValue.split('<ac>'):null;
        if (timeRange) {
          this.valueFrom = "";
          this.valueTo = "";
          if (timeRange.length > 0) {
            if (timeRange.length >= 1) {
              if (timeRange[0]) {
                this.valueFrom = timeRange[0];
              }
              if (timeRange[1]) {
                this.valueTo = timeRange[1];
              }
            }
            else {
              this.valueFrom = timeRange[0];
            }
          }
        }

      }
      this.cdr.detectChanges();
    }
  }

  checkValueisBrand(inputValue) {
    var isvalueBrand = Helpers.brands.find((val) => inputValue.includes(val));
    if (isvalueBrand)
      return true;
    else
      return false;
  }

  checkWorkflow(section) {
    try {
      if (section.checked) {
        if (this.selectedSection && (section.value.toString() == this.selectedSection.toString())) {
          var self = this;
          setTimeout(function () {
            section.checked = false;
            self.cdr.detectChanges();
          }, 1000);
          Swal.fire({
            icon: 'error',
            title: "Error",
            html: "You can not select this section because the field is associated with this section"
          });
        }
      }
    }
    catch (e) {
    }
  }

  onPulldownDefaultChange(option) {
    this.addEditFieldModel.Options.forEach(o => {
      if (o.Option === option.Option) {
        o.default = option.default;
      } else {
        o.default = false;
      }
    }
    );
  }
}
