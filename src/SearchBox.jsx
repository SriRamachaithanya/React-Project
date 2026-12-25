import { useState } from "react";
import { Search } from "lucide-react";

export default function SearchBox({ onSearch, loading, error }) {
  const [city, setCity] = useState("");

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    if (await onSearch(city)) setCity("");
  };

  return (
    <form className="search" role="search" onSubmit={handleSubmit}>
      <label htmlFor="city">City name</label>
      <input
        id="city"
        type="search"
        placeholder="Search a city"
        autoComplete="off"
        required
        value={city}
        onChange={(evt) => setCity(evt.target.value)}
      />
      <button type="submit" disabled={loading}>
        <Search size={18} aria-hidden="true" />
        {loading ? "Searching..." : "Search"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
