import { DeviceService } from '../data/device/device.service';
import { computed, inject, Injectable, signal } from '@angular/core';
import {
    catchError,
    debounceTime,
    distinctUntilChanged,
    finalize,
    of,
    Subject, Subscription,
    switchMap,
    tap, timer
} from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SvgService } from './svg.service';
import { HmiStore } from './hmi-store.service';
import { ISvgElement } from '../contracts/svg-element.interface';
import { IDevice } from '../data/device/device.interface';

@Injectable({ providedIn: 'root' })
export class HmiEditorFacade {

    private deviceService = inject(DeviceService);
    private store = inject(HmiStore);
    private svgService = inject(SvgService);

    devices = this.store.devices.asReadonly();
    selectedDevice = this.store.selectedDevice.asReadonly();
    selectedElementInfo = this.svgService.selectedElementInfo.asReadonly();
    previewMode = this.store.previewMode.asReadonly();
    loading = this.store.loading.asReadonly();
    error = this.store.error.asReadonly();

    private recentDevicesSignal = signal<any[]>([]);
    recentDevices = this.recentDevicesSignal.asReadonly();

    private readonly search$ = new Subject<string>();
    private refreshSubscription?: Subscription;

    readonly empty = computed(() =>
        !this.loading() &&
        !this.error() &&
        this.devices()?.length === 0
    );

    constructor() {
        this.initSearch();
    }

    private initSearch(): void {

        this.search$
            .pipe(
                debounceTime(300),
                distinctUntilChanged(),

                tap(() => {
                    this.store.loading.set(true);
                    this.store.error.set(null);
                }),

                switchMap(query =>
                    this.deviceService.search(query).pipe(
                        catchError(() => {
                            this.store.error.set('Search failed');
                            return of([]);
                        }),
                        finalize(() => this.store.loading.set(false))
                    )
                ),

                takeUntilDestroyed()
            )
            .subscribe(result => {
                this.store.devices.set(result);
            });
    }

    loadDevices(): void {
        this.deviceService.getAll().subscribe({
            next: (devices) => {
                this.store.devices.set(devices || []);
            },
            error: () => {
                this.store.devices.set([]);
            }
        });
    }

    searchDevices(query: string): void {
        this.search$.next(query);
    }

    selectDevice(device: IDevice): void {
        this.store.selectedDevice.set(device);

        this.addToRecent(device);

        this.svgService.highlightSvgByDevice(device);
    }

    togglePreview(enabled: boolean): void {

        this.store.previewMode.set(enabled);

        if (enabled) {

            this.refreshLoop();

        } else {

            this.stopPreview();

        }
    }

    private refreshLoop(): void {
        this.refreshSubscription?.unsubscribe();

        this.refreshSubscription = timer(0, 5000).pipe(
            switchMap(() => this.deviceService.getAll())
        ).subscribe(devices => {

            this.store.devices.set(devices);

            this.svgService.updateDeviceStatusColors(devices);

        });
    }

    private stopPreview(): void {
        this.refreshSubscription?.unsubscribe();
        this.svgService.clearStatusColors();
    }

    private addToRecent(device: any): void {
        const current = this.recentDevicesSignal();

        const updated = [
            device,
            ...current.filter(d => d.id !== device.id)
        ].slice(0, 5);

        this.recentDevicesSignal.set(updated);
    }

    loadSvg(nativeElement: HTMLDivElement): void {
        this.svgService.loadSvg(nativeElement);

    }

    loadSvgFromString(svgContent: string, nativeElement: HTMLDivElement): void {
        this.svgService.loadSvgFromString(svgContent, nativeElement);
    }

    updateSelectedElementAttributes(el: ISvgElement): void {
        this.svgService.updateSelectedElementAttributes(el);
    }
}
