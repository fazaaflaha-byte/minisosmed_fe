import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JoinStars } from './join-stars';

describe('JoinStars', () => {
  let component: JoinStars;
  let fixture: ComponentFixture<JoinStars>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JoinStars]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JoinStars);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
