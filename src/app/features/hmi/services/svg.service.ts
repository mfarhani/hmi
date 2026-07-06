import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import * as d3 from 'd3';
import { ISvgAttribute } from '../contracts/svg-attribute.interface';
import { Optional } from '../../../core/types/optional';
import { IDevice } from '../data/device/device.interface';
import { ISvgElement } from '../contracts/svg-element.interface';

@Injectable({ providedIn: 'root' })

export class SvgService {

    private svgContainer = signal<HTMLElement | null>(null);
    private svg: SVGSVGElement | null = null;

    private selectedElementSignal = signal<SVGGraphicsElement | null>(null);

    readonly selectedElementInfo = signal<ISvgElement | null>(null);

    constructor(private http: HttpClient) {
    }

    loadSvg(container: HTMLElement): void {
        this.svgContainer.set(container);

        this.http
            .get('plant.svg', { responseType: 'text' })
            .subscribe(svg => {
                container.innerHTML = svg;
                this.setSvg(container.querySelector('svg') as SVGSVGElement);
            });
    }

    loadSvgFromString(svg: string, container: HTMLElement): void {
        this.svgContainer.set(container);
        container.innerHTML = svg;
        this.setSvg(container.querySelector('svg') as SVGSVGElement);
    }


    setSvg(svg: SVGSVGElement): void {
        this.svg = svg;
        this.initializeEvents();
    }

    initializeEvents(): void {
        if (!this.svg) return;
        d3.select(this.svg).selectAll('*')
            .on('click', (event: MouseEvent) => {

                event.stopPropagation();
                const element = event.currentTarget as SVGGraphicsElement;

                this.selectSvgElement(element);

            });
    }

    selectSvgElement(el: any): void {
        d3.select(this.svg).selectAll('.selected')
            .classed('selected', false);


        d3.select(el).classed('selected', true);

        this.selectedElementSignal.set(el);

        this.selectedElementInfo.set({
            id: el.id,
            tagName: el.tagName,
            attributes: this.readAttributes(el)
        });
    }

    private readAttributes(element: SVGGraphicsElement): ISvgAttribute[] {

        return Array.from(element.attributes).map(attr => ( {
            name: attr.name,
            value: attr.value
        } ));

    }

    updateSelectedElementAttributes(element: ISvgElement): void {
        console.log(element);

        const el = this.selectedElementSignal();

        if (!el) return;

        element.attributes.forEach((attr: ISvgAttribute) => d3.select(el).attr(attr.name, attr.value));

        this.selectedElementInfo.set(element);
    }

    highlightSvgByDevice(device: any): void {
        const container = this.svgContainer();

        if (!container) return;

        const el = container.querySelector(
            `[data-device-id="${ device.id }"], [data-device-id="${ device.code }"]`
        ) as SVGGraphicsElement;

        if (!el) return;

        // this.clearPreviousSelection();
        el.classList.add('selected');
        this.selectedElementSignal.set(el);
    }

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
}
