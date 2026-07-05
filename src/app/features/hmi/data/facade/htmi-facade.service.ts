import { DeviceService } from '../device/device.service';
import { inject, Injectable, signal } from '@angular/core';
import { IDevice } from '../device/device.interface';
import { Optional } from '../../../../core/types/optional';

@Injectable({ providedIn: 'root' })
export class HmiEditorFacade {
    private deviceService = inject(DeviceService);

    private devicesSignal = signal<Optional<IDevice[]>>([]);
    devices = this.devicesSignal.asReadonly();

    loadDevices() {
        this.deviceService.getAll().subscribe({
            next: (devices) => this.devicesSignal.set(devices),
            error: () => this.devicesSignal.set([])
        });
    }
}
