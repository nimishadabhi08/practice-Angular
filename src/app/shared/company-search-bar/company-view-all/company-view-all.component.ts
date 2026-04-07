import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-company-view-all',
  templateUrl: './company-view-all.component.html',
  styleUrls: ['./company-view-all.component.scss']
})
export class CompanyViewAllComponent implements OnInit {
  @ViewChild('viewAllCompanyModal', { static: true }) public viewAllCompanyModal: ModalDirective;

  @Output() closeModal = new EventEmitter();
  @Input() companyList = [];
  @Input() header: string = '';

  searchText: string = '';

  @Output() selectedCompany: EventEmitter<any> = new EventEmitter<any>();

  constructor() {

  }

  ngOnInit(): void {
  }

  close() {
    this.reset();
    this.closeModal.emit();
    this.viewAllCompanyModal.hide();
  }

  show() {
    this.viewAllCompanyModal.show();
  }

  hide() {
    this.viewAllCompanyModal.hide();
  }

  reset() {
    this.header = '';
    this.searchText = '';
  }

  save() {
    this.selectedCompany.emit(this.companyList.filter(company => company.checked));
    this.close();
  }

  get disabled() {
    return this.companyList.some(company => company.checked);
  }

  get count() {
    return this.companyList.filter(company => company.checked).length;
  }

  onCompanySelect(company) {
    company.checked = !company.checked;
  }


  filterList() {
    if (this.searchText?.trim()) {
      const searchTerm = this.searchText.toLowerCase();
      this.companyList = this.companyList.map(company => {
        company.checked = false;
        if (company?.ClientType?.toLowerCase().includes(searchTerm) ||
          company?.clientname?.toLowerCase().includes(searchTerm) ||
          company?.address?.toLowerCase().includes(searchTerm)) {
          company.visible = true;
          
        } else {
          company.visible = false;
        }
        return company
      }
      );
    } else {
      this.companyList = this.companyList.map(company => ({
        ...company,
        checked: false,
        visible: true
      }));
    }
  }
}
