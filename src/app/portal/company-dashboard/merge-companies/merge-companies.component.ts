import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { PrimeOption } from '../../../shared/models/prime-option.model';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { LoaderService } from '../../../components/loader/loader.service';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'merge-companies',
  templateUrl: './merge-companies.component.html',
  styleUrls: ['./merge-companies.component.scss']
})
export class MergeCompaniesComponent implements OnInit {
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  @Output() public onMerged: EventEmitter<any> = new EventEmitter<any>();
  public companies: PrimeOption[] = [];
  public mergeCompaniesGroup: UntypedFormGroup;

  get mergeFrom() { return this.mergeCompaniesGroup.get('mergeFrom'); }
  get mergeTo() { return this.mergeCompaniesGroup.get('mergeTo'); }

  constructor(
    private _fb: UntypedFormBuilder,
    private loader: LoaderService,
    private sharedService: SharedService,
    private toastr: ToastrService,
    private translate: TranslateService,
  ) { 
    this.mergeCompaniesGroup = this._fb.group({
      mergeFrom: [''],
      mergeTo: ['']
    });
  }

  ngOnInit() {
  }

  public show(data: any[]): void {
    this.companies = [];
    
    data.forEach((c) => {
      this.companies.push({
        label: c.clientname,
        value: c.clientid.toString()
      });
    });

    this.mergeCompaniesGroup.patchValue({
      mergeFrom: this.companies[0].value,
      mergeTo: this.companies[1].value
    });

    this.modal.show();
  }

  public close(): void {
    this.modal.hide();
  }

  public tryMerge(ConfirmSync?): void {
    if (this.mergeFrom.value === this.mergeTo.value) {
      this.toastr.error(this.translate.instant('langCompaniesCantBeTheSame'));
      return;
    }

    this.loader.show();
      this.sharedService.deleteItem('Company', this.mergeFrom.value, this.mergeTo.value, ConfirmSync)
      .pipe(
        catchError(err => {
          this.toastr.error(this.translate.instant('langErrorWhileMergingCompanies'));
          return throwError(err);
        })
      )
      .subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langMergingCompaniesSuccess'));
          }
          else if (response.Status == 'false' || response.Status == false) {
            Swal.fire({
              icon: 'info',
              html: response.Message,
              confirmButtonText: 'OK',
              showCancelButton: true,
            }).then((result) => {
              if (result.isConfirmed) {
                this.tryMerge(1);
              }
            })
          }
          else {
            this.toastr.error(this.translate.instant('langErrorWhileMergingCompanies'));
          }
        }
        this.loader.hide();

        // Emit once the loader has been hidden to avoid issues on other loaders
        if (response && response.Status === 'Success') {
          this.onMerged.emit();
        }
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

}
