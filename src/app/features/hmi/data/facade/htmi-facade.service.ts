import { DeviceService } from '../device/device.service';
import { inject, Injectable, signal } from '@angular/core';
import { IDevice } from '../device/device.interface';
import { Optional } from '../../../../core/types/optional';

@Injectable({ providedIn: 'root' })
export class HmiEditorFacade {
    // =========================
    // SERVICES
    // =========================
    private deviceService = inject(DeviceService);

    // =========================
    // STATE (Signals)
    // =========================

    private svgContainer = signal<HTMLElement | null>(null);

    private devicesSignal = signal<Optional<IDevice[]>>([]);
    readonly devices = this.devicesSignal.asReadonly();

    private selectedDeviceSignal = signal<any | null>(null);
    readonly selectedDevice = this.selectedDeviceSignal.asReadonly();

    private selectedElementSignal = signal<SVGElement | null>(null);
    readonly selectedElement = this.selectedElementSignal.asReadonly();

    private recentDevicesSignal = signal<any[]>([]);
    readonly recentDevices = this.recentDevicesSignal.asReadonly();

    private previewModeSignal = signal<boolean>(false);
    readonly previewMode = this.previewModeSignal.asReadonly();

    private svgRaw = signal<string | null>(null);

    private previewInterval?: any;

    // =========================
    // SVG LOADING
    // =========================

    loadSvg(container: HTMLElement): void {
        this.svgContainer.set(container);

        fetch('plant.svg')
            .then(res => res.text())
            .then(svg => {
                this.svgRaw.set(svg);
                container.innerHTML = svg;
            });
    }

    loadSvgFromString(svg: string, container: HTMLElement): void {
        this.svgContainer.set(container);
        this.svgRaw.set(svg);
        container.innerHTML = svg;
    }

    // =========================
    // DEVICE LOADING
    // =========================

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

    // =========================
    // SELECTION LOGIC
    // =========================

    selectSvgElement(el: SVGElement): void {
        this.clearPreviousSelection();

        this.selectedElementSignal.set(el);

        el.classList.add('selected');

        const device = this.findDeviceFromElement(el);

        if (device) {
            this.selectDevice(device);
        }
    }

    selectDevice(device: any): void {
        this.selectedDeviceSignal.set(device);

        this.addToRecent(device);

        this.highlightSvgByDevice(device);
    }

    // =========================
    // ATTRIBUTE EDITING
    // =========================

    updateSelectedElementAttributes(attrs: {
        fill?: string;
        stroke?: string;
    }): void {

        const el = this.selectedElementSignal();

        if (!el) return;

        if (attrs.fill) {
            el.setAttribute('fill', attrs.fill);
        }

        if (attrs.stroke) {
            el.setAttribute('stroke', attrs.stroke);
        }
    }

    // =========================
    // PREVIEW MODE
    // =========================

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
            this.applyStatusColors(devices);
        });
    }

    // =========================
    // SVG MANIPULATION (Preview coloring)
    // =========================

    private applyStatusColors(devices: Optional<IDevice[]>): void {
        const container = this.svgContainer();

        if (!container) return;

        const elements = container.querySelectorAll('[data-device-id]');

        elements.forEach((el: any) => {
            const deviceId = el.getAttribute('data-device-id');

            const device = devices?.find(d =>
                d.id === deviceId || d.code === deviceId
            );

            if (!device) return;

            const color = this.mapStatusToColor(device?.status);

            el.setAttribute('fill', color);
        });
    }

    private mapStatusToColor(status?: string): string {
        switch (status) {
            case 'running':
                return 'green';
            case 'stopped':
                return 'gray';
            case 'fault':
                return 'red';
            default:
                return 'black';
        }
    }

    // =========================
    // RECENT DEVICES
    // =========================

    private addToRecent(device: any): void {
        const current = this.recentDevicesSignal();

        const updated = [
            device,
            ...current.filter(d => d.id !== device.id)
        ].slice(0, 5);

        this.recentDevicesSignal.set(updated);
    }

    // =========================
    // SVG ↔ DEVICE MAPPING
    // =========================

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

    private highlightSvgByDevice(device: any): void {
        const container = this.svgContainer();

        if (!container) return;

        const el = container.querySelector(
            `[data-device-id="${ device.id }"], [data-device-id="${ device.code }"]`
        ) as SVGElement;

        if (!el) return;

        this.clearPreviousSelection();
        el.classList.add('selected');
        this.selectedElementSignal.set(el);
    }

    // =========================
    // CLEANUP HELPERS
    // =========================

    private clearPreviousSelection(): void {
        const container = this.svgContainer();

        if (!container) return;

        container.querySelectorAll('.selected')
            .forEach(el => el.classList.remove('selected'));
    }
}
