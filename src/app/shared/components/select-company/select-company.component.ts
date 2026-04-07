import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { SelectListItem } from '../../../feature-modules/time-tracker/models/select-list-item';
import { CreateIssueFormDataService } from '../../../feature-modules/time-tracker/services/create-issue-form-data.service';
import { debounceTime, tap } from 'rxjs/operators';

@Component({
  selector: 'app-select-company',
  templateUrl: './select-company.component.html',
  styleUrls: ['./select-company.component.scss']
})
export class SelectCompanyComponent implements OnInit {

  @Output() selected = new EventEmitter<SelectListItem>();

  public companies$ = this._createIssueFormDataService.companies$;

  public companySearchField = new UntypedFormControl();

  public companiesFieldActive: boolean;

  @Input() public selectedCompany: SelectListItem;

  get showCompaniesSearchDropdown(): boolean {
    return this.companiesFieldActive && this.companies$.value.length > 0;
  }

  set setCompaniesFieldActive(value: boolean) {
    setTimeout(() => {
      this.companiesFieldActive = value;
    }, 100);
  }

  constructor(
    private _createIssueFormDataService: CreateIssueFormDataService
  ) {

  }

  ngOnInit() {
    this.companySearchField.valueChanges
    .pipe(
      debounceTime(500),
      tap((query) => this._createIssueFormDataService.initCompanySearchRequest$.next(query))
    )
    .subscribe((v) => {
      
    });
  }

  optionSelected(company: SelectListItem) {
    this.selected.emit(company);
    this.selectedCompany = company;
    this.companySearchField.setValue(company.text);
  }

}
