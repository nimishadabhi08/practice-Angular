import { Component, HostBinding } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UploadService } from './upload-link-service';
import { Subscription } from 'rxjs/internal/Subscription';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-Uploadlink',
  styleUrls: ['./upload-link.style.scss'],
  templateUrl: './upload-link.template.html',
})

export class UploadLinkComponent {
  // @HostBinding('class') classes = 'error-page app';
  private paramsSub: Subscription;
  router: Router;
  premalink: any;
  uploadedFiles: any[] = [];
  loading: boolean = false;

  constructor(
    router: Router,
    private route: ActivatedRoute,
    protected uploadService: UploadService,
    public toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.router = router;
    this.paramsSub = this.route.queryParams.subscribe(params => {
      if (params.permalink) {
        this.premalink = params.permalink;
      }
    });
  }

  onUpload(event) {
    this.loader.show();
    const fileList = event.files;
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const url = `${'&Permalink='}${this.premalink}`;
      const formData: FormData = new FormData();
      formData.append('file', fileList[i], fileList[i].name);
      this.uploadedFiles.push(file);
      this.uploadService.uploadFile(url, formData).subscribe(response => {
        if (response) {
          this.toastr.success(this.translate.instant('langFileUploadSuccess'));
        } else
          this.toastr.success(this.translate.instant('langFileUploadFailed'));
          this.loader.hide();
      }, error => {
        this.loader.hide();
        this.toastr.success(this.translate.instant('langFileUploadFailed'));
      });
    }

  }

}
