import { IBaseModel } from '../../../../core/contracts/base-model.interface';

export interface IDevice extends IBaseModel {
    code?: string;
    type?: string;
    area?: string;
    vendor?: string;
    lastSeen?: string;
    status?: string;
}
