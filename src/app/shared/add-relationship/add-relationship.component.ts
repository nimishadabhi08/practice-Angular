import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'add-relationship',
  templateUrl: './add-relationship.component.html',
  styleUrls: ['./add-relationship.component.scss']
})
export class AddRelationshipComponent implements OnInit {

  @Input() isAddRelationShip: boolean = false;
  @Input() relationshipAdd: any;
  @Output() relationshipAddChange: EventEmitter<any> = new EventEmitter<any>();

  @Input() relationshipType: any;
  @Output() relationshipTypeChange: EventEmitter<any> = new EventEmitter<any>();

  @Input() relationshipNote: any;
  @Output() relationshipNoteChange: EventEmitter<any> = new EventEmitter<any>();

  @Input() isRelationshipSearch: boolean;
  @Output() isRelationshipSearchChange: EventEmitter<any> = new EventEmitter<any>();

  @Input() isSearchCompany: boolean;
  @Output() isSearchCompanyChange: EventEmitter<any> = new EventEmitter<any>();

  @Input() searchResult: any;
  @Output() searchResultChange: EventEmitter<any> = new EventEmitter<any>();

  @Input() companySearchResult: any;
  @Output() companySearchResultChange: EventEmitter<any> = new EventEmitter<any>();

  @Input() objectCompany: any;
  @Output() objectCompanyChange: EventEmitter<any> = new EventEmitter<any>();

  @Input() searchValue: any;
  @Output() searchValueChange: EventEmitter<any> = new EventEmitter<any>();

  @Output() delayRelationshipTypeChange: EventEmitter<any> = new EventEmitter<any>();
  @Output() relationshipsearchCompanyChange: EventEmitter<any> = new EventEmitter<any>();
  
  @Output() selectRelation: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectCompany: EventEmitter<any> = new EventEmitter<any>();
  @Output() addRelation: EventEmitter<any> = new EventEmitter<any>();

  @Input() select2Options: any;
  @Input() select2Data: any;
  @Output() selectObjectsChanged: EventEmitter<any> = new EventEmitter<any>();
  @Input() emptyRelationships: boolean;
  @Input() objectList: any[];
  @Input() typeSite: boolean;
  @Input() typeCompany: boolean;
  @Input() typeDocument: boolean;
  @Output() changeState: EventEmitter<any> = new EventEmitter<any>();
  @Input() isCompanySearchAll: boolean = false;
  @Output() searchAllCompanyClicked: EventEmitter<any> = new EventEmitter<any>();
  @Input() objectCompanyName: any;
  @Output() objectCompanyNameChange = new EventEmitter();

  constructor() { }

  ngOnInit() {
  }

  searchRelationshipTable() {
    var input, filter, table, trs, td,tds, i, txtValue,tbody;
    input = document.getElementById("searchRelationhipInput");
    filter = input.value.toUpperCase();
    tbody = document.getElementById("objectListData");
    trs = tbody.getElementsByTagName("tr");
    for (i = 0; i < trs.length; i++) {      
      tds = trs[i].getElementsByTagName("td");
      trs[i].style.display = "none";
      for (var i2 = 0; i2 < tds.length; i2++) {   
          if (tds[i2].innerHTML.toUpperCase().indexOf(filter) > -1) {
          trs[i].style.display = "";
          continue;
        }        
      }       
    }
  }

  onSelectedCompanyChange(e) {
    if (e && e.name) {
      this.relationshipsearchCompanyChange.emit({event: [e.name]});
      this.objectCompanyChange.emit(e.name);
      this.objectCompanyNameChange.emit(e.name);
      this.selectCompany.emit({ result: e });
    }
    else {
      this.relationshipsearchCompanyChange.emit({event: ['']});
      this.objectCompanyChange.emit('');
      this.objectCompanyNameChange.emit('');
      this.selectCompany.emit({ result: null });
    }
  }
}
