import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Validators } from '@angular/forms';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { KEYS } from '../../../../services/keys';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import {
  accountsColumns,
  agreementsColumns,
  cabinetsColumns,
  companiesColumns,
  configsColumns,
  contactsColumns,
  devicesColumns,
  documentsColumns,
  facilitiesColumns,
  formInstancesColumns,
  ipNetworksColumns,
  kbsColumns,
  passwordsColumns,
  sitesColumns
} from '../../../../portal/utils/datagrid-columns';
import { LoaderService } from '../../../../components/loader/loader.service';
import { PrimeOption } from '../../../../shared/models/prime-option.model';
import { SharedService } from '../../../../shared/shared.service';
import { PortalEntity, ReportInfo } from '../../models/advanced-search/reports.model';
import { ReportService } from '../../services/report.service';
import { EditReportComponent } from '../edit-report/edit-report.component';
import { TranslateService } from '@ngx-translate/core';
import { InteractionsComponent } from '../../components/interactions/interactions.component';
import { PwComponent } from '../../components/pw/pw.component';

@Component({
  selector: 'app-add-report',
  templateUrl: './add-report.component.html',
  styleUrls: ['./add-report.component.scss']
})
export class AddReportComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild(EditReportComponent) editReportModal: EditReportComponent;
  @ViewChild('PWModal', { static: true }) PwComponent: PwComponent;
  @ViewChild('interactionsModal', { static: true }) interactionsComponent: PwComponent;
  public reportInfo: ReportInfo;
  public loading: boolean = false;
  public hideDescription: boolean = false;
  public addReportGroup: UntypedFormGroup;
  public reportCategoryOptions: PrimeOption[];
  public reportClassOptions: PrimeOption[];
  public columnsOptions: any[];
  public selectedColumns: any[];

  private user: any;

  get reportName(): AbstractControl { return this.addReportGroup.get('reportName'); }
  get reportDescription(): AbstractControl { return this.addReportGroup.get('reportDescription'); }
  get saveReport(): AbstractControl { return this.addReportGroup.get('saveReport'); }

  constructor(
    private _reportService: ReportService,
    private _sharedService: SharedService,
    private _toastr: ToastrService,
    private _fb: UntypedFormBuilder,
    private _storeService: LocalStoreManager,
    private _translate: TranslateService,
    private loader: LoaderService,
  ) { 
    this.addReportGroup = this._fb.group({
      reportName: ['', [Validators.required, Validators.maxLength(255)]],
      reportDescription: ['' , [Validators.maxLength(1024)]],
      reportCategory: [''],
      reportClass: [''],
      saveReport: [true],
      displayOutOfService: [false],
      showInViewPoints: [false],
    });

    // this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this.hideDescription = true;
    this.getReports();
  }

  ngOnInit() {
    this.user = this._storeService.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private getReports() {
    this.loader.show();
    this._reportService.getReports().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.reportInfo = response;

      this.reportCategoryOptions = [];
      this.reportInfo.ReportCategory.Options[0].RadioOptions.forEach(item => {
        this.reportCategoryOptions.push({
          label: item.Text,
          value: item.Value
        });

        if (item.Selected) {
          this.addReportGroup.patchValue({
            reportCategory: item.Value
          });
        }
      });

      this.getReportClassOptions(this.addReportGroup.value.reportCategory);
    }, error => {
      this._toastr.error('Error while getting Reports');
      throw error;
    });
  }

  public getReportClassOptions(reportCategoryValue: string) {
   
    this.reportClassOptions = [];
    let optionSource: PortalEntity[];

    if (reportCategoryValue === 'PO') {
      optionSource = this.reportInfo.Dropdowns[0].PortalObjects;
    }

    if (reportCategoryValue === 'PA') {
      optionSource = this.reportInfo.Dropdowns[2].PortalActivities;
    }

    if (reportCategoryValue === 'PE') {
      optionSource = this.reportInfo.Dropdowns[1].PortalEntities;
    }

    if (reportCategoryValue === 'PW') {
      optionSource = this.reportInfo.Dropdowns[3].PortalWMI;
    }

    optionSource.forEach(item => {
      this.reportClassOptions.push({
        label: item.Text,
        value: item.Value
      });
    });

    this.addReportGroup.patchValue({
      reportClass: this.reportClassOptions[0].value
    });
  }

  public onSubmit() {
    if (!this.addReportGroup.valid) {
      this.addReportGroup.markAllAsTouched();
      this.addReportGroup.updateValueAndValidity();
      return;
    }

    this.editReportModal.show(this.addReportGroup);      
  }

  public hideHelp() {
    this._sharedService.hideHelp().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.HideHelp) {
        this.hideDescription = true;
        localStorage.setItem('hideHelp', 'true');
        this._toastr.clear();
        this._toastr.success('To enable the help click your name on the top right corner and select "Unhide Help"', '', {
          positionClass: 'toast-top-left',
          timeOut: 5000
        });
      } else {
        this.hideDescription = false;
        localStorage.removeItem('hideHelp');
      }
    }, error => {
      this._toastr.error('Error while getting Help');
      throw error;
    });
  }

  public onSaveReportChange() {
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

public onDisplayInteractions(event) {
    this.interactionsComponent.show(event);
  }

  public onDisplayPW(event) {
    this.PwComponent.show(event);
  }

}
