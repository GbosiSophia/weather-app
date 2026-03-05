from flask import Flask, render_template, request, jsonify
import os
import requests

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/weather")
def api_weather():

    WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")

    if not WEATHER_API_KEY:
        return jsonify({"error": "Server missing WEATHER_API_KEY env variable"}), 500

    city = request.args.get("city", "").strip()
    days = request.args.get("days", "14").strip()

    if not city:
        return jsonify({"error": "City is required. Example: /api/weather?city=Lagos"}), 400

    # Keep days reasonable
    try:
        days_int = int(days)
        if days_int < 1:
            days_int = 1
        if days_int > 14:
            days_int = 14
    except ValueError:
        days_int = 14

    # WeatherAPI endpoint: current + forecast in one call
    url = "https://api.weatherapi.com/v1/forecast.json"
    params = {
        "key": WEATHER_API_KEY,
        "q": city,
        "days": days_int,
        "aqi": "no",
        "alerts": "no"
    }

    try:
        r = requests.get(url, params=params, timeout=10)
        if r.status_code != 200:
            # WeatherAPI returns useful error JSON; forward it in a simple way
            return jsonify({"error": "Weather API error", "details": r.json()}), r.status_code

        data = r.json()

        # Shape the response so your frontend gets only what it needs (clean JSON)
        result = {
            "location": {
                "name": data["location"]["name"],
                "region": data["location"]["region"],
                "country": data["location"]["country"],
                "lat": data["location"]["lat"],
                "lon": data["location"]["lon"],
                "localtime": data["location"]["localtime"],
            },
            "current": {
                "temp_c": data["current"]["temp_c"],
                "humidity": data["current"]["humidity"],
                "wind_kph": data["current"]["wind_kph"],
                "condition_text": data["current"]["condition"]["text"],
                "condition_icon": data["current"]["condition"]["icon"],  # URL path from WeatherAPI
                "is_day": data["current"]["is_day"],
            },
            "forecast": []
        }

        for day in data["forecast"]["forecastday"]:
            result["forecast"].append({
                "date": day["date"],
                "min_c": day["day"]["mintemp_c"],
                "max_c": day["day"]["maxtemp_c"],
                "humidity": day["day"]["avghumidity"],
                "condition_text": day["day"]["condition"]["text"],
                "condition_icon": day["day"]["condition"]["icon"],
            })

        return jsonify(result)

    except requests.exceptions.Timeout:
        return jsonify({"error": "Weather API timed out. Try again."}), 504
    except Exception as e:
        return jsonify({"error": "Server error", "details": str(e)}), 500


if __name__ == "__main__":
    # Local run: python app.py
    app.run(debug=True)

