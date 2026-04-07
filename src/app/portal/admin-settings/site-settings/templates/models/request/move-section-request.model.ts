export interface MoveSectionRequest {
  ItemType: string;
  Data: MoveSectionData;
}

export interface MoveSectionData {
  SectionIDMove: number;
  TemplateIDFrom: number;
  TemplateIDTo: number;
}
