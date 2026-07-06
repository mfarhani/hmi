import { IDevice } from '../data/device/device.interface';
import { Injectable, signal } from '@angular/core';
import { Optional } from '../../../core/types/optional';

@Injectable({ providedIn: 'root' })
export class HmiStore {

    readonly devices = signal<Optional<IDevice[]>>([]);
    readonly selectedDevice = signal<IDevice | null>(null);

    readonly previewMode = signal(false);

    readonly loading = signal(false);
    readonly error = signal<string | null>(null);

}
