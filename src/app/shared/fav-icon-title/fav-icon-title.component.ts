import { HttpClient } from '@angular/common/http';
import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { AppConfig } from '../../app.config';
import { Helpers } from '../../core/helpers/customHelpers';
import { ParsingUtils } from '../../portal/utils/parsing.utils';
import { SharedService } from '../shared.service';

@Component({
  selector: 'app-link',
  templateUrl: './fav-icon-title.component.html',
  styleUrls: ['./fav-icon-title.component.scss']
})
export class FavIconTitleComponent implements OnInit {
  @Input() link: any;
  @Input() URLMetaData: any;
  @Input() showCard: boolean = false;
  iconLink: string;
  title: any;
  showType = 'link';
  linkWithHttps = '';
  constructor(protected http: HttpClient, private config: AppConfig, private sanitizer: DomSanitizer) { }

  ngOnInit() {
    setTimeout(() => {
      if (this.link && this.link.includes('https'))
        this.linkWithHttps = this.link;
      else
        this.linkWithHttps = 'https://' + this.link;

      this.iconLink = "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(this.linkWithHttps);
    }, 1000);
    try {
      if (this.URLMetaData) {
        if (ParsingUtils.isJsonObjectOrArray(this.URLMetaData)) {
          this.title = JSON.parse(this.URLMetaData).title;
        }
        else
          this.title = this.URLMetaData.title;
      }
    }
    catch {
    }
  }

  parseLink() {
    return this.sanitizer.bypassSecurityTrustUrl(Helpers.parseLink(this.link));
  }

  showHide() {
    this.showCard = true;
  }

  linkClick(type) {
    this.showType = type;
    this.showCard = false;
  }

}
