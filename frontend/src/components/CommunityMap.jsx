
import { useEffect, useState } from 'react'
import {
    MapContainer,
    TileLayer,
  ZoomControl,
  Marker,
  Popup
  } from 'react-leaflet'

  import 'leaflet/dist/leaflet.css'
  import '../App.css'
import { apiRequest, CATEGORY_LABELS, STATUS_LABELS } from '../api'

  function CommunityMap() {
  const [reports, setReports] = useState([])
  useEffect(() => {
    apiRequest('/complaints/')
      .then(setReports)
      .catch(() => setReports([]))
  }, [])

    return (
      <div className="community-leaflet-wrapper">
        <MapContainer
          center={[12.2958, 76.6394]}
          zoom={13}
          scrollWheelZoom={false}
          zoomControl={false}
          className="community-leaflet-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {reports.map((report) => (
            <Marker key={report.id} position={[report.latitude, report.longitude]}>
              <Popup>
                <strong>{report.title}</strong><br />
                {CATEGORY_LABELS[report.category] || report.category}<br />
                {STATUS_LABELS[report.status] || report.status}
              </Popup>
            </Marker>
          ))}

          <ZoomControl position="bottomright" />
        </MapContainer>
      </div>
    )
  }

  export default CommunityMap

