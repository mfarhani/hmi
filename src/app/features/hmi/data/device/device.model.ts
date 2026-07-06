import { IDevice } from './device.interface';
import { BaseModel } from '../../../../core/models/base.model';
import { DeviceStatus } from './types';

export class Device extends BaseModel implements IDevice {
    constructor(
        id?: string,
        name?: string,
        public code?: string,
        public type?: string,
        public area?: string,
        public vendor?: string,
        public lastSeen?: string,
        public status?: DeviceStatus
    ) {
        super(id, name);
    }
}
