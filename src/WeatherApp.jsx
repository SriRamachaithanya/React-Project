import SearchBox from "./SearchBox";
import InfoBox from "./InfoBox";   
import {useState}from"react";



export default function WeatherApp(){
    const [weatherInfo,setWeatherInfo]=useState({
        
            city:"Bengaluru",
            feelsLike:28.96,
            temp: 30.45,
            tempMin: 30.45,
            tempMax: 30.45,
            humidity: 27,
            weather: "Clear",
        
    });

    let updateInfo=(newInfo)=>{
        setWeatherInfo(newInfo);
    }

    return( 
        <div style={{textAlign:"center"}}>
            <h2>Weather App by Delta</h2>
            <SearchBox updateInfo={updateInfo}/>
            <InfoBox info={weatherInfo}/>
    
        </div>
    );
}