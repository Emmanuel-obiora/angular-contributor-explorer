import { Component, signal, OnInit } from '@angular/core';
import { LucideAngularModule, Copyright } from 'lucide-angular';

@Component({
  selector: 'app-footer',
  imports: [LucideAngularModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer implements OnInit {
  currentYear = signal<number>(0);
  readonly copyrightIcon = Copyright

  ngOnInit(){
    const year:number = new Date().getFullYear();
    
    this.currentYear.set(year);
  }
}
