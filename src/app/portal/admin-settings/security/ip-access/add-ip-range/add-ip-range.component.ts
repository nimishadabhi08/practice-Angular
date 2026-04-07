import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Dropdown, DropdownItem } from '../models/response/ip-access.model';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { IpAccessService } from '../service/ip-access-service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-ip-range',
  templateUrl: './add-ip-range.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddIpRangeComponent implements OnInit {
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
    startingIpErrorAfterSubmit: boolean;
  endingIpErrorAfterSubmit: boolean;
  dropdowns: Dropdown[];

  addIpRangeForm: UntypedFormGroup;
  approvalOptions: any[] = [];
  durationOptions: any[] = [];

  get startingIp(): AbstractControl  { return this.addIpRangeForm.get('startingIp'); }
  get endingIp(): AbstractControl  { return this.addIpRangeForm.get('endingIp'); }
  get selectedDuration(): AbstractControl  { return this.addIpRangeForm.get('selectedDuration'); }
  get notes(): AbstractControl  { return this.addIpRangeForm.get('notes'); }

  constructor(
    private fb: UntypedFormBuilder,
    private toastr: ToastrService,
    private router: Router,
    private service: IpAccessService,
    private translate: TranslateService
  ) { }

  ngOnInit() {
    this.addIpRangeForm = this.fb.group({
      startingIp: ['', [Validators.required, Validators.maxLength(256)]],
      endingIp: ['', [Validators.required, Validators.maxLength(256)]],
      selectedApproval: ['', [Validators.required]],
      selectedDuration: ['', [Validators.required]],
      notes: ['', [Validators.maxLength(500)]]
    });

    this.startingIp.valueChanges.subscribe(startingIp => {
      if (this.startingIpErrorAfterSubmit && this.startingIp.invalid) {
        this.startingIpErrorAfterSubmit = true;
      } else {
        this.startingIpErrorAfterSubmit = false;
      }
    });

    this.endingIp.valueChanges.subscribe(endingIp => {
      if (this.endingIpErrorAfterSubmit && this.endingIp.invalid) {
        this.endingIpErrorAfterSubmit = true;
      } else {
        this.endingIpErrorAfterSubmit = false;
      }
    });
  }

  public show(dropdowns: Dropdown[]) {
    this.durationOptions = [];
    this.approvalOptions = [];
    this.dropdowns = dropdowns;
    this.startingIpErrorAfterSubmit = false;
    this.endingIpErrorAfterSubmit = false;
    this.addIpRangeForm.reset();

    this.dropdowns[0].ApprovedDenied.forEach((item: DropdownItem) => {
      this.approvalOptions.push({
        label: item.Text,
        value: item.Value
      });

      if (item.Selected) {
        this.addIpRangeForm.patchValue({
          selectedApproval: item.Value
        });
      }
    });

    if (!this.addIpRangeForm.value.selectedApproval) {
      this.addIpRangeForm.patchValue({
        selectedApproval: this.approvalOptions[0].value
      });
    }

    this.dropdowns[1].AccessDurations.forEach((item: DropdownItem) => {
      this.durationOptions.push({
        label: item.Text,
        value: item.Value
      });

      if (item.Selected) {
        this.addIpRangeForm.patchValue({
          selectedDuration: item.Value
        });
      }
    });

    if (!this.addIpRangeForm.value.selectedDuration) {
      this.addIpRangeForm.patchValue({
        selectedDuration: this.durationOptions[0].value
      });
    }

    this.modal.show();
  }

  close() {
    this.modal.hide();
  }

  public async onSubmit() {
    try {
      if (this.startingIp.invalid) {
        this.startingIpErrorAfterSubmit = true;
      }

      if (this.endingIp.invalid) {
        this.endingIpErrorAfterSubmit = true;
      }

      if (this.startingIp.invalid || this.endingIp.invalid) {
        return;
      }

      const data = {
        Data: {
          MinIP: this.addIpRangeForm.value.startingIp,
          MaxIP: this.addIpRangeForm.value.endingIp,
          Approval: this.addIpRangeForm.value.selectedApproval,
          Duration: this.addIpRangeForm.value.selectedDuration,
          RequestingNotes: this.addIpRangeForm.value.notes
        }
      };

      const response = await this.service.addIpRange(data).toPromise();

      if (response.Success === false) {
        this.toastr.error(response.Message);
      } else if (response.Success === true) {
        this._emitter.emit();
        this.toastr.success(response.Message);
        this.modal.hide();        
      } else {
        this.toastr.error(this.translate.instant('langIPRangAddingError'));
        console.log('response: ', response);
      } 

    } catch (error) {      
      this.toastr.error(this.translate.instant('langIPRangAddingError'));
      throw error;
    }
  }

}
