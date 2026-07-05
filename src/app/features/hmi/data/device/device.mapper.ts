import { Device } from './device.model';
import { ModelMapperBase } from '../../../../core/services/model-mapper-base';
import { DeviceStatus } from './types';
import { Injectable } from '@angular/core';
import { IDevice } from './device.interface';

@Injectable({ providedIn: 'root' })
export class DeviceMapper extends ModelMapperBase<IDevice> {

    constructor() {
        super(Device);
    }

    mapAssociations(json: any, model: IDevice): void {
        model.code = this.safeString(json.code);
        model.type = this.safeString(json.type);
        model.area = this.safeString(json.area);
        model.vendor = this.safeString(json.vendor);
        model.lastSeen = this.safeDate(json.lastSeen);

        model.status = this.safeStatus(json.status);
    }

    private safeString(val: any): string {
        if (!val || typeof val !== 'string') return '';
        return val.trim();
    }

    private safeDate(val: any): string {
        const date = new Date(val);
        return isNaN(date.getTime()) ? '' : date.toISOString();
    }

    private safeStatus(val: any): DeviceStatus {
        const allowed: DeviceStatus[] = [ 'running', 'stopped', 'fault' ];
        if (allowed.includes(val)) return val;
        return 'unknown';
    }
}
