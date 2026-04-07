import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DateFormatService } from '../../../../../../src/app/services/date-format.service';
import { AppConfig } from '../../../../app.config';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { SharedService } from '../../../../shared/shared.service';

@Component({
  selector: 'app-listing',
  templateUrl: './listing.component.html',
  styleUrls: ['./listing.component.scss']
})
export class ListingComponent implements OnInit {

  @ViewChild('content', { static: true }) content: ElementRef;

  @Input() listing: any;
  @Input() footerImg: string = '';
  @Input() displayFooter: boolean = true;
  @Input() dateFormatForMoment: string;

  constructor(private translate: TranslateService,
    private _dateFormatService: DateFormatService,
    public sharedService: SharedService,
    public appConfig: AppConfig) {

    
  }

  ngOnInit() {
    //console.log(this.synopsis);
    //console.log(this.listing);
  }
}
