export interface SkillTypesModel {
    Title:          string;
    Description:    string;
    Error:          string;
    Count:          number;
    SkillTypes: SkillType[];
}

export interface SkillType {
    SkillTypeID:     number;
    SkillType:       string;
}
