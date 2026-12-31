import { useState } from 'react'
import Cropper from 'react-easy-crop'
import getCroppedImg from '../utils/cropImage'

function CropModal({ image, onCancel, onDone }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedPixels, setCroppedPixels] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleDone = async () => {
    if (!croppedPixels) return
    setSaving(true)
    try {
      const file = await getCroppedImg(image, croppedPixels)
      onDone(file)
    } catch (error) {
      console.log('CROP ERROR:', error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-100 bg-black/90 flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-md h-96 bg-neutral-900 rounded-2xl overflow-hidden">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setCroppedPixels(pixels)}
        />
      </div>

      <div className="w-full max-w-md mt-5 flex items-center gap-3 text-white">
        <span className="text-sm">Zoom</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="flex-1 cursor-pointer"
        />
      </div>

      <div className="w-full max-w-md mt-5 flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 h-11 rounded-xl bg-neutral-800 text-white font-semibold cursor-pointer hover:bg-neutral-700"
        >
          Cancel
        </button>
        <button
          onClick={handleDone}
          disabled={saving}
          className="flex-1 h-11 rounded-xl bg-white text-black font-semibold cursor-pointer hover:bg-gray-200 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Done'}
        </button>
      </div>
    </div>
  )
}

export default CropModal