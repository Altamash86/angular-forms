import { afterNextRender, Component, DestroyRef, inject, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { debounceTime } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports:[FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {

  form = viewChild.required<NgForm>('form');
  destroy = inject(DestroyRef);

  constructor(){
    const storageData = window.localStorage.getItem('email');

    if(storageData){
      const emailData = JSON.parse(storageData).email;
      setTimeout(()=>{
        this.form().controls['email'].setValue(emailData)
      },1)

    }

    afterNextRender(()=>{
       const sub = this.form().valueChanges?.pipe(debounceTime(500)).subscribe({
        next: v => window.localStorage.setItem('email', JSON.stringify({email:v.email}))
       });

       this.destroy.onDestroy(()=>sub?.unsubscribe());
    })
  }

  onSubmit(formData: NgForm){

    if(!formData.form.valid){
      return;
    }
    console.log(formData);
    console.log(formData.form.controls['email'].value);
    console.log(formData.form.controls['password'].value);

    formData.form.reset();
  }
}
