import { IBaseModel } from '../../../../core/contracts/base-model.interface';
import { DeviceStatus } from './types';

export interface IDevice extends IBaseModel {
    code?: string;
    type?: string;
    area?: string;
    vendor?: string;
    lastSeen?: string;
    status?: DeviceStatus;
}
