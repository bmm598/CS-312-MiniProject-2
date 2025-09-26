import express from "express";
import bodyParser from "body-parser";
import axios from "axios";

//create app, assign port, assign API urls
const app = express();
const port = 3000;
const Weather_API_url = "https://api.openweathermap.org/data/2.5/forecast";
const Geo_API_url = "http://api.openweathermap.org/geo/1.0/direct";
const API_key = "c7e96988b4b5a944860dcb84be9746f8"

//use public folder for static pages
app.use(express.static("public"));

//use body parser for getting data
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//initialize filtered list
let filteredList = [];
let city = "";

app.get("/", (req, res) => {
    res.render("index.ejs", {weather: filteredList, cityName: city});
});

app.post("/weather", async (req, res) => {
    try {
        filteredList = [];
        //get input values
        city = req.body.city.charAt(0).toUpperCase() + req.body.city.slice(1).toLowerCase();
        const state = req.body.state.charAt(0).toUpperCase() + req.body.state.slice(1).toLowerCase();
        const country = req.body.country;
        const qParam = (`${city}, ${state}, ${country}`);

        //get data from geo api
        const geoResponse = await axios.get(Geo_API_url, { params: {q: qParam, appid: API_key}});
        const lat = geoResponse.data[0].lat.toFixed(2);
        const lon = geoResponse.data[0].lon.toFixed(2);

        console.log(geoResponse);
        
        //get weather data from geo data
        const weatherResponse = await axios.get(Weather_API_url, { params: {lat: lat, lon: lon, units: "imperial", appid: API_key,}});
        const weatherList = weatherResponse.data.list;
        
        //get tomorrows date
        const tomorrowDate = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 1).toISOString().split('T')[0];

        //console.log(tomorrowDate);

        //filter weather list for tomorrow's data
        for(let i = 0; i < weatherList.length; i++) {
            if((weatherList[i].dt_txt).includes(tomorrowDate)) {
                filteredList.push(weatherList[i]);
            }
        }
        
        city = "Weather in " + city + ", " + state + " tomorrow:";

        res.redirect("/");
        //res.render("index.ejs", {weather: filteredList});
    } catch (error) {
        city = "Weather in " + city + " is unavailable. Please try again.";
        res.redirect("/");
    }
});

app.listen(port, () => {
    console.log(`server is running on port ${port}`);
});