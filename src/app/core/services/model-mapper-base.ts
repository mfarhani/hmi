import { IBaseModel } from '../contracts/base-model.interface';
import { IModelMapper } from '../contracts/model-mapper.interface';
import { Type } from '@angular/core';

export abstract class ModelMapperBase<T extends IBaseModel> implements IModelMapper<T> {

    protected constructor(public modelClass: Type<T>) {
    }

    public abstract mapAssociations(json: T, model: T): void;

    public toModel(json: T): T {
        const model = new this.modelClass();
        this.mapPrimitiveProperties(json, model);
        this.mapAssociations(json, model);
        return model;
    }

    protected mapPrimitiveProperties(json: T, model: T): void {
        model.id = json.id;
        for (const jpr of Object.keys(json)) {
            for (const mpr of Object.keys(model)) {
                if (jpr && mpr && jpr.toLowerCase() === mpr.toLowerCase()) {
                    // @ts-ignore
                    model[ mpr ] = json[ jpr ];
                }
            }
        }
    }
}
