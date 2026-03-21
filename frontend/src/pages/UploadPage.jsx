import { useState, useContext, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import axios from 'axios'
import { Upload, FileText, X, AlertCircle } from 'lucide-react'
import { ThemeContext } from '../App'
import LoadingSpinner from '../components/LoadingSpinner'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

export default function UploadPage() {
  const { darkMode } = useContext(ThemeContext)
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      const err = rejectedFiles[0].errors[0]
      if (err.code === 'file-too-large') {
        toast.error('File size exceeds 10 MB limit.')
      } else if (err.code === 'file-invalid-type') {
        toast.error('Only PDF files are accepted.')
      } else {
        toast.error('Invalid file. Please upload a PDF.')
      }
      return
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
      setProgress(0)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: MAX_SIZE,
    multiple: false,
  })

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a PDF file first.')
      return
    }

    setUploading(true)
    setProgress(0)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await axios.post(`${API_URL}/upload`, formData, {
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / e.total)
          setProgress(pct)
        },
      })

      toast.success('PDF uploaded successfully!')
      navigate(`/results/${response.data.doc_id}`)
    } catch (error) {
      const msg = error.response?.data?.detail || 'Upload failed. Please try again.'
      toast.error(msg)
    } finally {
      setUploading(false)
    }
  }

  const removeFile = () => {
    setFile(null)
    setProgress(0)
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  if (uploading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20">
        <LoadingSpinner message="Uploading and processing your PDF..." />
        {/* Progress bar */}
        <div className="mt-8 max-w-md mx-auto">
          <div className="flex justify-between text-sm mb-2">
            <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Uploading...</span>
            <span className="text-blue-500 font-medium">{progress}%</span>
          </div>
          <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-gray-800' : 'bg-gray-200'}`}>
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <h1 className={`text-3xl font-bold mb-3 ${darkMode ? 'text-gray-100' : 'text-gray-900'}`}>
          Upload Your PDF
        </h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Upload a PDF document to get AI-powered analysis and insights
        </p>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`relative rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer transition-all duration-300 ${
          isDragActive
            ? 'border-blue-500 bg-blue-500/5 scale-[1.02]'
            : file
              ? darkMode
                ? 'border-green-500/50 bg-green-500/5'
                : 'border-green-500/50 bg-green-50'
              : darkMode
                ? 'border-gray-700 bg-gray-900/50 hover:border-gray-600 hover:bg-gray-900/80'
                : 'border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} id="pdf-upload" />

        {file ? (
          <div className="fade-in">
            <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-green-500/10 flex items-center justify-center">
              <FileText className="w-8 h-8 text-green-500" />
            </div>
            <p className={`font-semibold text-lg ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
              {file.name}
            </p>
            <p className={`text-sm mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
              {formatSize(file.size)}
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); removeFile() }}
              className="mt-4 inline-flex items-center gap-1 px-3 py-1.5 text-sm text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" /> Remove
            </button>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Upload className={`w-8 h-8 ${isDragActive ? 'text-blue-500' : 'text-blue-400'}`} />
            </div>
            <p className={`font-semibold text-lg mb-1 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
              {isDragActive ? 'Drop your PDF here' : 'Drag & drop your PDF here'}
            </p>
            <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
              or click to browse files
            </p>
          </>
        )}
      </div>

      {/* File limit info */}
      <div className={`flex items-center justify-center gap-2 mt-4 text-sm ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
        <AlertCircle className="w-4 h-4" />
        Maximum file size: 10 MB • PDF format only
      </div>

      {/* Upload button */}
      {file && (
        <div className="mt-8 text-center fade-in">
          <button
            onClick={handleUpload}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 transform hover:scale-105"
          >
            <Upload className="w-5 h-5" />
            Analyze PDF
          </button>
        </div>
      )}
    </div>
  )
}
