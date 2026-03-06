import { Component } from '@angular/core';

@Component({
  selector: 'app-settimeout',
  imports: [],
  templateUrl: './settimeout.component.html',
  styleUrl: './settimeout.component.scss'
})
export class SettimeoutComponent {

    ngOnInit(): void {
      //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
      //Add 'implements OnInit' to the class.
      console.log('ngOnInit called');
      setTimeout(() => {
        console.log('Hello, World!');
      }, 2000);
      console.log('This will log first');
    }
}
