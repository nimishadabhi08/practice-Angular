import { Component, EventEmitter, OnInit, Output, Type, ViewChild } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs/operators';
import { KEYS } from '../../../../services/keys';
import { ExecutedReportService } from '../../../../services/executed-report.service';
import { DirectionEnum } from '../../../../shared/models/enums/direction.enum';
import { PrimeOption } from '../../../../shared/models/prime-option.model';
import { 
  ClassOption, 
  Country, 
  ObjectOption, 
  ReportCriteria, 
  ReportCriteriaItem, 
  TypeName 
} from '../../models/advanced-search/edit-report.model';
import { SavedReport } from '../../models/advanced-search/reports.model';
import { ReportService } from '../../services/report.service';
import { DateFormatService } from '../../../../services/date-format.service';
import { SharedService } from '../../../../shared/shared.service';
import { UserInfoStateService } from '../../../../core/servies/state/user-info-state.service';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { TranslateService } from '@ngx-translate/core';
import { MultiSelect } from 'primeng/multiselect';
import { LoaderService } from '../../../../components/loader/loader.service';
import { GlobalConstants } from '../../../../core/helpers/global-constants';

declare let jQuery: any;

@Component({
  selector: 'edit-report',
  templateUrl: './edit-report.component.html',
  styleUrls: ['./edit-report.component.scss']
})
export class EditReportComponent implements OnInit {
  private readonly _customDateIdentifier = 'c';
  private _reportId: number;
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  
  @Output() public displayInteractions: EventEmitter<any> = new EventEmitter<any>();
  @Output() public displayPW: EventEmitter<any> = new EventEmitter<any>();
  @Output() public handlePublicError: EventEmitter<any> = new EventEmitter<any>();
  public isEdit: boolean = false;
  public directionEnum = DirectionEnum;
  public loading: boolean = false;
  public reportCriteria: ReportCriteria;
  public criteriaOptions: PrimeOption[];
  public addReportGroup: UntypedFormGroup;
  public advancedGroup: UntypedFormGroup;
  public criteriaList: any[] = [];
  public categoryOptions: PrimeOption[];
  public classOptions: ClassOption[];

  public stringOperatorOptions: PrimeOption[];
  public passwordOperatorOptions: PrimeOption[];
  public numberOperatorOptions: PrimeOption[];
  public dateOperatorOptions: PrimeOption[];
  public objectOperatorOptions: PrimeOption[];
  public bitOperatorOptions: PrimeOption[];
  public dateCriteriaIsOptions: PrimeOption[];
  public dateCriteriaWasOptions: PrimeOption[];
  public dateCriteriaCustomOptions: PrimeOption[];

  public operatorOptions: any[];
  public dateFormatForNg2Datetime: string;
  public objectOptions: ObjectOption[] = [];
  
  private user: any;
  columnsOptions: ({ field: string; header: string; name: string; sort?: any; selected: boolean; langKey: string; })[];
  public selectedColumns: any[];

  get reportName(): AbstractControl { return this.addReportGroup.get('reportName'); }
  get reportDescription(): AbstractControl { return this.addReportGroup.get('reportDescription'); }
  get saveReport(): AbstractControl { return this.addReportGroup.get('saveReport'); }
  get reportSelectedColumns(): AbstractControl { return this.addReportGroup.get('reportSelectedColumns'); }
  checkOperatorValue: any;
  constructor(
    private _fb: UntypedFormBuilder,
    private _reportService: ReportService,
    private _toastr: ToastrService,
    private _executedReportService: ExecutedReportService,
    private _router: Router,
    private _dateFormatService: DateFormatService,
    private _sharedService: SharedService,
    private _userInfoStateService: UserInfoStateService,
    private _storeService: LocalStoreManager,
    private _translate: TranslateService,
    private loader: LoaderService, 
  ) {  
    this.getDateTimeFormat();

    this.addReportGroup = this._fb.group({
      reportName: ['', [Validators.required, Validators.maxLength(255)]],
      reportDescription: ['' , [Validators.maxLength(1024)]],
      reportCategory: [''],
      reportClass: [''],
      reportSelectedColumns: ['', [Validators.required]],
      saveReport: [true],
      displayOutOfService: [false],
      showInViewPoints: [false],
    });

    this.advancedGroup = this._fb.group({});
  }

  ngOnInit() {
    this.user = this._storeService.getDataObject<any>(KEYS.CURRENT_USER);
  }

