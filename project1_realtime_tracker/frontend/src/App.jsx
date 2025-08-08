import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const mapRef = useRef(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const map = L.map("map").setView([38.627, -90.199], 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }).addTo(map);
    mapRef.current = map;

    const pull = async () => {
      const res = await fetch(`${API}/api/locations/latest/`);
      const data = await res.json();
      setCount(data.length);
      if (mapRef.current._layerGroup) mapRef.current.removeLayer(mapRef.current._layerGroup);
      const group = L.layerGroup().addTo(mapRef.current);
      data.forEach(d => L.marker([d.lat, d.lng]).addTo(group).bindPopup(d.device?.name || "device"));
      mapRef.current._layerGroup = group;
    };
    pull();
    const id = setInterval(pull, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <h1 style={{margin:"1rem"}}>Real-Time Location Dashboard</h1>
      <div className="stats">
        <div className="card"><div>Total Devices</div><strong>{count}</strong></div>
        <div className="card"><div>Last Update</div><strong>{new Date().toLocaleTimeString()}</strong></div>
      </div>
      <div id="map"></div>
    </div>
  );
}
