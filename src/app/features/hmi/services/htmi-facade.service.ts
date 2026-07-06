import { DeviceService } from '../data/device/device.service';
import { inject, Injectable, signal } from '@angular/core';
import { IDevice } from '../data/device/device.interface';
import { Optional } from '../../../core/types/optional';

@Injectable({ providedIn: 'root' })
export class HmiEditorFacade {

    private deviceService = inject(DeviceService);

    private devicesSignal = signal<Optional<IDevice[]>>([]);
    readonly devices = this.devicesSignal.asReadonly();

    private selectedDeviceSignal = signal<any | null>(null);
    readonly selectedDevice = this.selectedDeviceSignal.asReadonly();


    private recentDevicesSignal = signal<any[]>([]);
    readonly recentDevices = this.recentDevicesSignal.asReadonly();

    private previewModeSignal = signal<boolean>(false);
    readonly previewMode = this.previewModeSignal.asReadonly();

    private previewInterval?: any;
    
    loadDevices(): void {
        this.deviceService.getAll().subscribe({
            next: (devices) => {
                this.devicesSignal.set(devices || []);
            },
            error: () => {
                this.devicesSignal.set([]);
            }
        });
    }

    searchDevices(query: string): void {
        this.deviceService.search(query).subscribe({
            next: (devices) => {
                this.devicesSignal.set(devices || []);
            },
            error: () => {
                this.devicesSignal.set([]);
            }
        });
    }
    
    selectDevice(device: any): void {
        this.selectedDeviceSignal.set(device);

        this.addToRecent(device);

        // this.highlightSvgByDevice(device);
    }
    
    togglePreview(enabled: boolean): void {
        this.previewModeSignal.set(enabled);

        if (enabled) {
            this.startPreview();
        } else {
            this.stopPreview();
        }
    }

    private startPreview(): void {
        this.stopPreview();

        this.previewInterval = setInterval(() => {
            this.refreshDeviceStatuses();
        }, 5000);

        this.refreshDeviceStatuses();
    }

    private stopPreview(): void {
        if (this.previewInterval) {
            clearInterval(this.previewInterval);
            this.previewInterval = null;
        }
    }

    private refreshDeviceStatuses(): void {
        this.deviceService.getAll().subscribe(devices => {
            this.devicesSignal.set(devices);
            // this.applyStatusColors(devices);
        });
    }

    private addToRecent(device: any): void {
        const current = this.recentDevicesSignal();

        const updated = [
            device,
            ...current.filter(d => d.id !== device.id)
        ].slice(0, 5);

        this.recentDevicesSignal.set(updated);
    }
    
    private findDeviceFromElement(el: Element): any {
        const key =
            el.getAttribute('data-device-id') ||
            el.id ||
            el.getAttribute('data-code');

        if (!key) return null;

        return this.devicesSignal()?.find(d =>
            d?.id === key || d?.code === key
        );
    }

}
