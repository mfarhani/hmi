import { IBaseModel } from '../contracts/base-model.interface';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { IModelMapper } from '../contracts/model-mapper.interface';
import { Optional, toOptional } from '../types/optional';
import { map, Observable } from 'rxjs';

export abstract class BaseService<T extends IBaseModel> {
    protected constructor(
        protected baseUrl: string,
        protected http: HttpClient,
        protected mapper: IModelMapper<T>
    ) {
        this.baseUrl = 'http://localhost:3000' + baseUrl;
    }

    getAll(): Observable<Optional<T[]>> {
        return this.http.get<T[]>(this.baseUrl).pipe(
            map(list => list.map(item => this.mapper.toModel(item)))
        );
    }

    search(q: string): Observable<Optional<T[]>> {
        return this.http.get<T[]>(`${ this.baseUrl }?q=${ q }`, {
            observe: 'response'
        }).pipe(
            map(resp => this.mapResponseToArrayModel(resp))
        );
    }

    getById(id: string): Observable<Optional<T>> {
        return this.http.get<T>(`${ this.baseUrl }/${ id }`, {
            observe: 'response'
        }).pipe(
            map(resp => this.mapResponseToModel(resp))
        );
    }

    protected mapResponseToModel(resp: HttpResponse<T>): Optional<T> {
        if (resp && resp.body) {
            return this.mapper.toModel(resp.body);
        } else {
            return undefined;
        }
    }

    protected mapResponseToArrayModel(
        resp: HttpResponse<T[]>
    ): Optional<T[]> {
        const result: T[] = [];
        if (resp.body) {
            const body = resp?.body as T[];
            body?.map((d: any) => {
                result.push(this.mapper.toModel(d));
            });
        }
        return toOptional(result);
    }
}
