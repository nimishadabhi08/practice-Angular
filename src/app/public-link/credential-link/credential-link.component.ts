import { Component, HostBinding } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs/internal/Subscription';
import { ToastrService } from 'ngx-toastr';
import { CredentialService } from './credential-link-service';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-credential-link',
    styleUrls: ['./credential-link.style.scss'],
    templateUrl: './credential-link.template.html',
})

export class CredentialLinkComponent {
    private paramsSub: Subscription;
    router: Router;
    premalink: any;
    data: any;
    uploadedFiles: any[] = [];
    loading: boolean = false;
    isEncryptionKey: boolean = false;
    isUsernamePassword: boolean = false;
    userName: any;
    password: any;
    encryption = undefined;

    constructor(
        router: Router, 
        private route: ActivatedRoute, 
        protected credentialService: CredentialService, 
        public toastr: ToastrService,
        private loader: LoaderService,
        private translate: TranslateService
    ) {
        this.router = router;
        this.paramsSub = this.route.queryParams.subscribe(params => {
            if (params.Permalink)
                this.premalink = params.Permalink;
            if (params.Data)
                this.data = params.Data;

            if (params.Permalink && params.Data) {
                this.displayPassword(false);
                this.isEncryptionKey = false;
                this.isUsernamePassword = false;
            }

        });
    }


    displayPassword(val) {
        if (val) {
            if (!this.encryption) {
                this.toastr.error(this.translate.instant('langPleaseEnterEncrptKey'));
                return;
            }
        }
        this.loader.show();
        this.credentialService.displayPassword(this.premalink, this.data, this.encryption).subscribe(response => {
            if (response) {
                if (response.Login) {
                    this.router.navigateByUrl('/login');
                } else if (response.EncKeyRequired && !response.EncKeyValid) {
                    this.isEncryptionKey = true;
                } else if (response.Username && response.Password) {
                    this.isUsernamePassword = true;
                    this.userName = response.Username;
                    this.password = response.Password;
                    this.isEncryptionKey = false;
                } else {
                    this.isUsernamePassword = true;
                    this.isEncryptionKey = false;
                    this.toastr.error(response.Error);
                }
            }
            this.loader.hide();
        }, error => {
            this.loader.hide();
            this.toastr.error(this.translate.instant('langPasswordRequestNotFound'));
        });

    }

}
