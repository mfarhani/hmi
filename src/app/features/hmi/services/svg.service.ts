import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import * as d3 from 'd3';
import { ISvgAttribute } from '../contracts/svg-attribute.interface';
import { Optional } from '../../../core/types/optional';
import { IDevice } from '../data/device/device.interface';
import { ISvgElement } from '../contracts/svg-element.interface';
import { HmiStore } from './hmi-store.service';
import { MatDialog } from '@angular/material/dialog';
import { AddLabelDialogComponent } from '../components/add-label-dialog/add-label-dialog.component';
import { DeviceStatus } from '../data/device/types';

@Injectable({ providedIn: 'root' })

export class SvgService {

    private store = inject(HmiStore);

    private svgContainer = signal<HTMLElement | null>(null);
    private svg: SVGSVGElement | null = null;

    private selectedElementSignal = signal<SVGGraphicsElement | null>(null);

    readonly selectedElementInfo = signal<ISvgElement | null>(null);

    private isPreview(): boolean {
        return this.store.previewMode();
    }

    constructor(
        private http: HttpClient,
        private _matDialog: MatDialog
    ) {
    }

    loadSvg(container: HTMLElement): void {
        this.svgContainer.set(container);

        this.http
            .get('plant.svg', { responseType: 'text' })
            .subscribe({
                next: svg => this.renderSvg(svg, container),
                error: err => {
                    console.error('Failed to load SVG', err);
                }
            });
    }

    loadSvgFromString(svg: string, container: HTMLElement): void {
        this.svgContainer.set(container);
        this.renderSvg(svg, container);
    }

    private renderSvg(svgContent: string, container: HTMLElement): void {

        const svgElement = this.parseSvg(svgContent);

        container.replaceChildren(svgElement);

        this.setSvg(svgElement);
    }

    private parseSvg(svgContent: string): SVGSVGElement {

        const parser = new DOMParser();

        const document = parser.parseFromString(
            svgContent,
            'image/svg+xml'
        );

        const parserError = document.querySelector('parsererror');

        if (parserError) {
            throw new Error('Invalid SVG document.');
        }

        const svg = document.documentElement;

        if (!( svg instanceof SVGSVGElement )) {
            throw new Error('The document does not contain a valid <svg> root element.');
        }

        return document.importNode(svg, true);
    }


    private setSvg(svg: SVGSVGElement): void {
        this.svg = svg;
        this.initializeEvents();
    }

    private initializeEvents(): void {
        if (!this.svg) return;

        d3.select(this.svg)
            .on('click', this.handleClick)
            .on('contextmenu', this.handleContextMenu);
    }


    private handleClick = (event: MouseEvent): void => {
        event.stopPropagation();

        const element = event.target;

        if (element === this.svg) return;

        this.selectSvgElement(element);
    };


    private handleContextMenu = (event: MouseEvent): void => {
        event.preventDefault();
        event.stopPropagation();

        const element = event.target;


        if (element !== this.svg) {
            this.selectSvgElement(element);
        }


        const [ x, y ] = d3.pointer(event, this.svg);


        const dialogRef = this._matDialog.open(AddLabelDialogComponent);
        dialogRef.afterClosed().subscribe(result => {
            if (!result) return;
            this.addLabel(x, y, result);
        });


    };


    private addLabel(x: number, y: number, text: string): void {

        if (!this.svg) return;


        d3.select(this.svg)
            .append('text')
            .attr('x', x)
            .attr('y', y)
            .attr('font-size', 16)
            .attr('font-family', 'Arial')
            .attr('fill', 'black')
            .text(text);

    }

    selectSvgElement(el: any): void {
        if (this.isPreview()) {
            return;
        }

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
        if (this.isPreview()) {
            return;
        }

        const el = this.selectedElementSignal();

        if (!el) return;

        element.attributes.forEach((attr: ISvgAttribute) => d3.select(el).attr(attr.name, attr.value));

        this.selectedElementInfo.set(element);
    }

    highlightSvgByDevice(device: IDevice): void {

        if (!this.svg) return;

        const selector = `[data-device-id="${ device.id }"], [data-device-id="${ device.code }"]`;

        const selection = d3
            .select(this.svg)
            .selectAll<SVGGraphicsElement, unknown>(selector);

        if (selection.empty()) return;

        d3.select(this.svg)
            .selectAll('.highlighted')
            .classed('highlighted', false);

        selection.classed('highlighted', true);
    }

    updateDeviceStatusColors(devices: Optional<IDevice[]>): void {
        this.applyStatusColors(devices);
    }

    private applyStatusColors(devices: Optional<IDevice[]>): void {

        if (!this.svg || !devices?.length) {
            return;
        }

        d3.select(this.svg)
            .selectAll<SVGGraphicsElement, unknown>('[data-device-id]')
            .each((_, index, nodes) => {

                const element = nodes[ index ];

                this.storeOriginalFill(element);

                const deviceId = element.getAttribute('data-device-id');

                const device = devices.find(device =>
                    device.id === deviceId ||
                    device.code === deviceId
                );

                if (!device) {
                    return;
                }

                const color = this.mapStatusToColor(device.status);

                d3.select(element)
                    .attr('fill', color);

            });
    }

    private mapStatusToColor(status?: DeviceStatus): string {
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

    clearStatusColors(): void {

        if (!this.svg) return;

        d3.select(this.svg)
            .selectAll<SVGGraphicsElement, unknown>('[data-device-id]')
            .each((_, i, nodes) => {

                const el = nodes[ i ] as SVGGraphicsElement;

                const originalFill = el.getAttribute('data-original-fill');

                if (originalFill != null) {
                    d3.select(el).attr('fill', originalFill);
                }

            });

    }

    private storeOriginalFill(el: SVGGraphicsElement): void {
        if (!el.getAttribute('data-original-fill')) {
            const currentFill = d3.select(el).attr('fill');
            el.setAttribute('data-original-fill', currentFill ?? '');
        }
    }
}
