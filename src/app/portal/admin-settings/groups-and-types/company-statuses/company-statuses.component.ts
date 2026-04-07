import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { IconList } from '../account-types/models/icon-list';
import { TypeService } from '../type.service';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { EditStatusComponent } from './edit-status/edit-status.component';
import { LoaderService } from '../../../../components/loader/loader.service';
import { SharedService } from '../../../../shared/shared.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-company-statuses',
  templateUrl: './company-statuses.component.html',
  styleUrls: ['./company-statuses.component.scss']
})
export class CompanyStatusesComponent implements OnInit, OnDestroy {
  @ViewChild('editStatusComponent', { static: true }) public editStatusComponent: EditStatusComponent;
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  private readonly ADD_COMPANY_STATUS_TEXT: string = 'Add Company Status';
  private readonly ADD_COMPANY_ERROR_TEXT: string = 'Unfortunately, the only way to add a status is to edit an existing company';
  public typeHeaders: string[];
  public loading: boolean = false;
  public icon: string = IconList.COMPANY;
  public options: Object[] = [];
  public statuses: any[] = [];

  constructor(
    private _service: TypeService,
    private _toastr: ToastrService,
    private loader: LoaderService,
    private sharedService: SharedService,
    private translate : TranslateService
  ) { 
    this.getOptions();
    this.getTypeHeaders();
    this.getStatuses();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private getOptions(): void {
    this.options.push({
      option: this.ADD_COMPANY_STATUS_TEXT,
      icon: 'fa fa-edit',
      value: 'true'
    });
  }

  private getTypeHeaders() {
    this.typeHeaders = [
      'Company Statuses',
      'Options'
    ];
  }

  private getStatuses() {
    this.loader.show();
    this._service.getStatuses().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.sharedService.setAdminSettingsTitle(response, this.translate.instant('langCompany') + " " + this.translate.instant('langStatuses'));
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

  public onOptionClick(option) {
    switch (option.option) {
      case this.ADD_COMPANY_STATUS_TEXT:
        this._toastr.warning(this.ADD_COMPANY_ERROR_TEXT);
        break;
    }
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

}
