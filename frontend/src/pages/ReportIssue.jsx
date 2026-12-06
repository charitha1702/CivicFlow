import 'leaflet/dist/leaflet.css'
import { useState } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  useMapEvents
} from 'react-leaflet'
import { Link, Navigate } from 'react-router-dom'
import {
  ArrowLeft,
  FileText,
  MapPin,
  UploadCloud,
  Image,
  X,
  Send
} from 'lucide-react'
import '../App.css'

// Handles clicks on the map and displays the selected marker
function LocationPicker({ onLocationSelect, selectedLocation }) {
  useMapEvents({
    click(event) {
      onLocationSelect({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng
      })
    }
  })

  return selectedLocation ? (
    <CircleMarker
      center={[
        selectedLocation.latitude,
        selectedLocation.longitude
      ]}
      radius={9}
      pathOptions={{
        color: '#344b5d',
        fillColor: '#8eb7c5',
        fillOpacity: 1
      }}
    />
  ) : null
}

function ReportIssue() {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    location: '',
    description: ''
  })

  const [locationCoordinates, setLocationCoordinates] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [message, setMessage] = useState('')

  const REPORTS_STORAGE_KEY = 'civicflow_reports'

  // Temporary authentication check
  const session = sessionStorage.getItem('civicflow_user')

  let user = null

  try {
    user = session ? JSON.parse(session) : null
  } catch {
    sessionStorage.removeItem('civicflow_user')
  }

  if (!user || user.role !== 'citizen') {
    return <Navigate to="/login" replace />
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))

    setMessage('')
  }

  const handlePhotoChange = (event) => {
    const file = event.target.files[0]

    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('Please upload a JPG, PNG or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image size must be less than 5 MB.')
      event.target.value = ''
      return
    }

    setPhoto(file)
    setMessage('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    try {
      const existingReports = JSON.parse(
        localStorage.getItem(REPORTS_STORAGE_KEY) || '[]'
      )

      const reports = Array.isArray(existingReports)
        ? existingReports
        : []

      const newReport = {
        id: `CF${Date.now()}`,
        title: formData.title.trim(),
        category: formData.category,
        location: formData.location.trim(),
        description: formData.description.trim(),

        // Coordinates selected on the map
        coordinates: locationCoordinates,

        status: 'Pending',

        date: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }),

        createdAt: new Date().toISOString()
      }

      reports.unshift(newReport)

      localStorage.setItem(
        REPORTS_STORAGE_KEY,
        JSON.stringify(reports)
      )

      setFormData({
        title: '',
        category: '',
        location: '',
        description: ''
      })

      setLocationCoordinates(null)
      setPhoto(null)

      setMessage('Your report has been submitted successfully!')

    } catch (error) {
      console.error('Report submission failed:', error)
      setMessage('Unable to save your report. Please try again.')
    }
  }

  return (
    <div className="report-page">

      <header className="report-page-header">
        <Link to="/citizen-dashboard" className="report-back">
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <Link to="/" className="brand">
          <span className="brand-icon">
            <MapPin size={21} />
          </span>
          CivicFlow
        </Link>
      </header>

      <main className="report-form-container">

        <div className="report-form-heading">
          <span className="report-form-eyebrow">
            COMMUNITY REPORTING
          </span>

          <h1>Report an issue.</h1>

          <p>
            Help improve your neighbourhood by reporting
            infrastructure problems that need attention.
          </p>
        </div>

        <form className="report-form" onSubmit={handleSubmit}>

          <div className="report-form-section-title">
            <FileText size={19} />
            <h2>Issue details</h2>
          </div>

          <div className="report-field">
            <label htmlFor="title">Issue title</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. Streetlight not working"
              value={formData.title}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div className="report-field">
            <label htmlFor="category">Issue category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              <option value="Roads">Roads</option>
              <option value="Streetlights">Streetlights</option>
              <option value="Drainage">Drainage</option>
              <option value="Water Supply">Water Supply</option>
              <option value="Waste Management">Waste Management</option>
              <option value="Public Spaces">Public Spaces</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="report-field">
            <label htmlFor="location">
              <MapPin size={15} />
              Issue location
            </label>

            <input
              id="location"
              name="location"
              type="text"
              placeholder="Enter street, area or landmark"
              value={formData.location}
              onChange={handleChange}
              maxLength={200}
              required
            />
          </div>

          {/* Interactive location picker */}
          <div className="report-map-section">
            <div className="report-map-heading">
              <strong>Pin the exact location</strong>
              <span>Click anywhere on the map to place a marker.</span>
            </div>

            <div className="report-location-map">
              <MapContainer
                center={[12.2958, 76.6394]}
                zoom={13}
                scrollWheelZoom={false}
                className="report-picker-map"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <LocationPicker
                  onLocationSelect={setLocationCoordinates}
                  selectedLocation={locationCoordinates}
                />
              </MapContainer>
            </div>

            {locationCoordinates && (
              <p className="report-coordinates">
                <MapPin size={15} />
                Location selected:{' '}
                {locationCoordinates.latitude.toFixed(5)},
                {' '}
                {locationCoordinates.longitude.toFixed(5)}
              </p>
            )}
          </div>

          <div className="report-field">
            <label htmlFor="description">Describe the issue</label>

            <textarea
              id="description"
              name="description"
              placeholder="Tell us what happened and where the problem is..."
              value={formData.description}
              onChange={handleChange}
              maxLength={1000}
              rows={5}
              required
            />

            <span className="report-field-hint">
              Maximum 1000 characters.
            </span>
          </div>

          <div className="report-form-divider"></div>

          <div className="report-form-section-title">
            <Image size={19} />
            <h2>Supporting photograph</h2>
            <span className="optional-label">OPTIONAL</span>
          </div>

          <label htmlFor="photo" className="report-upload-area">
            <UploadCloud size={30} />
            <strong>Upload an image</strong>
            <span>JPG, PNG or WEBP · Maximum 5 MB</span>

            <input
              id="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              hidden
            />
          </label>

          {photo && (
            <div className="report-selected-file">
              <Image size={17} />
              <span>{photo.name}</span>

              <button
                type="button"
                aria-label="Remove uploaded image"
                onClick={() => setPhoto(null)}
              >
                <X size={17} />
              </button>
            </div>
          )}

          <div className="report-form-note">
            <MapPin size={18} />
            <p>
              Please provide an accurate location so the
              concerned maintenance team can identify the issue.
            </p>
          </div>

          <button type="submit" className="report-submit-button">
            Submit report
            <Send size={17} />
          </button>

          {message && (
            <p className="report-feedback" role="status">
              {message}
            </p>
          )}

        </form>

      </main>
    </div>
  )
}

export default ReportIssue
