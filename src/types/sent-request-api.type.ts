import { LatLng } from 'react-native-maps';
import { IStorage } from './image.type';

export interface ISentRequest {
    profilePictures: IStorage;
    _id: string;
    email: string;
    isVerified: boolean;
    profileCompletion: number;
    status: string;
    fcmToken?: string;
    createdAt: Date;
    updatedAt: Date;
    role: string;
    dateOfBirth: Date;
    firstName: string;
    gender: string;
    lastName: string;
    preferredGender: string;
    locations?: Array<{
        coordinates: LatLng;
        _id: string;
        userId: string;
        type: string;
        address: string;
    }>;
    id: string;
};

export interface PendingRequest {
    _id: string;
    user2: {
        profilePictures: IStorage;
        _id: string;
        email: string;
        isVerified: boolean;
        profileCompletion: number;
        status: string;
        fcmToken?: string;
        createdAt: Date;
        updatedAt: Date;
        role: string;
        dateOfBirth: Date;
        firstName: string;
        gender: string;
        lastName: string;
        preferredGender: string;
        locations?: Array<{
            coordinates: LatLng;
            _id: string;
            userId: string;
            type: string;
            address: string;
        }>| [];
        id: string;
    };
    user1: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
}

export interface ISentRequestResponse {
    message: string;
    data: PendingRequest[];
}
