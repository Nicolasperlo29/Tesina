import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListadoSubastasComponent } from './listado-subastas.component';

describe('ListadoSubastasComponent', () => {
  let component: ListadoSubastasComponent;
  let fixture: ComponentFixture<ListadoSubastasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListadoSubastasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListadoSubastasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
