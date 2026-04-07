import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';

@Component({
  selector: 'app-synopsis',
  templateUrl: './synopsis.component.html',
  styleUrls: ['./synopsis.component.scss']
})
export class SynopsisComponent implements OnInit {
@ViewChild('content', { static: true }) content: ElementRef;
  
  @Input() synopsis: any;
  @Input() listing: any;
  @Input() displayFooter: boolean = true;
  @Input() footerImg: string = '';
  title : any = 'Synopsis';

  constructor() {
    
  }

  ngOnInit() {
    //console.log(this.synopsis);
    //console.log(this.listing);
  }

  checkCount(count) {
    if (!count)
      return false;
    else if (count === '')
      return false;
    else if (count == 0)
      return false;
    else
      return true;
  }
}
