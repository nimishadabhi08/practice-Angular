import { Component, OnInit, ViewChild, Output, EventEmitter, ChangeDetectorRef, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { AddEditFieldModel, FormSection, FieldType, Icon, IconItem } from '../models/add-edit-field.model';
import { DirectionEnum } from '../../../../../shared/models/enums/direction.enum';
import { Utilities } from '../../../../../services/utilities';
import Swal from 'sweetalert2'
import { SharedService } from '../../../../../shared/shared.service';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { Subscription, timer } from 'rxjs';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { TranslateService } from '@ngx-translate/core';
import { DateFormatService } from '../../../../../services/date-format.service';
import { DatePipe } from '@angular/common';
import { Helpers } from '../../../../../core/helpers/customHelpers';


@Component({
  selector: 'add-edit-form-field',
  templateUrl: './add-edit-form-field.component.html'
})
export class AddEditFormFieldComponent implements OnInit {
  @ViewChild('addEditFieldModal', { static: true }) public addEditFieldModal: ModalDirective;
  @Output() public save: EventEmitter<any> = new EventEmitter<any>();
  actionsByElement = new Map<HTMLElement, Subscription>();
  @ViewChild('searchIcon', { static: false }) searchIcon: ElementRef;
  public isEdit: boolean;
  public fieldGroup: UntypedFormGroup;

  public addEditFieldModel: AddEditFieldModel;
  public sectionOptions: any[] = [];
  public fieldTypeOptions: any[] = [];
  public iconOptions: any[] = [];
  //public options: any[];
  public pullDownValueError: boolean;
  public pullDownValueDuplicateError: boolean;
  get fieldName(): AbstractControl { return this.fieldGroup.get('fieldName'); }
  get section(): AbstractControl { return this.fieldGroup.get('section'); }
  get fieldType(): AbstractControl { return this.fieldGroup.get('fieldType'); }

  directionEnum = DirectionEnum;
  enableWorkflow: boolean = false;
  showEnableWorkflow: boolean = false;
  isValueAdd:boolean=false;

  public yesSections: any[] = [];
  public noSections: any[] = [];
  public workflowSections: any = {};
  defaultFieldValue: any;
  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;

  weekDay: any;
  pullDown = [];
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
  selectedIcon: string;
  searchIconList: any = [];
  iconSelected: string;
  fieldTypeError: boolean;


  filterObjectsForView = [];
  debounce: any = null;
  searchValue: any = "";
  public objectTypeOptions: PrimeOption[];
  public objectOptions: PrimeOption[];
  objectType: any;
  objectOptionsArray = [];
  filterObjects = [];
  searchResult = [];
  FilterObjects: boolean = false;
  HideSectionsIfNoValueSelected: boolean = false;
  IncludeTime: boolean = false;
  constructor(
    private _fb: UntypedFormBuilder,
    private utilities: Utilities,
    private cdRef: ChangeDetectorRef,
    private sharedService: SharedService,
    private loader: LoaderService,
    private toastr: ToastrService,
    private translate: TranslateService,
    private _dateFormatService: DateFormatService,
    private datePipe: DatePipe,
  ) {
    this.weekDay = Utilities.weekDayList();
  }

  ngOnInit() {
    this.fieldGroup = this._fb.group({
      fieldName: ['', [Validators.required]],
      fieldDescription: [''],
      section: [''],
      fieldType: [''],
      required: [false],
      icon: [''],
      pullDownValue: [''],
      IncludeTime: [false],
    });
  }

  public show(addEditFieldModel: AddEditFieldModel, isEdit: boolean) {
    if (addEditFieldModel?.Options) {
      addEditFieldModel.Options = addEditFieldModel.Options.map((o, i) => {
        return {
          ...o,
          default: false,
          index: i
        }
      });
    }
    this.reset();

    this.isEdit = isEdit;
    this.addEditFieldModel = addEditFieldModel;
    this.filterObjectsForView = [];
    this.filterObjects = [];
    this.FilterObjects = this.addEditFieldModel.FilterObjects;
    if (this.addEditFieldModel['Objects'] && this.addEditFieldModel['Objects'].length > 0) {
      this.filterObjectsForView = this.addEditFieldModel['Objects'];
      this.filterObjectsForView.forEach((data) => {
        var obj = { "object": data.ObjectCategory, "id": data.ObjectID }
        this.filterObjects.push(obj);
      });
    }
    addEditFieldModel.Dropdowns[0].FormSections.forEach((item: FormSection) => {
      this.sectionOptions.push({
        label: item.SectionName,
        value: item.SectionID
      });

      if (item.Selected) {
        this.fieldGroup.patchValue({
          section: item.SectionID
        });
      }
    });

    addEditFieldModel.Dropdowns[1].FieldTypes.forEach((item: FieldType) => {
      this.fieldTypeOptions.push({
        label: item.FieldTypeName,
        value: item.FieldTypeID
      });

      if (item.Selected) {
        this.fieldGroup.patchValue({
          fieldType: item.FieldTypeID
        });
      }
    });

    addEditFieldModel.Icons.forEach((item: Icon) => {
      item.Icons.forEach((iconItem: IconItem) => {
        this.iconOptions.push({
          label: iconItem.Text,
          value: iconItem.Value
        });
      });
    });

    this.iconOptions.unshift({
      label: 'Select None',
      value: ''
    });

    if (addEditFieldModel.Icon) {
      this.fieldGroup.patchValue({
        icon: addEditFieldModel.Icon
      });
      this.selectedIcon = this.getIcon(null, this.addEditFieldModel.Icon);

    } else {
      this.fieldGroup.patchValue({
        icon: this.iconOptions[0].value
      });
    }

    if (addEditFieldModel.Name) {
      this.fieldGroup.patchValue({
        fieldName: addEditFieldModel.Name
      });
    }

    if (addEditFieldModel.Description) {
      this.fieldGroup.patchValue({
        fieldDescription: addEditFieldModel.Description
      });
    }

    this.fieldGroup.patchValue({
      required: addEditFieldModel.Required ? true : false,
      IncludeTime: addEditFieldModel.IncludeTime ? true : false,
      FilterObjects: addEditFieldModel.FilterObjects ? true:false
    });


    if (addEditFieldModel.FieldType == "bool"
      || addEditFieldModel.FieldType == "option") {

      this.showEnableWorkflow = true;

      if (addEditFieldModel.YesNoSections != ""
        || addEditFieldModel.PullDownSections != "")
        this.enableWorkflow = true;
      else
        this.enableWorkflow = false;

      if (addEditFieldModel.FieldType == "bool")
        this.generateYesNoWorkFlowOptions();
      else {
        this.generateWorkFlowOptions();
      }
    }
    else {
      this.showEnableWorkflow = false;
      this.enableWorkflow = false;
    }


    if (!this.selectedIcon) {
      this.selectedIcon = "";
    }

    this.HideSectionsIfNoValueSelected = (addEditFieldModel && addEditFieldModel['HideSectionsIfNoValueSelected']) ? addEditFieldModel['HideSectionsIfNoValueSelected'] : false;
    this.setDefaultValueToField(addEditFieldModel);
    this.addEditFieldModal.show();
  }

  private reset(): void {
    this.isEdit = false;
    //this.options = [];
    this.addEditFieldModel = null;
    this.sectionOptions = [];
    this.fieldTypeOptions = [];
    this.iconOptions = [];
    this.enableWorkflow = false;
    this.showEnableWorkflow = false;
    this.fieldGroup.reset();
    this.defaultFieldValue = '';
    this.pullDown = [];
    this.keyValueId = 1;
    this.searchIconList = [];
    this.searchIcon.nativeElement.value = '';
    this.selectedIcon = '';
    this.fieldTypeError = false;
  }

  public close() {
    this.addEditFieldModal.hide();
  }

  //public selectIcon(icon: IconItem) {
  //  if (icon) {
  //    this.fieldGroup.patchValue({
  //      icon: icon.Value
  //    });
  //  }
  //}

  public addPullDownValue() {
    this.isValueAdd = true;
    this.isMultiSelectShow = false;
    document.getElementById("elementId").focus();
    let error = this.addEditFieldModel?.Options?.filter((o) => o?.Option?.trim() === this.fieldGroup?.value?.pullDownValue?.trim())?.length ? true: false;
    if (!this.fieldGroup.value.pullDownValue) {
      this.pullDownValueDuplicateError = false;
      this.pullDownValueError = true;
    } else if(error) {
      this.pullDownValueError = false;
      this.pullDownValueDuplicateError = true;
    } else {
      this.pullDownValueError = false;
      this.pullDownValueDuplicateError = false;
      let index = 0;
      if (this.addEditFieldModel?.Options?.length) {
        index = this.addEditFieldModel.Options.length;
      }

      this.addEditFieldModel.Options.push({
        Option: this.fieldGroup.value.pullDownValue,
        default: false,
        index: index
      });
      this.pullDown = [{ label: 'Select an option', value: '' }];
      this.pullDown.push({
        label: this.fieldGroup.value.pullDownValue,
        value: this.fieldGroup.value.pullDownValue
      });

      this.generateWorkFlowOptions(this.fieldGroup.value.pullDownValue);

      this.fieldGroup.get('pullDownValue').reset();
      setTimeout(() => {
        this.isMultiSelectShow = true;
      }, 300);
    }
  }

  public onSubmit() {
    let formIsValid = true;
    this.fieldTypeError = false;

    if (!this.fieldGroup.value.fieldType || this.fieldGroup.value.fieldType === '0') {
      this.fieldTypeError = true;
    }

    if (this.fieldTypeError) {
      return;
    }

    if (this.fieldName.invalid) {
      formIsValid = false;
      this.fieldName.markAsTouched();
      this.fieldName.updateValueAndValidity();
    }

    if (this.section.value === '0') {
      formIsValid = false;
      this.section.markAsTouched();
      this.section.updateValueAndValidity();
    }

    if (this.fieldType.value === '0') {
      formIsValid = false;
      this.fieldType.markAsTouched();
      this.fieldType.updateValueAndValidity();
    }

    var yesNoSections = {
      YesSections: [],
      NoSections: []
    };

    var yesNoSectionsString = "";
    var pullDownSectionString = "";

    if (this.showEnableWorkflow && this.enableWorkflow) {

      if (this.fieldType.value == "option") {

        var workFlowSections = {};

        this.addEditFieldModel.Options.forEach(option => { // Read All Options
          if (this.workflowSections.hasOwnProperty(this.parseOption(option.Option))) { // Check If Any Option have value
            workFlowSections[this.parseOption(option.Option)] = [];
            this.workflowSections[this.parseOption(option.Option)].forEach(i => {
              if (i.checked && (this.fieldGroup.value.section.toString() != i.value.toString())) {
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
          if (i.checked && (this.fieldGroup.value.section.toString() != i.value.toString())) {
            yesNoSections.YesSections.push({
              id: i.value,
              hide: i.hide
            });
          }
        })

        this.noSections.forEach(i => {
          if (i.checked && (this.fieldGroup.value.section.toString() != i.value.toString())) {
            yesNoSections.NoSections.push({
              id: i.value,
              hide: i.hide
            });
          }
        });

        yesNoSectionsString = JSON.stringify(yesNoSections);
      }

    }
    var defaultValue = this.defaultFieldValue;
    if (this.fieldType.value == 'timerange') {
      defaultValue = this.valueFrom + "<ac>" + this.valueTo;
    }
    if (this.fieldType.value == 'date') {
      defaultValue = this.datePipe.transform(this.defaultFieldValue, 'yyyy-MM-dd hh:mm:ss');
    }
    else if (this.fieldType.value == 'keyvalue') {
      defaultValue = JSON.stringify(this.keyValueArray);
    }
    else if (this.fieldType.value == 'multiSelect' || this.fieldType.value == 'weekday') {
      var value = [];
      for (const x of defaultValue) {
        value.push(x.value);
      }
      defaultValue = value.toString();
    } else if(this.fieldType.value == 'option') {
      if (this.addEditFieldModel?.Options?.length) {
        defaultValue = this.addEditFieldModel.Options.find(o => o.default === true)?.Option || null;
      }
    }
    
    if (formIsValid) {
      this.save.emit({ fieldId: this.addEditFieldModel.FieldID, form: this.fieldGroup.value, options: this.getPullDownOptions(), YesNoSections: yesNoSectionsString, AllowHTML: this.addEditFieldModel.AllowHTML, PullDownSections: pullDownSectionString, FilterObjects: this.FilterObjects, Objects: this.FilterObjects ? JSON.stringify(this.filterObjects) : JSON.stringify([]), DefaultValue: defaultValue, HideSectionsIfNoValueSelected: this.HideSectionsIfNoValueSelected});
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

    options = options.substring(0, options.length - 4);

    return options;
  }

  public movePosition(pullDownOption: any, direction: DirectionEnum) {
    console.log(this.addEditFieldModel);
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
      this.addEditFieldModel.Options.forEach((o, i) => o.index = i);
    } 
  }

  public deletePullDownValue(pullDownValue) {
    this.addEditFieldModel.Options = this.addEditFieldModel.Options.filter(i => i.Option !== pullDownValue.Option);
    this.pullDown = this.pullDown.filter(i => i.value !== pullDownValue.Option);
    if (this.workflowSections.hasOwnProperty(this.parseOption(pullDownValue.Option))) {
      delete this.workflowSections[this.parseOption(pullDownValue.Option)];
    }
  }

  changeWorkflow() {
    var selectionSection = this.fieldGroup.controls['section'].value;
    if (selectionSection == "0" || selectionSection == null || selectionSection == '') {
      this.enableWorkflow = false;
      $('#enableWorkflow').prop('checked', false); 
      this.toastr.error(this.translate.instant('langPleaseSelectSection'));
      return;
    }
    if (this.fieldType.value == "bool") {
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
          hide = "0";
          disable = false;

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

  onSectionChange() {
    this.generateYesNoWorkFlow()
    this.generateWorkFlow();
   // this.generateYesNoWorkFlowOptions(true);
   // this.generateWorkFlowOptions("", true);
  }

  onFieldTypeChange(event) {
    if (event.value !== '0') {
      this.fieldTypeError = false;
    } else {
      this.fieldTypeError = true;
    }
    if (this.fieldType.value === 'bool') {
      //this.enableWorkflow = true;
      this.showEnableWorkflow = true;
      this.generateYesNoWorkFlowOptions();
    }
    else if (this.fieldType.value == "option") {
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

  checkWorkflow(section) {
    try {
      if (section.checked) {
        if (this.fieldGroup.value.section && (section.value.toString() == this.fieldGroup.value.section.toString())) {
          var self = this;
          setTimeout(function () {
            section.checked = false;
            self.cdRef.detectChanges();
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
    var viewObject = { 'ObjectCategory': data.itemType, 'ObjectID': data.id, 'ObjectName': data.name }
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

  public selectIcon(type, id, isBrand = false) {
    this.selectedIcon = this.getIcon(type, id, isBrand);
    this.fieldGroup.patchValue({
      icon: this.selectedIcon
    });
    this.searchIconList = [];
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

  IncludeTimeChecked(event) {
    this.IncludeTime = event.value;
  }


  generateYesNoWorkFlow() {
    if (this.enableWorkflow) {
      var selectionSection = this.fieldGroup.controls['section'].value;
      var index = this.yesSections.findIndex((obj) => (obj.checked == true && obj.value == selectionSection));
      if (index != -1) {
        this.yesSections[index].checked = false;
      } 
      var selectionSection = this.fieldGroup.controls['section'].value;
      var index = this.noSections.findIndex((obj) => (obj.checked == true && obj.value == selectionSection));
      if (index != -1) {
        this.noSections[index].checked = false;
      }
    }
  }

  generateWorkFlow() {
      var selectionSection = this.fieldGroup.controls['section'].value;
      if (this.enableWorkflow) {
        this.addEditFieldModel.Options.forEach(option => { 
          var index = this.workflowSections[this.parseOption(option.Option)].findIndex((obj) => (obj.checked == true && obj.value == selectionSection));
          if (index != -1) {
            this.workflowSections[this.parseOption(option.Option)][index].checked = false;
          }
        })
      }
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }


  isDefaultValueShow() {
    var selectedFieldType = this.fieldGroup.controls['fieldType'].value;
   if (selectedFieldType == 'decimal' || selectedFieldType == 'int'
      || selectedFieldType == 'hyperlink' || selectedFieldType == 'rtext'  || selectedFieldType == 'ntext')
      return true;
    else
      return false;
  }

  onmultiSelectChange(field) {
    var value = [];
    for (const x of field.value) {
      value.push(x.value);
    }
    this.defaultFieldValue = value.toString();
  }

  onTimeRangeChange(data, type) {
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

  setDefaultValueToField(response) {
    if (response && response.DefaultValue) {
      if (this.fieldType.value == 'bool')
        this.defaultFieldValue = (response.DefaultValue == '0' || response.DefaultValue == false || response.DefaultValue == 'false') ? false : true;

      else if (this.fieldType.value == 'decimal' || this.fieldType.value == 'int'
        || this.fieldType.value == 'hyperlink' || this.fieldType.value == 'rtext' || this.fieldType.value == 'ntext')
        this.defaultFieldValue = response.DefaultValue;

      else if (this.fieldType.value == 'date') {
        this.defaultFieldValue = response.DefaultValue ? new Date(response.DefaultValue) : null;
      }
      else if (this.fieldType.value == 'keyvalue') {
        this.isAddkeyValue = true;
        this.keyValueArray = response.DefaultValue ? response.DefaultValue : [];
      }
      else if (this.fieldType.value == 'weekday') {
        var MFieldValue = [];

        var selectedValues = response.DefaultValue.split(',');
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
        this.defaultFieldValue = MFieldValue;
      }
      else if (this.fieldType.value === 'option' || this.fieldType.value === 'multiSelect') {
        if (response.Options) {
          this.pullDown = [{ label: 'Select an option', value: '' }];
          response.Options.forEach((option) => {
            this.pullDown.push({
              label: option.Option,
              value: option.Option
            });
          });
        }
        if (this.fieldType.value === 'option') {
          this.defaultFieldValue = response.DefaultValue;
          if (this.addEditFieldModel?.Options?.length && response.DefaultValue) {
            this.addEditFieldModel.Options.forEach(o => o.default = o?.Option === response.DefaultValue);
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
      else if (this.fieldType.value == 'timerange') {
        var timeRange = response.DefaultValue.split('<ac>');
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
      this.cdRef.detectChanges();
    }
  }

  checkValueisBrand(inputValue) {
    var isvalueBrand = Helpers.brands.find((val) => inputValue.includes(val));
    if (isvalueBrand)
      return true;
    else
      return false;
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
