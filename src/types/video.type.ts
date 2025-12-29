export interface IVideoStorage {
  _id: string;
  public_id: string;
  secure_url: string;
  duration?: number;
  format?: string;
}

export interface TVideoFileData {
  path: string;
  size: number;
  width: number;
  height: number;
  mime: string;
  filename: string;
  duration?: number;
}

export type TCombinedVideo = TVideoFileData & Partial<IVideoStorage>;