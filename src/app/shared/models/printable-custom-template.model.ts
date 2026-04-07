import { CustomTemplateSection } from './custom-template.model';

export interface PrintableCustomTemplate {
  title: string;
  sections: Array<CustomTemplateSection>;
}
