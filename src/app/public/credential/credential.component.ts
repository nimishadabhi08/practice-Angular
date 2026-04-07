
import {
  Component,
  OnInit, ViewChild, ElementRef, ChangeDetectorRef, Injector, ViewEncapsulation
} from '@angular/core';

import { Utilities } from '../../services/utilities';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { PublicService } from '../public.service';
import { Subscription, timer } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AppConfig } from '../../app.config';
import { SharedService } from '../../shared/shared.service';
import { DomSanitizer } from '@angular/platform-browser';
import md from 'markdown-it';
declare let moment: any;

@Component({
  selector: 'app-public-credential',
  templateUrl: './credential.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class CredentialComponent implements OnInit {

  private paramsSub: Subscription;
  cradentialId: string = "";
  loading: boolean;
  isEncryptionKeyRequired: boolean;
  isError: boolean;
  errorMessage: any;
  password: any = null;

  moment = moment;

  isBlur: boolean = true;
  constructor(config: AppConfig,
    protected utilities: Utilities,
    private service: PublicService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    private translate: TranslateService) {

    this.paramsSub = route.queryParams.subscribe(params => {
      this.cradentialId = params['Data'] ? params['Data'] : "";
    });
  }

  ngOnInit() {
    this.getSharedCredentialDetails();
  }

  public async getSharedCredentialDetails(isSubmit = false) {
    try {

      this.loading = true;

      const response = await this.service.getSharedCredentialDetails(this.cradentialId).toPromise();

      this.password = response;

      if (response.hasOwnProperty("EncryptionKey")) {
        this.isEncryptionKeyRequired = true;
        if (isSubmit)
          this.toastr.error(response.Error);
      }
      else {
        this.isEncryptionKeyRequired = false;
        if (this.password.Error) {
          this.isError = true;
          this.errorMessage = this.password.Error;
        }
        else {
          this.errorMessage = "";
          this.isError = false;
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingSharedCredentialsError'));
      throw error;
    } finally {
      this.loading = false;
    }
  }

  copyToClipboard(value: string) {
    const copiedBox = document.createElement('textarea');
    copiedBox.style.position = 'fixed';
    copiedBox.style.left = '0';
    copiedBox.style.top = '0';
    copiedBox.style.opacity = '0';
    copiedBox.value = value;
    document.body.appendChild(copiedBox);
    copiedBox.focus();
    copiedBox.select();
    document.execCommand('copy');
    document.body.removeChild(copiedBox);
  }

  renderMarkdownToHtml(content) {
    const markdown = md();
    if (content == null)
      content = "";
    // Check if markdown, very simple check here.
    if (content.includes('<span id="markdown" style="display:none">')) {
      if (content.includes('img')) {
        var contentImg = content.replace(/<img src="/g, '![](').replace(/class="fr-fic fr-dib">/g, ')')
      }
      var contentToConver = contentImg ? contentImg : content;
      const rendered = markdown.render(contentToConver
        .replace(/<\/p>/g, '\n')
        .replace(/<.*?>/g, '')
        .replace(/(\[*.+\]\(*.+\))/g, '\n$1\n')
        .replace(/&nbsp;/g, ' ')
        .replace(/&quot;/g, '"')
        .replace(/&gt;/g, '>')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&amp;/g, '&')
      );
      return rendered;
    }
    else {
      return content;
    }
  }
}
