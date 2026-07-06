import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import * as d3 from 'd3';
import { ISvgAttribute } from '../contracts/svg-attribute.interface';
import { Optional } from '../../../core/types/optional';
import { IDevice } from '../data/device/device.interface';
import { ISvgElement } from '../contracts/svg-element.interface';
import { MatDialog } from '@angular/material/dialog';
import { AddLabelDialogComponent } from '../components/add-label-dialog/add-label-dialog.component';

@Injectable({ providedIn: 'root' })

export class SvgService {

    private svgContainer = signal<HTMLElement | null>(null);
    private svg: SVGSVGElement | null = null;

    private selectedElementSignal = signal<SVGGraphicsElement | null>(null);

    readonly selectedElementInfo = signal<ISvgElement | null>(null);

    constructor(
        private http: HttpClient,
        private _matDialog: MatDialog
    ) {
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


        if (element !== this.svg) this.selectSvgElement(element);


        const [x, y] = d3.pointer(event, this.svg);

      
        const dialogRef = this._matDialog.open(AddLabelDialogComponent);
        dialogRef.afterClosed().subscribe(result => {
            if(!result) return;
            this.addLabel(x, y, result);
        })


    };


    private addLabel(x: number, y: number, text: string): void {

        if (!this.svg) return;


        d3.select(this.svg)
            .append("text")
            .attr("x", x)
            .attr("y", y)
            .attr("font-size", 16)
            .attr("font-family", "Arial")
            .attr("fill", "black")
            .text(text);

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

        return Array.from(element.attributes).map(attr => ({
            name: attr.name,
            value: attr.value
        }));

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
            `[data-device-id="${device.id}"], [data-device-id="${device.code}"]`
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
