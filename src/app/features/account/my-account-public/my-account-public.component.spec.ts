import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyAccountPublicComponent } from './my-account-public.component';

describe('MyAccountPublicComponent', () => {
  let component: MyAccountPublicComponent;
  let fixture: ComponentFixture<MyAccountPublicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyAccountPublicComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyAccountPublicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
