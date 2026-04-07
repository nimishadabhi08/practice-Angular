
// noinspection TypeScriptValidateTypes

import { RouterModule, Routes } from "@angular/router";
import { UploadLinkComponent } from "./upload-link.component";

const routes: Routes = [
  {
    path: '', component: UploadLinkComponent
  },
  
];

export const ROUTES = RouterModule.forChild(routes);

