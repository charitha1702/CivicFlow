
import {
    MapContainer,
    TileLayer,
    ZoomControl
  } from 'react-leaflet'
  
  import 'leaflet/dist/leaflet.css'
  import '../App.css'
  
  function CommunityMap() {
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
  
          <ZoomControl position="bottomright" />
        </MapContainer>
      </div>
    )
  }
  
  export default CommunityMap
  