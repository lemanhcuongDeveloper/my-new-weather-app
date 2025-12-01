import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideHttpClient } from '@angular/common/http'; // Cần thiết để thực hiện các HTTP request

// Hàm cấu hình và khởi động ứng dụng
// Khởi động AppComponent với các providers cần thiết
bootstrapApplication(AppComponent, {
  providers: [
    // Bắt buộc phải thêm provider này để WeatherService có thể sử dụng HttpClient
    provideHttpClient() 
  ]
}).catch(err => console.error(err));