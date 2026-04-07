import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LocalCredential } from '../../../../shared/models/local-credential.model';

@Component({
  selector: 'pdf-credentials',
  templateUrl: './pdf-credentials.component.html',
  styleUrls: ['./pdf-credentials.component.scss']
})
export class PdfCredentialsComponent implements OnInit {
  @Input() credentials: LocalCredential[];
  @Input() title: string;
  @Input() showTitle: boolean = true;
  @Input() innerClass: string = 'mt-5';

  constructor(
    private translate: TranslateService,
  ) { }

  ngOnInit() {
    if (!this.title && this.showTitle === true) {
      this.title = this.translate.instant('langCredentials');
    }
  }

}