  public show(addReportGroup?: UntypedFormGroup, savedReport?: SavedReport): void {
    this.reset();

    this.isEdit = savedReport ? true : false;

    if (addReportGroup) {
      this.addReportGroup.patchValue({
        reportName: addReportGroup.value.reportName,
        reportDescription: addReportGroup.value.reportDescription,
        reportCategory: addReportGroup.value.reportCategory,
        reportClass: addReportGroup.value.reportClass,
        saveReport: addReportGroup.value.saveReport,
        displayOutOfService: addReportGroup.value.displayOutOfService,
        showInViewPoints: addReportGroup.value.showInViewPoints,
      });     
    } else {
      this._reportId = savedReport.ReportID;

      this.addReportGroup.patchValue({
        reportName: savedReport.ReportName,
        reportDescription: savedReport.ReportDescription,
        reportCategory: savedReport.ReportCategory,
        reportClass: savedReport.ReportClass,
        saveReport: true,
        displayOutOfService: savedReport.DisplayOutOfService,
        showInViewPoints: savedReport.ShowInViewPoints,
      });
    }


    this.criteriaOptions.push({
      label: 'AND',
      value: 'AND'
    },
    {
      label: 'OR',
      value: 'OR'
    });

    this._reportService.getReportCriteria(
      this.addReportGroup.value.reportDescription,
      this.addReportGroup.value.reportCategory, 
      this.addReportGroup.value.reportClass, 
      this.addReportGroup.value.displayOutOfService, 
      this.addReportGroup.value.saveReport,
      savedReport ? savedReport.ReportID : null).subscribe(response => {

      if (response.Success === false) {
        this.handlePublicError.emit(response);

        // If a message exists here, show a toast error with its content
        if (response.Message) {
          this._toastr.error(response.Message, null, { enableHtml: true });
        }
      }

      this.reportCriteria = response;
      this.reportCriteria.CriteriaCategory.Options[0].RadioOptions.forEach(item => {
        this.categoryOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.reportCriteria.CriteriaClassList.forEach(item => {
        this.classOptions.push({
          label: item.Text,
          value: item.Value,
          typeName: item.TypeName,
          disabled: item.TypeName === 'unknown' ? true : false
        });
      });

      this.classOptions.shift();
      
      this.reportCriteria.Dropdowns.find(d => d.StringOperators).StringOperators.forEach(item => {
        this.stringOperatorOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.reportCriteria.Dropdowns.find(d => d.NumberOperators).NumberOperators.forEach(item => {
        this.numberOperatorOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.reportCriteria.Dropdowns.find(d => d.DateOperators).DateOperators.forEach(item => {
        this.dateOperatorOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.reportCriteria.Dropdowns.find(d => d.ObjectOperators).ObjectOperators.forEach(item => {
        this.objectOperatorOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.reportCriteria.Dropdowns.find(d => d.BitOperators).BitOperators.forEach(item => {
        this.bitOperatorOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.reportCriteria.Dropdowns.find(d => d.DateCriteriaIsValues).DateCriteriaIsValues.forEach(item => {
        this.dateCriteriaIsOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.reportCriteria.Dropdowns.find(d => d.DateCriteriaWasValues).DateCriteriaWasValues.forEach(item => {
        this.dateCriteriaWasOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.reportCriteria.Dropdowns.find(d => d.DateCriteriaCustomDurations).DateCriteriaCustomDurations.forEach(item => {
        this.dateCriteriaCustomOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.reportCriteria.Dropdowns.find(d => d.ExistOperators).ExistOperators.forEach(item => {
        this.passwordOperatorOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      if (!this.isEdit) {
        this.addCriteria();
      } else {
        this.reportCriteria.ReportCriteria.forEach(rc => {
          this.addCriteria(null, rc);
        });
      }

      // Update columns multiselect
      this.onReportClassChange({ value: this.addReportGroup.get('reportClass').value });
      if (this.reportCriteria.ReportResultColumns && this.reportCriteria.ReportResultColumns.length > 0) {
        this.selectedColumns = this._reportService.getReportSelectedColumns(
          this.addReportGroup.get('reportClass').value,
          this.reportCriteria.ReportResultColumns
        );
        this.addReportGroup.patchValue({
          reportSelectedColumns: this.selectedColumns,
        });
      }
      else {
        // If no columns are selected (or when creating a new report), select
        // the default for the given object type
        this.selectedColumns = this._reportService.getReportSelectedColumns(
          this.addReportGroup.get('reportClass').value
        );
        this.addReportGroup.patchValue({
          reportSelectedColumns: this.selectedColumns,
        });
      }

      this.modal.show();
    });

  }

  private reset(): void {
    this._reportId = 0;
    this.isEdit = false;
    this.criteriaList = [];
    this.criteriaOptions = [];
    this.categoryOptions = [];
    this.classOptions = [];
    this.stringOperatorOptions = [];
    this.numberOperatorOptions = [];
    this.dateOperatorOptions = [];
    this.objectOperatorOptions = [];
    this.bitOperatorOptions = [];
    this.dateCriteriaIsOptions = [];
    this.dateCriteriaWasOptions = [];
    this.dateCriteriaCustomOptions = [];
    this.passwordOperatorOptions = [];
    this.operatorOptions = [];
    this.advancedGroup = this._fb.group({});
  }

  public close(): void {
    this.modal.hide();
  }

  /**
   * Adds an advanced row
   */
  public addCriteria(criteriaOption?: PrimeOption, rc?: ReportCriteriaItem): void {
    if (this.advancedGroup && this.advancedGroup.value && Object.values(this.advancedGroup.value).length > 0) {
      const lastElementIndex = Object.values(this.advancedGroup.value).length - 1;
      if (lastElementIndex && !(this.advancedGroup.value[lastElementIndex].reportOperator == "isnull" || this.advancedGroup.value[lastElementIndex].reportOperator == "isnotnull") && this.advancedGroup.value[lastElementIndex].criteriaValue == "") {
        this.advancedGroup.markAllAsTouched();
        this.advancedGroup.updateValueAndValidity();
        return;
      }
    }

    else if (!(this.checkOperatorValue == "isnotnull" || this.checkOperatorValue == "isnull")) {
      if (this.advancedGroup.invalid) {
        this.advancedGroup.markAllAsTouched();
        this.advancedGroup.updateValueAndValidity();
        return;
      }
    }


    this.criteriaList.push({
      category: ''
    });
    
    this.operatorOptions.push({
      controlId: this.criteriaList.length - 1,
      options: this.getOperatorByClassType(rc ? rc.CriteriaOperatorType : this.classOptions[0].typeName)
    });

    //if (rc && rc.CriteriaOperatorType === TypeName.Object) {
    //  this.getObjectOptionsByClass(rc.CriteriaClass, this.criteriaList.length - 1, <string>rc.CriteriaValueStart);
    //}

    const group = this._fb.group({
      reportCriteriaId: rc ? rc.ReportCriteriaID : 0,
      reportCategory: [rc ? rc.CriteriaCategory : this.categoryOptions[0].value],
      reportClass: [rc ? rc.CriteriaClass : this.classOptions[0].value],
      reportClassTypeName: rc ? rc.CriteriaOperatorType : this.classOptions[0].typeName,
      reportOperator: [rc ? rc.CriteriaOperator : this.operatorOptions.find(o => o.controlId === this.criteriaList.length - 1).options[0].value],
      criteriaValue: [rc 
        ? this.getInitialCriteriaValue(rc.CriteriaValueStart, rc.CriteriaValueEnd, rc.CriteriaOperatorType, rc.CriteriaOperator.toString()) 
        : '', [Validators.required]],
      criteriaValueEnd: [rc && rc.CriteriaValueEnd ? rc.CriteriaValueEnd : ''],
      criteriaOption: [rc ? rc.CriteriaAndOr : criteriaOption ? criteriaOption.value : ''],
      customDateValue: [rc && rc.CriteriaValueEnd === 'Custom' ? (<string>rc.CriteriaValueStart).slice(0, -1) : ''],
      customDuration: [rc && rc.CriteriaValueEnd === 'Custom' ? (<string>rc.CriteriaValueStart).slice(-1) : '']
    });

    if (rc && rc.CriteriaOperatorType === TypeName.Bool) {
      group.controls['criteriaValue'].clearValidators();
      group.updateValueAndValidity();
    }

    if (rc && rc.CriteriaOperatorType === TypeName.Datetime) {
      group.patchValue({
        criteriaValueEnd: this.operatorIsDay(<string>rc.CriteriaOperator) ? '' : new Date(rc.CriteriaValueEnd)
      });
    }

    this.advancedGroup.addControl((this.criteriaList.length - 1).toString(), group);

    
    if (group.value.reportClassTypeName === TypeName.Object) {
      this.getObjectOptionsByClass(group.value.reportClass, this.criteriaList.length - 1, rc ? <string>rc.CriteriaValueStart : '');
    }
  }

  private getInitialCriteriaValue(
    criteriaValueStart: string | number | Date, 
    criteriaValueEnd: string | number | Date,
    criteriaOperatorType: string,
    criteriaOperator: string): string | Date {

    if (criteriaOperatorType === TypeName.Datetime) {
      if (criteriaValueEnd === 'Custom') {
        return 'c';
      }

      if (this.operatorIsDay(<string>criteriaOperator)) {
        return criteriaValueStart.toString();
      }

      if (criteriaValueStart)
        return new Date(criteriaValueStart);
    }

    return criteriaValueStart.toString();
  }

  private getOperatorByClassType(reportClassOptionType: string): PrimeOption[] {
    switch (reportClassOptionType) {
      case TypeName.Bool:
        return this.bitOperatorOptions;

      case TypeName.Datetime:
        return this.dateOperatorOptions;

      case TypeName.Number:
        return this.numberOperatorOptions;

      case TypeName.Object:
        return this.objectOperatorOptions;

      case TypeName.String:
        return this.stringOperatorOptions;

      case TypeName.Password:
        return this.passwordOperatorOptions;

      default:
        return this.stringOperatorOptions;
    }
  }

  public onClassChange(event, controlId: number): void {
    this.clearValues(controlId);    

    const reportClass = this.reportCriteria.CriteriaClassList.find(item => item.Value === event.value);
    this.advancedGroup.patchValue({
      [controlId]: {
        reportClassTypeName: reportClass.TypeName
      }
    });

    const options = this.getOperatorByClassType(reportClass.TypeName);
    if (reportClass.TypeName === TypeName.Object) {
      this.getObjectOptionsByClass(reportClass.Value, controlId, null);
    }

    if (reportClass.Text == "Created Date")
      this.operatorOptions.find(o => o.controlId === controlId).options = options.filter(item => item.label !== "Is in");
    else
      this.operatorOptions.find(o => o.controlId === controlId).options = options;

    this.advancedGroup.patchValue({
      [controlId]: {
        reportOperator: this.operatorOptions.find(o => o.controlId === controlId).options[0].value
      }
    });
  }

  public onOperatorChange(reportOperator: UntypedFormControl, index: number) {

    this.advancedGroup.controls[index].patchValue({
      "criteriaValue": ""
    });

    if (reportOperator.value === 'isin') {
      this.clearValues(index);
      this.advancedGroup.controls[index].patchValue({
        criteriaValue: this.dateCriteriaIsOptions[0].value,
      }); 
    }

    if (reportOperator.value === 'was') {
      this.clearValues(index);
      this.advancedGroup.controls[index].patchValue({
        criteriaValue: this.dateCriteriaWasOptions[0].value,
      }); 
    }

    let optionsData = [];

    if (this.objectOptions.length > 0 && this.objectOptions.find(o => o.controlId === index)) {
      this.objectOptions.find(o => o.controlId === index).options =
        this.objectOptions.find(o => o.controlId === index).options.filter(data => data.value != "0");

      if (reportOperator.value == "isnotnull" || reportOperator.value == "isnull") {
        if (reportOperator.value == "isnotnull")
          optionsData.push({ label: this._translate.instant('langSelectCriteriaValue'), value: "0" });
        else
          optionsData.push({ label: '', value: "0" });
        optionsData = [...optionsData, ...this.objectOptions.find(o => o.controlId === index).options];

        this.advancedGroup.controls[index].patchValue({
          "criteriaValue": "0"
        });

      } else {
        optionsData = this.objectOptions.find(o => o.controlId === index).options;
        if (optionsData.length > 0) {
          this.advancedGroup.controls[index].patchValue({
            "criteriaValue": optionsData[0].value
          });
        }

      }

      this.objectOptions.find(o => o.controlId === index).options = optionsData;
    }
  }

  public onDayCriteriaChange(criteriaValue: UntypedFormControl, index: number) {
    if (criteriaValue.value === this._customDateIdentifier) {
      this.advancedGroup.controls[index].patchValue({
        customDateValue: '1',
        customDuration: this.dateCriteriaCustomOptions[0].value
      });
    }
  }

  private getObjectOptionsByClass(reportClassValue: string, controlId: number, criteriaValue: string) {
    if (this.objectOptions.find(o => o.controlId === controlId)) {
      this.objectOptions = this.objectOptions.filter(o => o.controlId !== controlId);
    }

    this.objectOptions.push({
      controlId: controlId,
      options: []
    });


    let type = "";

    if (reportClassValue.indexOf("cctp.") >= 0) {
      type = reportClassValue.substring(reportClassValue.indexOf('-') + 1);
    }
    else
      type = reportClassValue.substring(reportClassValue.indexOf('.') + 1); // remove everything behind the .


    if (type.substr(type.length - 2).toLowerCase() === 'id') { // if the string's last part === id, then remove it
      type = type.substring(0, type.length - 2);
    }

    // Agreement vendor
    if (this.addReportGroup.value.reportClass === 'Agreement' && type === 'Vendor') {
      type = 'AgreementVendor';
    }
    else if (this.addReportGroup.value.reportClass === 'Device' && type === 'IP') {
      type = 'DeviceIP';
    }
    else if (type === 'DHCPServer' || type === 'DNSServer1' || type === 'DNSServer2' || type === 'DefaultGW') {
      type = 'DeviceServerIP';
    }
    else if (type === 'FollowUpBy' || type === 'SubmitBy') {
      type = 'User';
    }
    else if (type === 'ClientType') {
      type = 'CompanyType';
    }
    else if (type == "AccountManager") {
      type = 'User';
    }

    this._reportService.getObjectOptions(type).subscribe(response => {

      if (type.toLowerCase() === 'country') {
        response.forEach((c: Country) => {
          this.objectOptions.find(o => o.controlId === controlId).options.push({
            label: c.CountryName,
            value: c.CountryID
          });
        });
      } else {
        const keys = Object.keys(response);
  
        response[keys[0]].forEach((item: any) => {
          const values: any = Object.values(item);
  
          this.objectOptions.find(o => o.controlId === controlId).options.push({
            label: values[1],
            value: values[0]
          });
        });    
      }

      this.advancedGroup.patchValue({
        [controlId]: {
          criteriaValue: criteriaValue ? criteriaValue : this.objectOptions.find(o => o.controlId === controlId).options[0].value
        }
      });

    }, error => {
      this._toastr.error('Error while getting Object options');
      throw error;
    });
  }

  public getOperatorOptionsByControlId(controlId: number): PrimeOption[] {
    return this.operatorOptions.find(o => o.controlId === controlId).options;
  }

  public search(): void {
    if (this.advancedGroup.invalid && this.addReportGroup.invalid) {
      this.advancedGroup.markAllAsTouched();
      this.advancedGroup.updateValueAndValidity();
      this.addReportGroup.markAllAsTouched();
      this.addReportGroup.updateValueAndValidity();
      return;
    }

    this.selectedColumns = [];
    this.reportSelectedColumns.value.forEach(item => {
      item.selected = true;
      this.selectedColumns.push(item);
    });

    var ReportCriteria = this.getReportCriteriaData()
    if (!ReportCriteria) 
      return;

    const data = {
      Data: {
        ReportID: this._reportId,
        ReportName: this.addReportGroup.value.reportName,
        ReportDescription: this.addReportGroup.value.reportDescription,
        ReportCategory: this.addReportGroup.value.reportCategory,
        ReportClass: this.addReportGroup.value.reportClass,
        DisplayOutOfService: this.addReportGroup.value.displayOutOfService,
        ShowInViewPoints: this.addReportGroup.value.showInViewPoints,
        ReportCiteriaFormula: '',
        SaveReport: this.addReportGroup.value.saveReport,
        ReportCriteria: ReportCriteria,
        ReportResultColumns: JSON.stringify(this.selectedColumns),
      }
    };

    // ReportCiteriaFormula: We are not going to implement this now. The field is there for future functionality

    this.loader.show();
    this._reportService.generateReport(data, GlobalConstants.clientId).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.Success === false) {
        this._toastr.error(response.Message);
      } else if (response.Success === true) {
        const result = JSON.parse(response.Result);        
        if (this.addReportGroup.value.reportClass === 'WorkHistory') { 
          result.name = 'Interactions';
          this.close();
          setTimeout(() => {
            this.displayInteractions.emit(result);
            //this._router.navigate([KEYS.REPORTS_URL]);            
          }, 1000);
        }
        else if (this.addReportGroup.value.reportCategory == "PW") {
          result.name = 'PW';
          this.close();
          setTimeout(() => {
          this.displayPW.emit(result);
          //  this._router.navigate([KEYS.REPORTS_URL]);
          }, 1000);
        }else {
          this._executedReportService.setReport({ result, response });  
          this._reportService.navigateByObjectName(result, response.Title);
        }
      }
    }, error => {
      this._toastr.error('Error while generating Report');
      this.close();
      this._router.navigate([KEYS.REPORTS_URL]);  
      throw error;
    });

  }

  private getReportCriteriaData(): any[] {
    const result = [];
    
    for (const field in this.advancedGroup.controls) {
      const control = this.advancedGroup.get(field);
      if (control.value.reportClassTypeName == "number" && (control.value.reportOperator != "isnotnull" && control.value.reportOperator != "isnull")) {
        var isNumber = /^\d+$/.test(control.value.criteriaValue);
        if ((control.value.criteriaValue == null || control.value.criteriaValue == '') && !(isNumber))
        {
          this._toastr.error('Criteria Value is required');
          return;
        }
      }
      result.push({
        ReportCriteriaID: control.value.reportCriteriaId,
        CriteriaOrder: (Number(field) + 1).toString(),
        CriteriaAndOr: Number(field) === 0 ? 'AND' : control.value.criteriaOption,
        CriteriaCategory: control.value.reportCategory,
        CriteriaClass: control.value.reportClass,
        CriteriaOperatorType: control.value.reportClassTypeName,
        CriteriaOperator: control.value.reportOperator,
        CriteriaValueStart: this.getCriteriaValueStart(control),
        CriteriaValueEnd: this.getCriteriaValueEnd(
          control.value.criteriaValue, 
          control.value.criteriaValueEnd, 
          control.get('reportClassTypeName') as UntypedFormControl, 
          control.get('reportOperator') as UntypedFormControl)
      });
    }

    return result;
  }

  private getCriteriaValueStart(control: AbstractControl) {
    if (control.value.reportClassTypeName === TypeName.Datetime && this.criteriaValueIsCustom(control.value.criteriaValue)) {
      return `${control.value.customDateValue}${control.value.customDuration}`;
    }

    if (control.value.reportClassTypeName === TypeName.Datetime && !this.operatorIsDay(control.value.reportOperator)) {
      if (control.value.criteriaValue)
        return this._sharedService.convertDate(control.value.criteriaValue);
    }

    return control.value.criteriaValue;
  }

  private getCriteriaValueEnd(
      criteriaValueStart: string, 
      criteriaValueEnd: string, 
      reportClassTypeName: UntypedFormControl, 
      reportOperator: UntypedFormControl): string | Date {

    if (reportClassTypeName.value === TypeName.Datetime && this.criteriaValueIsCustom(criteriaValueStart)) {
      return 'Custom';
    }

    if (!this.operatorIsRange(reportOperator)) {
      return '';
    }

    if (reportClassTypeName.value === TypeName.Datetime && !this.operatorIsDay(reportOperator.value)) {
      if (this.operatorIsRange(reportOperator) && criteriaValueEnd) {
        return this._sharedService.convertDate(criteriaValueEnd); 
      } else if (this.operatorIsRange(reportOperator) && !criteriaValueEnd) {
        return this._sharedService.convertDate(new Date());
      }      
    } 

    if (reportClassTypeName.value === TypeName.Number) {
      return criteriaValueEnd;
    }
  }

  public deleteCriteria(i: number) {
    if (i === 0) {
      return;
    }

    this.criteriaList.splice(i, 1);
    this.advancedGroup.removeControl(i.toString());
    this.advancedGroup.updateValueAndValidity();
  }

  public movePosition(i: number, direction: DirectionEnum) {
    const keys = Object.keys(this.advancedGroup.controls);

    if (direction === DirectionEnum.Previous && i === 0
      || (direction === DirectionEnum.Next && i === Number(keys[keys.length - 1]))) {
      return;
    } 

    const desiredPosition: number = direction === DirectionEnum.Previous ? i - 1 : i + 1;

    const desiredGroupCopy = {
      reportCategory: this.advancedGroup.controls[desiredPosition].value.reportCategory,
      reportClass: this.advancedGroup.controls[desiredPosition].value.reportClass,
      reportClassTypeName: this.advancedGroup.controls[desiredPosition].value.reportClassTypeName,
      reportOperator: this.advancedGroup.controls[desiredPosition].value.reportOperator,
      criteriaValue: this.advancedGroup.controls[desiredPosition].value.criteriaValue,
      criteriaValueEnd: this.advancedGroup.controls[desiredPosition].value.criteriaValueEnd,
      criteriaOption: this.advancedGroup.controls[desiredPosition].value.criteriaOption,
      customDateValue: this.advancedGroup.controls[desiredPosition].value.customDateValue,
      customDuration: this.advancedGroup.controls[desiredPosition].value.customDuration
    };

    const desiredGroup = this.advancedGroup.controls[desiredPosition] as UntypedFormGroup;
    desiredGroup.setControl('criteriaValue', this._fb.control('', [Validators.required]));
    desiredGroup.setControl('criteriaValueEnd', this._fb.control(''));

    if (this.advancedGroup.controls[desiredPosition].value.CriteriaOperatorType === TypeName.Bool) {
      desiredGroup.get('criteriaValue').clearValidators();
      desiredGroup.updateValueAndValidity();
    }

    this.advancedGroup.controls[desiredPosition].patchValue({
      reportCategory: this.advancedGroup.controls[i].value.reportCategory,
      reportClass: this.advancedGroup.controls[i].value.reportClass,
      reportClassTypeName: this.advancedGroup.controls[i].value.reportClassTypeName,
      reportOperator: this.advancedGroup.controls[i].value.reportOperator,
      criteriaValue: this.advancedGroup.controls[i].value.criteriaValue,
      criteriaValueEnd: this.advancedGroup.controls[i].value.criteriaValueEnd,
      customDateValue: this.advancedGroup.controls[i].value.customDateValue,
      customDuration: this.advancedGroup.controls[i].value.customDuration
    });

    const originalGroup = this.advancedGroup.controls[i] as UntypedFormGroup;
    originalGroup.setControl('criteriaValue', this._fb.control('', [Validators.required]));
    originalGroup.setControl('criteriaValueEnd', this._fb.control(''));

    if (this.advancedGroup.controls[i].value.CriteriaOperatorType === TypeName.Bool) {
      originalGroup.get('criteriaValue').clearValidators();
      originalGroup.updateValueAndValidity();
    }

    const originalObjectOptionsCopy = this.objectOptions.find(o => o.controlId === i);
    const desiredObjectOptionsCopy = this.objectOptions.find(o => o.controlId === desiredPosition);

    if (originalObjectOptionsCopy && desiredObjectOptionsCopy) {
      this.objectOptions.find(o => o.controlId === desiredPosition).controlId = originalObjectOptionsCopy.controlId;
      this.objectOptions.find(o => o.controlId === i).controlId = desiredPosition;
    }

    if (originalObjectOptionsCopy && !desiredObjectOptionsCopy) {
      this.objectOptions.push({
        controlId: desiredPosition,
        options: originalObjectOptionsCopy.options
      });
      this.objectOptions = this.objectOptions.filter(o => o.controlId !== i);
    }

    if (!originalObjectOptionsCopy && desiredObjectOptionsCopy) {
      this.objectOptions.push({
        controlId: i,
        options: desiredObjectOptionsCopy.options
      });
      this.objectOptions = this.objectOptions.filter(o => o.controlId !== desiredPosition);
    }

    this.advancedGroup.controls[i].patchValue({
      reportCategory: desiredGroupCopy.reportCategory,      
      reportClass: desiredGroupCopy.reportClass,
      reportClassTypeName: desiredGroupCopy.reportClassTypeName,
      reportOperator: desiredGroupCopy.reportOperator,
      criteriaValue: desiredGroupCopy.criteriaValue,
      criteriaValueEnd: desiredGroupCopy.criteriaValueEnd,
      customDateValue: desiredGroupCopy.customDateValue,
      customDuration: desiredGroupCopy.customDuration
    });    

  }

  public onSaveReportChange(): void {
    if (!this.saveReport.value) {
      this.reportName.clearValidators();
      this.reportDescription.clearValidators();
      this.reportName.updateValueAndValidity();
    } else {
      this.reportName.setValidators([Validators.required, Validators.maxLength(255)]);
      this.reportDescription.setValidators([Validators.maxLength(1024)]);
      this.reportName.updateValueAndValidity();
    }
  } 

  public classIsBool(reportClassType: UntypedFormControl, criteriaValueControl: UntypedFormControl, reportOperator: UntypedFormControl, index: number): boolean {
    if (reportClassType.value === TypeName.Bool) {
      criteriaValueControl.patchValue('');
      criteriaValueControl.clearValidators();
      criteriaValueControl.updateValueAndValidity();
      return true;
    }

    criteriaValueControl.setValidators([Validators.required]);
    criteriaValueControl.updateValueAndValidity();
    return false;
  }

  public classIsDateTime(reportClassType: UntypedFormControl): boolean {
    if (reportClassType.value === TypeName.Datetime) {
      return true;
    }

    return false;
  }

  public classIsPassword(reportClassType: UntypedFormControl, criteriaValueControl: UntypedFormControl): boolean {
    if (reportClassType.value === TypeName.Password) {
      criteriaValueControl.patchValue('');
      criteriaValueControl.clearValidators();
      criteriaValueControl.updateValueAndValidity();
      return true;
    }

    criteriaValueControl.updateValueAndValidity();
    return false;
  }

  public classIsNumber(reportClassType: UntypedFormControl): boolean {
    if (reportClassType.value === TypeName.Number) {
      return true;
    }

    return false;
  }

  public classIsObject(reportClassType: UntypedFormControl): boolean {
    if (reportClassType.value === TypeName.Object) {
      return true;
    }

    return false;
  }

  public operatorIsRange(reportOperator: UntypedFormControl): boolean {
    if (reportOperator.value === 'between' || reportOperator.value === 'notbetween') {
      return true;
    }

    return false;
  }

  public operatorIsDay(reportOperator: string): boolean {
    if (reportOperator === 'isin' || reportOperator === 'was') {
      return true;
    }

    return false;
  }

  public getDayOptionsByOperatorType(reportOperator: UntypedFormControl, index: number): PrimeOption[] {
    if (reportOperator.value === 'isin') {      
      return this.dateCriteriaIsOptions;
    }

    if (reportOperator.value === 'was') {
      return this.dateCriteriaWasOptions;
    }

    return [];
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }  

  public getObjectOptionsByControlId(controlId: number): PrimeOption[] {
    if (this.advancedGroup.controls[controlId].value.reportOperator == "isnotnull" ||
      this.advancedGroup.controls[controlId].value.reportOperator == "isnull") {
      return [];
    }
    else {
      return this.objectOptions.find(o => o.controlId === controlId).options;
    }
  }

  private clearValues(controlId: number): void {
    (this.advancedGroup.get(controlId.toString()) as UntypedFormGroup).setControl('criteriaValue', this._fb.control('', [Validators.required]));
    (this.advancedGroup.get(controlId.toString()) as UntypedFormGroup).setControl('criteriaValueEnd', this._fb.control(''));
  }

  public getReportCategory(reportCategory: string): string {
    switch (reportCategory) {
      case 'PO':
        return 'Portal Object';
      
      case 'PA':
        return 'Portal Activity';
    
      case 'PE':
        return 'Portal Entity';

      default:
        return '';
    }
  }

  public changeCondition(option: PrimeOption, index: number) {
    this.advancedGroup.controls[index].patchValue({
      criteriaOption: option.value
    });
  }

  public criteriaValueIsCustom(criteriaValue: string): boolean {
    return criteriaValue === this._customDateIdentifier ? true : false;
  }

  /**
   * Callback for multiselect change event.
   * 
   * @param event is the event associated with the multiselect change
   */
  onReportClassChange(event: any) {
    // Obtain the default options for the given object
    this.columnsOptions = this._reportService.getColumnsByType(event.value);
    // Get the selected columns from the user
    this.selectedColumns = this._reportService.getReportSelectedColumns(event.value);
  }

  checkRequiredBaseOnOperator(criteriaValueControl: UntypedFormControl, reportOperator: UntypedFormControl, index) {
    this.checkOperatorValue = reportOperator.value;
    if (reportOperator.value == "isnotnull" || reportOperator.value == "isnull") {
      criteriaValueControl.clearValidators();
      criteriaValueControl.updateValueAndValidity();
      jQuery(".critiralvalue_" + index).removeClass("ng-invalid")
      return false;
    }

    criteriaValueControl.setValidators([Validators.required]);
    criteriaValueControl.updateValueAndValidity();
    return true;
  }


  checkReportOperator(reportOperator: UntypedFormControl) {
    if (reportOperator.value == "isnotnull" || reportOperator.value == "isnull") {
      return true;
    }
    else
      return false;
  }
}
