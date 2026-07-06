import { AfterViewInit, Component, ElementRef, inject, ViewChild } from '@angular/core';
import { MatToolbar } from '@angular/material/toolbar';
import { MatFormField, MatInput, MatLabel } from '@angular/material/input';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { MatDivider, MatList, MatListItem } from '@angular/material/list';
import { MatOption } from '@angular/material/core';
import { MatCard, MatCardContent, MatCardTitle } from '@angular/material/card';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatAutocomplete, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { ISvgElement } from '../../contracts/svg-element.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HmiEditorFacade } from '../../services/hmi-facade.service';

@Component({
    selector: 'dt-hmi-editor',
    imports: [
        MatToolbar,
        MatFormField,
        MatLabel,
        MatInput,
        MatSlideToggle,
        MatIconButton,
        MatIcon,
        MatSidenavContainer,
        MatSidenav,
        MatList,
        MatListItem,
        MatDivider,
        MatSidenavContent,
        MatCard,
        MatCardTitle,
        MatCardContent,
        FormsModule,
        MatButton,
        ReactiveFormsModule,
        MatAutocomplete,
        MatAutocompleteTrigger,
        MatOption
    ],
    templateUrl: './hmi-editor.html',
    styleUrl: './hmi-editor.scss',
})
export class HmiEditor implements AfterViewInit {

    readonly facade = inject(HmiEditorFacade);
    devices = this.facade.devices;
    selectedElementInfo = this.facade.selectedElementInfo;

    @ViewChild('svgContainer', { static: true })
    svgContainer!: ElementRef<HTMLDivElement>;

    searchControl = new FormControl('');
    previewControl = new FormControl(false);

    constructor() {
        this.facade.loadDevices();

        this.searchControl.valueChanges
            .pipe(takeUntilDestroyed())
            .subscribe(query => this.facade.searchDevices(query ?? ''));
    }

    ngAfterViewInit(): void {
        this.initSvg();
        this.bindPreview();
    }


    private initSvg(): void {
        this.facade.loadSvg(this.svgContainer.nativeElement);
    }


    private bindPreview(): void {
        this.previewControl.valueChanges.subscribe(enabled => {
            this.facade.togglePreview(!!enabled);
        });
    }


    selectDevice(device: any): void {
        this.facade.selectDevice(device);
    }

    applyChanges(el: ISvgElement): void {
        this.facade.updateSelectedElementAttributes(el);
    }

    onSvgUpload(event: Event): void {
        const file = ( event.target as HTMLInputElement ).files?.[ 0 ];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = () => {
            const svgContent = reader.result as string;
            this.facade.loadSvgFromString(svgContent, this.svgContainer.nativeElement);
        };

        reader.readAsText(file);
    }
}
