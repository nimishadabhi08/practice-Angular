import { Component, OnInit, OnDestroy } from '@angular/core';
import { UntypedFormGroup, AbstractControl, UntypedFormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { VmwareService } from './service/vmware.service';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { VmwareModel } from './models/vmware.model';
import { AccessError, Site } from './models/site.model';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { DownloadAgentPostDataStruct } from './models/download-agent.model';
import { Utilities } from '../../../../../services/utilities';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-vmware',
  templateUrl: './vmware.component.html',
  styleUrls: ['./vmware.component.scss']
})
export class VmwareComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public vmwareModel: VmwareModel;
  public loading: boolean = false;
  public vmwareGroup: UntypedFormGroup;
  public siteOptions: PrimeOption[] = [];
  selectedCompany: string;

  get hostname(): AbstractControl { return this.vmwareGroup.get('hostname'); }
  get company(): AbstractControl { return this.vmwareGroup.get('company'); }

  constructor(
    private _toastr: ToastrService,
    private _fb: UntypedFormBuilder,
    private _vmwareService: VmwareService,
    private _utilities: Utilities,
    private loader: LoaderService,
    private _sharedService: SharedService,
  ) { 
    this.vmwareGroup = this._fb.group({
      hostname: ['', [Validators.required]],
      company: ['', [Validators.required]],
      site: ['', [Validators.required]]
    });

    this.getSettings();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private getSettings() {
    this.loader.show();
    this._vmwareService.getSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(async response => {
      this.vmwareModel = response;
      this._sharedService.setAdminSettingsTitle(response, "");
      if (this.vmwareModel.VMClientID.Value) {
        const company = await this._sharedService.getCompany(this.vmwareModel.VMClientID.Value, 'View').toPromise();
        this.selectedCompany = company.clientname;
      }
    }, error => {
      this._toastr.error('Error while getting VMware Settings');
      throw error;
    });
  }

  public downloadAgentTXT() {
    if (!this.vmwareGroup.valid) {
      this.vmwareGroup.markAllAsTouched();
      this.vmwareGroup.updateValueAndValidity();
      return;
    }

    const data = this.getDownloadAgentData(true);

    this._vmwareService.downloadAgent(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => { 
      if (response) {
        const blob = new Blob([response], {type: 'text/plain'});
        const url = window.URL.createObjectURL(blob);
        this._utilities.downloadFile(url, `${this.vmwareGroup.value.hostname}.ps1.txt`);
      }
    }, error => {
      this._toastr.error('Error while downloading Agent');
      throw error;
    });
  }

  public downloadAgent() {
    if (!this.vmwareGroup.valid) {
      this.vmwareGroup.markAllAsTouched();
      this.vmwareGroup.updateValueAndValidity();
      return;
    }

    const data = this.getDownloadAgentData();

    this._vmwareService.downloadAgent(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => { 
      if (response) {
        const blob = new Blob([response], {type: 'text/plain'});
        const url = window.URL.createObjectURL(blob);
        this._utilities.downloadFile(url, `${this.vmwareGroup.value.hostname}.ps1`);
      }
    }, error => {
      this._toastr.error('Error while downloading Agent');
      throw error;
    });
  }

  private getDownloadAgentData(isTxt?: boolean): DownloadAgentPostDataStruct {
    return {
      Data: {
        AgentName: this.vmwareGroup.value.hostname,
        ClientID: this.vmwareGroup.value.company,
        SiteID: this.vmwareGroup.value.site,
        DownloadTXT: isTxt ? true : false
      }
    };
  }

  public onCompanyChange(event) {
    this.vmwareGroup.patchValue({
      company: event.clientId.toString(),
    });
    
    if (event.clientId.toString() !== '0') {
      this.getSites(event.clientId.toString());
    }
  }

  private getSites(clientId: string) {
    this._vmwareService.getSites(clientId).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {        
      if ((response as AccessError).AccessError) {
        this._toastr.error((response as AccessError).AccessError);
      } else {
        this.siteOptions = [];
        (response as Site[]).forEach(item => {
          this.siteOptions.push({
            label: item.Name,
            value: item.SiteID.toString()
          });
        });
  
        this.vmwareGroup.patchValue({
          site: this.siteOptions[0].value
        });
      }

    }, error => {
      this._toastr.error('Error while getting Sites');
      throw error;
    });
  }

}
