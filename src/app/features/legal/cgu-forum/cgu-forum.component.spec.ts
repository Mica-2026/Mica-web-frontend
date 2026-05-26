import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CguForumComponent } from './cgu-forum.component';

describe('CguForumComponent', () => {
  let component: CguForumComponent;
  let fixture: ComponentFixture<CguForumComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CguForumComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CguForumComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
