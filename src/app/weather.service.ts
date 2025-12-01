import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// THAY THẾ 'YOUR_API_KEY_HERE' BẰNG KEY CỦA BẠN TỪ OPENWEATHERMAP
const API_KEY = '0794478ec609692d1ce8f9fa689ca57e'; 
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  constructor(private http: HttpClient) { }

  getCurrentWeather(city: string): Observable<any> {
    // units=metric để lấy độ C, lang=vi để lấy mô tả tiếng Việt
    const url = `${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=vi`;
    return this.http.get(url);
  }
}