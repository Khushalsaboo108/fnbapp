export interface IPromptResponse {
  message: string;
  data: TPrompt[];
}

export type TPrompt = {
  _id: string;
  prompt: string;
  answer: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  updatedBy: string;
};

export interface IUserPromptsResponse {
  message: string;
  data: IAnswers[];
}

export interface IAnswers {
  _id: string;
  promptId: {
    _id: string;
    prompt: string;
    createdBy: string;
    createdAt: string;
    updatedAt?: string;
    __v?: number;
    roles?: string;
    updatedBy?: string;
  };
  answer: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  __v?: number;
}

export interface ICreatePromptResponse {
  message: string;
}

export interface IUpdatePromptResponse {
  message: string;
}

export interface IDeletePromptResponse {
  message: string;
}
