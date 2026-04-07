import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AbstractValueAccessor } from '../../core/control-value-accessor';
import { SharedService } from '../shared.service';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  selector: 'company-search-bar',
  templateUrl: './company-search-bar.component.html',
  styleUrls: ['./company-search-bar.component.scss']
})
export class CompanySearchBarComponent implements OnInit, AbstractValueAccessor {
  @Input() selectedCompany: any;
  @Input() disabled: boolean;
  @Input() readonly: boolean;
  @Input() secondaryCompany: boolean = false;
  @Input() secondaryCompanyID: any;
  @Output() selectedCompanyChange = new EventEmitter();
  @Output() selectedCompanyList = new EventEmitter();
  @Output() selectedSecondaryCompanyChange = new EventEmitter();
  @Output() viewAllClick = new EventEmitter();
  @Output() closeModal = new EventEmitter();
  @Input() companyName: any;
  @Input() clientID: any;
  @Input() isPublic: boolean = false;
  @Input() companyError: boolean = false;
  @Input() isValidationRequired: boolean = false;
  @Input() showViewAll: boolean = false;
  @Input() header: string;
  results: any[] = [];
  companyList: any[] = [];
  @ViewChild('viewAllCompanyModal', { static: true }) public viewAllCompanyModal: ModalDirective;
  Permalink: any;
  constructor(
    private sharedService: SharedService, private route: ActivatedRoute
  ) {
    this.route.queryParams.subscribe(params => {
      this.Permalink = params['Permalink'];
    });
  }

  _value: any;

  get value(): any {
    return this.selectedCompany;
  }

  set value(v: any) {
    this.selectedCompany = v;
  }

  writeValue(value: any): void {
    this.selectedCompany = value;
  }

  onChange: (_: any) => void;
  onTouched: () => void;

  registerOnChange(fn: (_: any) => void): void {
    // throw new Error('Method not implemented.');
  }

  registerOnTouched(fn: () => void): void {
    // throw new Error('Method not implemented.');
  }

  ngOnInit(): void {
  }

  search(val) {
    if (this.isPublic) {
      this.sharedService.companySearchPublic(this.Permalink).subscribe(response => {
        if (response) {
          this.results = response;
        }
      }, error => {
        console.log('error', error);
      });
    }
    else {
      this.sharedService.companySearch(val, false).subscribe(response => {
        if (response) {
          this.results = response;
        }
      }, error => {
        console.log('error', error);
      });
    }
  }

  onResultSelected(result: any) {
    if (this.secondaryCompany) {
      this.secondaryCompanyID = result;
      this.selectedSecondaryCompanyChange.emit(result);
    }
    else {
      this.selectedCompany = result;
      this.selectedCompanyChange.emit(result);
    }
  }

  onClearCompany() {
    if (this.secondaryCompany) {
      this.secondaryCompanyID = null;
      this.selectedSecondaryCompanyChange.emit(null);
    }
    else {
      this.selectedCompany = null;
      this.selectedCompanyChange.emit(null);
    }
  }

  getAllCompany() {
    this.viewAllClick.emit();
    this.sharedService.getCompanyList().subscribe(response => {
      if (response?.dataGrid) {
        let companyList = response?.dataGrid;
        this.companyList = companyList.map(company => ({
          ...company,
          clientId: company?.clientid,
          checked: false,
          visible: true
        }));
        this.viewAllCompanyModal.show();
      }
    }, error => {
      console.log('error in getAllCompany: ', error);
    });
  }

  selectedCompanyEvent(companyList) {
    this.selectedCompanyList.emit(companyList);
  }

  onCloseModal() {
    this.header = '';
    this.companyList = [];
    this.closeModal.emit();
  }
}
