import { ISvgAttribute } from './svg-attribute.interface';

export interface ISvgElement {
    id: string;
    tagName: string;
    attributes: ISvgAttribute[];
}
