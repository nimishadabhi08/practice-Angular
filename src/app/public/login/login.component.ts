import { AfterViewInit, Component, EventEmitter, HostBinding, Input, OnInit, Output, ViewChild, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { CookieService } from 'ngx-cookie-service';
import { SidebarService } from '../../public-layout/sidebar/sidebar.service';
import { Title } from '@angular/platform-browser';
import { RepositionScrollStrategy } from '@angular/cdk/overlay';
import { GlobalConstants } from '../../core/helpers/global-constants';

declare let jQuery: any;

@Component({
  selector: 'app-public-login',
  templateUrl: './login.template.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class LoginComponent implements OnInit, AfterViewInit {

  @Input() response: any;
  password: any = "";
  @Output() onSubmit: EventEmitter<any> = new EventEmitter<any>();
  @Input() isEncryptionKey: boolean = false;
  @Input() isPublicPassword: boolean = false;
  constructor(
    private route: ActivatedRoute,
    private cookieService: CookieService,
    private sideBarService: SidebarService,
    public router: Router,
    private storageManager: LocalStoreManager,
    private titleService: Title) {

  }
    ngAfterViewInit(): void {
      $("input#search").focus();
    }

  ngOnInit(): void {

  }

  login() {
    if (this.isEncryptionKey)
      GlobalConstants.setEncryptionKey(this.password);
    else if (this.isPublicPassword)
      GlobalConstants.setPublicPassword(this.password);
    else
      GlobalConstants.setGlobalPublicPassword(this.password);

    this.onSubmit.emit();
  }
}
