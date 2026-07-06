import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HmiEditor } from "./hmi-editor";

describe("HmiEditor", () => {
  let component: HmiEditor;
  let fixture: ComponentFixture<HmiEditor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HmiEditor],
    }).compileComponents();

    fixture = TestBed.createComponent(HmiEditor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
