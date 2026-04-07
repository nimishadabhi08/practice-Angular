import { CommonModule } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { NgModule } from "@angular/core";
import { TranslateModule } from "@ngx-translate/core";

import { BsModalRef } from "ngx-bootstrap/modal";
import { FileUploadModule } from "primeng/fileupload";
import { UploadLinkComponent } from "./upload-link.component";
import { ROUTES } from "./upload-link.routes";


@NgModule({
    imports: [
    CommonModule,
    TranslateModule.forChild(),
    ROUTES,
    FileUploadModule
    ],
    declarations: [
      UploadLinkComponent,
    ],
    providers: [
        BsModalRef,
  ],
  exports: [UploadLinkComponent],
 
})

export class UploadLinkModule {
}
