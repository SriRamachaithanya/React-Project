import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import "./InfoBox.css";
import ThunderstormIcon from '@mui/icons-material/Thunderstorm';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import SunnyIcon from '@mui/icons-material/Sunny';



export default function InfoBox({info}){
    const INIT_URL="https://images.unsplash.com/photo-1691848746401-b40fdd5d823f?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Y2xlYXIlMjB3ZWF0aGVyfGVufDB8fDB8fHww";

    const HOT_URL="https://images.unsplash.com/photo-1560319003-24094e042e10?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8aG90JTIwd2VhdGhlciUyMGNpdHklMjBpbmRpYW58ZW58MHx8MHx8fDI%3D";
    const COLD_URL="https://images.unsplash.com/photo-1666264474757-14530767b454?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
    const RAIN_URL="https://images.unsplash.com/photo-1565900102781-a655af2dd585?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8ODB8fHJhaW4lMjBjaXR5JTIwaW5kaWFufGVufDB8fDB8fHwy";


    
    // let info={
    //     city:"Bengaluru",
    //     feelsLike:28.96,
    //     temp: 30.45,
    //     tempMin: 30.45,
    //     tempMax: 30.45,
    //     humidity: 27,
    //     weather: "Clear",

    // }
    return(<div className="InfoBox">
        {/* <h1>WeatherInfo-{info.weather}</h1> */}
        <div className="cardContainer" >
        <Card sx={{ maxWidth: 345 }}>
      <CardMedia
        sx={{ height: 140 }}
        // chaeck  the humidity and temp to set the image
        image={
          info.humidity>80
          ?RAIN_URL
          :info.temp>15
          ?HOT_URL
          :COLD_URL
        }
        title={info.weather}
      />
      <CardContent>
        <Typography gutterBottom variant="h5" component="div">
          {info.city}{
            info.humidity>80
            ?<ThunderstormIcon/>
            :info.temp>15
            ?<SunnyIcon/>
            :<AcUnitIcon/>
          }
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }} component={"span"}>
        <p>Temperature: {info.temp}&deg;C</p>
        <p>Humidity: {info.humidity}%</p>
        <p>Min Temp: {info.tempMin}&deg;C</p>
        <p>Max Temp: {info.tempMax}&deg;C</p>
        <p>The weather can be described as <i> {info.weather}</i> and feels like {info.feelsLike}&deg;C</p>
         
        </Typography>
      </CardContent>
    </Card>
        </div>
        </div>
    );
}