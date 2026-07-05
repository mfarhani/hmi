import { Component, effect, inject } from '@angular/core';
import { HmiEditorFacade } from '../../data/facade/htmi-facade.service';

@Component({
    selector: 'dt-hmi-editor',
    imports: [],
    templateUrl: './hmi-editor.html',
    styleUrl: './hmi-editor.scss',
})
export class HmiEditor {
    hmiFacade = inject(HmiEditorFacade);

    devices = this.hmiFacade.devices;

    constructor() {
        this.hmiFacade.loadDevices();
    }
}
