export interface Description {
    Display: boolean;
    Name: string;
    Note: string;
    Placeholder: string;
    Text: string;
    Title: string;
    Type: string;
}

export interface ScoreboardName {
    Display: boolean;
    Name: string;
    Note: string;
    Placeholder: string;
    Text: string;
    Title: string;
    Type: string;
}

export interface ScoreboardItem {
    AssignedCount: number;
    Description: string;
    ScoreboardID: string | number;
    ScoreboardName: string;
    DeleteURL: string;
    EditURL: string;
}

export interface ScoreboardResponseModel {
    Count: number;
    Description: Description;
    Note: string;
    Title: string;
    ScoreboardName: ScoreboardName;
    Scoreboards: ScoreboardItem[];
}