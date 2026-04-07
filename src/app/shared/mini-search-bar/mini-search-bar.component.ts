import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { take } from 'rxjs/operators';
import { SharedService } from '../shared.service';

@Component({
  selector: 'app-mini-search-bar',
  templateUrl: './mini-search-bar.component.html',
  styleUrls: ['./mini-search-bar.component.scss']
})
export class MiniSearchBarComponent implements OnInit {
  @Input() searchType: string;
  @Input() nameKey = 'name';
  @Input() iconKey = 'icon';
  @Input() icon: string;
  @Input() placeholder: string;
  @Input() classId: string = null;

  @Output() optionSelected = new EventEmitter<any>();

  searchTerm: string;
  results: any[];

  constructor(private sharedService: SharedService) { }

  ngOnInit() {
    this.placeholder = `Search ${this.searchType}`;
  }

  search(term: string) {
    this.sharedService.searchSuggestions(term, this.searchType, this.classId)
      .pipe(
        take(1)
      ).subscribe(results => {
        this.results = results;
      });
  }

  onSelect(object: any) {
    this.optionSelected.emit(object);
  }

  getRouterLink(obj: any) {
    if (obj.itemType === 'Company') {
      return `${obj.url.replace('app/', '')}/${obj.clientId}`;
    }
    else {
      return `${obj.url.replace('app/', '')}/${obj.clientId}/${obj.id}`;
    }
  }
}
