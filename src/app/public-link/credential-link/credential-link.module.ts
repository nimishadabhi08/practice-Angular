import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { TranslateModule } from "@ngx-translate/core";
import { BsModalRef, ModalModule } from "ngx-bootstrap/modal";
import { CredentialLinkComponent } from "./credential-link.component";
import { ROUTES } from "./credential-link.routes";


@NgModule({
    imports: [
    CommonModule,
    TranslateModule.forChild(),
    ROUTES
    ],
    declarations: [
      CredentialLinkComponent
    ],
    providers: [
        BsModalRef,
  ],
  exports: [CredentialLinkComponent],
 
})

export class CredentialLinkModule {
}
