import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import "./SearchBox.css";
import { useState } from 'react';

async function getWeatherInfo(city) {
    const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
    const data = await response.json().catch(() => null);

    if (!response.ok || !data) {
        throw new Error(data?.error || "Something went wrong. Please try again.");
    }
    return data;
}

export default function SearchBox({ updateInfo }) {
    const [city, setCity] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (evt) => {
        evt.preventDefault();
        setError("");
        setLoading(true);

        try {
            updateInfo(await getWeatherInfo(city));
            setCity("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="SearchBox">
            <form onSubmit={handleSubmit}>
                <TextField
                    id="city"
                    label="City Name"
                    variant="outlined"
                    required
                    value={city}
                    onChange={(evt) => setCity(evt.target.value)}
                />
                <br />
                <br />
                <Button variant="contained" type="submit" disabled={loading}>
                    {loading ? "Searching..." : "Search"}
                </Button>
                {error && <p role="alert" style={{ color: "red" }}>{error}</p>}
            </form>
        </div>
    );
}
