import {Image as CropPickerImage} from 'react-native-image-crop-picker';

export type TImageFileData = CropPickerImage;

export type IStorage = {
  public_id: string;
  secure_url: string;
  _id?: string;
};

export type TCombinedImage = TImageFileData & Partial<IStorage>;

export interface IUploadPhotosResponse {
  message: string;
  data: IStorage;
}