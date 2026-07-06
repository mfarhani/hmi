import { HttpClient } from '@angular/common/http';
import { BaseService } from '../../../../core/services/base.service';
import { Injectable } from '@angular/core';
import { DeviceMapper } from './device.mapper';
import { IDevice } from './device.interface';

@Injectable({ providedIn: 'root' })
export class DeviceService extends BaseService<IDevice> {
    constructor(http: HttpClient, mapper: DeviceMapper) {
        super('/devices', http, mapper);
    }
}
