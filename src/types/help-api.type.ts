export interface IFaqResponse {
  data: TFaq[];
}

export type TFaq = {
  _id: string;
  question: string;
  isAnswered: boolean;
  answer: string;
  isCommon: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
};
