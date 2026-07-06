import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';


@Component({
    selector: 'dt-add-label-dialog',
    templateUrl: './add-label-dialog.Component.html',
    styleUrls: [ './add-label-dialog.component.scss' ],
    imports: [ MatFormFieldModule, MatInputModule, FormsModule, MatButtonModule, MatDialogModule ],
})

export class AddLabelDialogComponent {
    constructor(private _dialogRef: MatDialogRef<AddLabelDialogComponent>) {
    }

    text!: string;

    save(): void {

        const value = this.text.trim();
        if (!value) return;

        this._dialogRef.close(value);
    }
}
