import { Component, AfterViewInit, ElementRef, ViewChild, Renderer2 } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule, NgIf, NgFor, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, NgIf, NgFor, NgClass, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements AfterViewInit {
  @ViewChild('radarCanvas') radarCanvas!: ElementRef<HTMLCanvasElement>;

  weather: any = null;
  errorMessage = '';
  conditionClass = 'clear';
  wind = { speed: 0, deg: 0 };
  currentDate = new Date().toLocaleDateString('vi-VN', { weekday:'long', day:'numeric', month:'short', year:'numeric' });
  drops = Array.from({length:10});

  radarImageUrl = '/assets/radar.png';

  constructor(private http: HttpClient, private renderer: Renderer2){}

  ngAfterViewInit() { this.drawRadar(); }

  async getWeather(city: string) {
    if(!city || city.trim().length<2) return;
    const API_KEY = '0794478ec609692d1ce8f9fa689ca57e'; // giữ nguyên
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric&lang=vi`;

    try{
      const res: any = await this.http.get(url).toPromise();
      this.weather = res;
      this.errorMessage = '';
      this.setConditionClass();
      this.wind.speed = res.wind?.speed ?? 0;
      this.wind.deg = res.wind?.deg ?? 0;
      setTimeout(()=>this.drawRadar(),50);
    } catch(err: any){
      this.weather = null;
      this.errorMessage = err?.error?.message || 'Không thể lấy dữ liệu.';
      this.conditionClass = 'clear';
      setTimeout(()=>this.drawRadar(),50);
    }
  }

  setConditionClass(){
    if(!this.weather || !this.weather.weather?.length){ this.conditionClass='clear'; return;}
    const w = this.weather.weather[0].main.toLowerCase();
    const id = this.weather.weather[0].id;
    if(w.includes('cloud')|| (id>=801 && id<=804)) this.conditionClass='clouds';
    else if(w.includes('rain')|| w.includes('drizzle')|| (id>=500 && id<600)) this.conditionClass='rain';
    else if(w.includes('thunder') || (id>=200 && id<300)) this.conditionClass='storm';
    else if(w.includes('snow') || (id>=600 && id<700)) this.conditionClass='snow';
    else { const icon = this.weather.weather[0].icon||''; this.conditionClass = icon.endsWith('n')?'night':'clear'; }
  }

  ripple(event: MouseEvent){
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const rippleEl = this.renderer.createElement('span');
    this.renderer.addClass(rippleEl,'ripple');
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size/2;
    const y = event.clientY - rect.top - size/2;
    this.renderer.setStyle(rippleEl,'width',`${size}px`);
    this.renderer.setStyle(rippleEl,'height',`${size}px`);
    this.renderer.setStyle(rippleEl,'left',`${x}px`);
    this.renderer.setStyle(rippleEl,'top',`${y}px`);
    this.renderer.appendChild(target,rippleEl);
    setTimeout(()=>{ if(rippleEl.parentNode) rippleEl.parentNode.removeChild(rippleEl);},700);
  }

  drawRadar(){
    const canvas = this.radarCanvas?.nativeElement; if(!canvas) return;
    const ctx = canvas.getContext('2d')!; const DPR=window.devicePixelRatio||1;
    const w = canvas.clientWidth; const h = canvas.clientHeight;
    canvas.width = w*DPR; canvas.height = h*DPR; ctx.scale(DPR,DPR);
    ctx.clearRect(0,0,w,h);

    const cx=w/2,cy=h/2,maxR=Math.min(w,h)*0.45;
    ctx.save();
    const lg = ctx.createLinearGradient(0,0,w,h);
    lg.addColorStop(0,'rgba(255,255,255,0.02)'); lg.addColorStop(1,'rgba(0,0,0,0.02)');
    ctx.fillStyle = lg; ctx.fillRect(0,0,w,h); ctx.restore();

    for(let i=1;i<=4;i++){ctx.beginPath();ctx.arc(cx,cy,(maxR/4)*i,0,Math.PI*2);ctx.strokeStyle=`rgba(200,230,255,${0.06+i*0.02})`;ctx.lineWidth=1;ctx.stroke();}
    ctx.beginPath(); ctx.moveTo(cx-maxR,cy); ctx.lineTo(cx+maxR,cy); ctx.moveTo(cx,cy-maxR); ctx.lineTo(cx,cy+maxR); ctx.strokeStyle='rgba(200,230,255,0.04)'; ctx.lineWidth=1; ctx.stroke();

    const deg=(this.wind.deg??0)-90; const rad=deg*Math.PI/180;
    const arrowLen = maxR*(0.6 + Math.min(this.wind.speed/15,1)*0.4);
    ctx.beginPath(); ctx.fillStyle='rgba(135,206,250,0.06)'; ctx.arc(cx,cy,maxR*0.98,0,Math.PI*2); ctx.fill();
    const ax=cx+Math.cos(rad)*arrowLen; const ay=cy+Math.sin(rad)*arrowLen;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(ax,ay); ctx.strokeStyle='rgba(173,216,230,0.95)'; ctx.lineWidth=3; ctx.stroke();

    const headSize=10;
    const leftX=ax+Math.cos(rad+Math.PI*0.7)*headSize; const leftY=ay+Math.sin(rad+Math.PI*0.7)*headSize;
    const rightX=ax+Math.cos(rad-Math.PI*0.7)*headSize; const rightY=ay+Math.sin(rad-Math.PI*0.7)*headSize;
    ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(leftX,leftY); ctx.lineTo(rightX,rightY); ctx.closePath(); ctx.fillStyle='rgba(173,216,230,0.95)'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx,cy,3,0,Math.PI*2); ctx.fillStyle='rgba(200,230,255,0.95)'; ctx.fill();

    const img=new Image(); img.src=this.radarImageUrl; img.onload=()=>{ ctx.save(); ctx.globalAlpha=0.12;
      const scale=Math.min((maxR*2)/img.width,(maxR*2)/img.height); const iw=img.width*scale; const ih=img.height*scale; ctx.drawImage(img,cx-iw/2,cy-ih/2,iw,ih); ctx.restore();
    };

    const sweepAngle=(Date.now()/25)%360;
    const start=(sweepAngle-20)*Math.PI/180; const end=(sweepAngle+20)*Math.PI/180;
    const grad=ctx.createRadialGradient(cx,cy,0,cx,cy,maxR);
    grad.addColorStop(0,'rgba(135,206,250,0)'); grad.addColorStop(0.6,'rgba(135,206,250,0.02)'); grad.addColorStop(1,'rgba(135,206,250,0)');
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,maxR,start,end); ctx.closePath(); ctx.fillStyle=grad; ctx.globalCompositeOperation='lighter'; ctx.fill();
    requestAnimationFrame(()=>this.drawRadar());
  }
}
