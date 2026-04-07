import { Component, ElementRef, EventEmitter, Input, NgZone, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { ItemType } from '../../../shared/drive-explorer/models/drive.model';
import { SearchResult } from '../../../shared/models/search-result.model';
import { SharedService } from '../../../shared/shared.service';
import {uniqBy} from 'lodash';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { KEYS } from '../../../services/keys';

@Component({
  selector: 'search-result',
  templateUrl: './search-result.component.html',
  styleUrls: ['./search-result.component.scss']
})
export class SearchResultComponent implements OnInit {
  @Input() searchResult: SearchResult[];
  @Output() searchResultClickEvent: EventEmitter<SearchResult> = new EventEmitter<SearchResult>();
  @Output() searchEmail: EventEmitter<any> = new EventEmitter<any>();
  @Input() groupSearch: boolean = false;
  @Input() searchType: string;
  @Input() clientId: string;
  @Input() isRedirect: boolean = true;
  @Input() searchTerm: string;
  results: any[];
  @Input() id: any = "";
  @Input() isSideMenu: boolean = false;
  @Input() type = '';
  searchValue: string;
  isSelect: boolean = false;
  @Input() ClassID: any;
  constructor(private sharedService: SharedService, private router: Router
  ) {
  }

  ngOnInit() {
  }

  getRouterLink(result) {
    if (result.caption == 'ListAll') {
      return '';
    }
    if (result.itemType === 'Company') {
      return `/${result.url}/${result.id}`;
    } else {
      return `/${result.url}/${result.clientId ? result.clientId : 0}/${result.id}`;
    }
  }

  clickSearch(result: SearchResult) {
    this.searchResultClickEvent.emit(result);
    this.searchResult = null;
  }


  onSelect($event) {
    this.isSelect = true;
    if ($event.caption == 'ListAll') {
      this.searchTerm = '';
      this.navigate($event.clientId, this.ClassID);
      return;
    }
    else {
      this.searchTerm = $event.name;
      this.searchResultClickEvent.emit($event);
      if (this.isRedirect == true) {
        var url = this.getRouterLink($event);
        this.router.navigate([url]);
      }
    }
  }

  search() {
    this.isSelect = false;
    const searchValue = this.searchTerm.trim();
    let _searchType = (this.searchType === 'ConfigObject' || this.searchType === 'Configurations')? 'Configuration' : this.searchType;
    if (searchValue === '') {
      return;
    } else {

      this.sharedService.search(searchValue, this.clientId, _searchType, "1", this.ClassID).subscribe(response => {
        response = uniqBy(response, 'id');
        const obj = {
          'caption': 'ListAll',
          'clientId': GlobalConstants.clientId ? GlobalConstants.clientId : '',
          'clientName': response.length > 0 ? response[0].clientName : '',
          'description': '',
          'id': 0,
          'icon': response.length > 0 ? response[0].icon : '',
          'ItemType': response.length > 0 ? response[0].ItemType : '',
          'name': response.length > 0 ? '(' + response.length + ') Found - List All' : '(0) Found',
          'url': ''
        }
        if (response.length > 0) {
          this.results = [];
          this.results.push(obj);
          this.results = [...this.results, ...response];
        }
        else {
          this.results = [];
          this.results.push(obj);
        }
      }, error => {
        throw error;
      });
    }
  }

  navigate(clientId, ClassID) {
    if (this.searchType == "Account")
      this.router.navigate(['/app/accounts'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0, ClassID: ClassID ? ClassID:0} });
    else if (this.searchType == "Agreement")
      this.router.navigate(['/app/agreements'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0, ClassID: ClassID ? ClassID : 0 } });
    else if (this.searchType == "Company")
      this.router.navigate(['/app/companies'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0, ClassID: ClassID ? ClassID : 0 } });
    else if (this.searchType == "Configuration" || this.searchType == "ConfigObject")
      this.router.navigate(['/app/configurations'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0, ClassID: ClassID ? ClassID : 0 } });
    else if (this.searchType == "Contact")
      this.router.navigate(['/app/contacts'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0, ClassID: ClassID ? ClassID : 0 } });
    else if (this.searchType == "Device")
      this.router.navigate(['/app/devices'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0, ClassID: ClassID ? ClassID:0} });
    else if (this.searchType == "Document")
      this.router.navigate(['/app/documents'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0, ClassID: ClassID ? ClassID:0} });
    else if (this.searchType == "Form")
      this.router.navigate(['/app/forms'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0 } });
    else if (this.searchType == "KB")
      this.router.navigate(['/app/kbs'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0, ClassID: ClassID ? ClassID : 0 } });
    else if (this.searchType == "Cabinet")
      this.router.navigate(['/app/cabinets'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0 } });
    else if (this.searchType == "Facility")
      this.router.navigate(['/app/facilities'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0 } });
    else if (this.searchType == "IPNetwork")
      this.router.navigate(['/app/ipnetworks'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0 } });
    else if (this.searchType == "Site")
      this.router.navigate(['/app/sites'], { queryParams: { Search: this.searchValue.trim(), ClientID: clientId ? clientId : 0 } });
  }
  valueChange(value) {
    this.searchValue = value;
    if (this.type == 'share_Credentials' && !this.isSelect && value)
      this.searchEmail.emit(this.searchTerm);
    this.setValueInCache();
  }

  onSearch() {
    const divHeight = $('#' + this.id).height();
    if (divHeight && divHeight <= 220) {
      $(document).ready(function () {
        $(document).on('DOMNodeInserted', '.ui-autocomplete-panel', function () {
          $(this).addClass('ui-autocomplete-panel-custom');
        });
      });
    }
    else {
      $(document).ready(function () {
        $(document).on('DOMNodeInserted', '.ui-autocomplete-panel', function () {
          $(this).removeClass('ui-autocomplete-panel-custom');
        });
      });
    }
  }

  searchTermValue(obj: any): string {
    if (typeof obj === 'object') {
      return obj.name
    } else if (typeof obj === 'string') {
      return obj; 
    }
  }

  setValueInCache() {
    let collapseObj = JSON.parse(localStorage.getItem(KEYS.ADD_OBJECT_URL));
    if(this.searchValue && collapseObj) {
      collapseObj = {...collapseObj, searchTerm: this.searchValue}
      localStorage.setItem(KEYS.ADD_OBJECT_URL, JSON.stringify(collapseObj))
    }
  }
  }

