import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublicComment } from './public-comment';

describe('PublicComment', () => {
  let component: PublicComment;
  let fixture: ComponentFixture<PublicComment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicComment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PublicComment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
