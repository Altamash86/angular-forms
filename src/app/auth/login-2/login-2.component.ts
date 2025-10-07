import { afterNextRender, Component, DestroyRef, inject, OnInit, viewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, NgForm, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, of } from 'rxjs';

function mustContainQuestionMark(control: AbstractControl){
  if (control.value.includes('?')){
    return null; // returning null means valid
  }
  return {invalidEmail: true};
}

function validEmail(control: AbstractControl){
  if(control.value.email === 'test@example.com'){
    return of(null); // async validators returns observable hence of function is used.
  }
  return of({duplicateEmail:true});
}

@Component({
  selector: 'app-login-2',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login-2.component.html',
  styleUrl: './login-2.component.css',
})
export class LoginComponent2 implements OnInit{
  destroy = inject(DestroyRef);
  form = new FormGroup({
    email: new FormControl('', {
      validators: [Validators.required, Validators.email],
      asyncValidators: [validEmail]
    }),
    password: new FormControl('', {
      validators: [Validators.required, Validators.minLength(6), mustContainQuestionMark]
    })
  });

  get emailIsValid() {
    return this.form.controls.email.touched && this.form.controls.email.dirty && this.form.controls.email.invalid
  }

  get passwordIsValid() {
    return this.form.controls.password.touched && this.form.controls.password.dirty && this.form.controls.password.invalid
  }

  ngOnInit(): void {

    const data = window.localStorage.getItem('email2');
    if(data){
      const email = JSON.parse(data).email;
      this.form.controls.email.setValue(email);
    }

    const sub = this.form.valueChanges.pipe(debounceTime(500)).subscribe({
        next: v => window.localStorage.setItem('email2', JSON.stringify({email:v.email}))
       });

      this.destroy.onDestroy(()=>sub?.unsubscribe());
  }

  onSubmit() {
    console.log(this.form);
    console.log(this.form.value.email);
    console.log(this.form.value.password);
  }
}
