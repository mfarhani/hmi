import { IBaseModel } from '../contracts/base-model.interface';

export class BaseModel implements IBaseModel {
    constructor(public id?: string, public name?: string) {
    }

    toString(): string {
        return this.name || '';
    }
}
