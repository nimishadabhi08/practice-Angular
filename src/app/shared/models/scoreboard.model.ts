export interface ScoreBoard {
  ScoreboardID: number;
  ScoreboardName: string;
  ScoreboardTotalItems: number;
  ScoreboardCount: number;
  ScoreboardPoints: number;
  ScoreboardTotalPossiblePoints: number;
  ScoreboardPercentage: number;
  Items: ScoreboardItem[];
}

export interface ScoreboardItem {
  ItemType: string;
  Link: string;
  Icon: string;
  Color: string;
  NotApplicable: boolean;
  QueryID: number;
  Description: string;
  QueryName: string;
  Count: number;
  PointValue: number;
  Percentage: number;
}