import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';

const ImageUpload = ({ onImagesChange, maxImages = 5, className = '' }) => {
  const [uploadedImages, setUploadedImages] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const { addNotification } = useApp();

  const handleFiles = (files) => {
    const newImages = Array.from(files).slice(0, maxImages - uploadedImages.length);
    
    if (files.length + uploadedImages.length > maxImages) {
      addNotification({
        type: 'warning',
        message: `Maximum ${maxImages} images allowed. Only first ${maxImages - uploadedImages.length} images will be uploaded.`
      });
    }

    const processedImages = newImages.map(file => ({
      id: Date.now() + Math.random(),
      file,
      name: file.name,
      size: file.size,
      preview: URL.createObjectURL(file)
    }));

    const updatedImages = [...uploadedImages, ...processedImages];
    setUploadedImages(updatedImages);
    onImagesChange(updatedImages);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const imageFiles = Array.from(files).filter(file => 
        file.type.startsWith('image/')
      );
      
      if (imageFiles.length !== files.length) {
        addNotification({
          type: 'warning',
          message: 'Only image files are allowed'
        });
      }
      
      if (imageFiles.length > 0) {
        handleFiles(imageFiles);
      }
    }
  };

  const handleFileInput = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  const removeImage = (imageId) => {
    const updatedImages = uploadedImages.filter(img => img.id !== imageId);
    setUploadedImages(updatedImages);
    onImagesChange(updatedImages);
    
    // Revoke object URL to free memory
    const imageToRemove = uploadedImages.find(img => img.id === imageId);
    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
          dragActive
            ? 'border-orange-500 bg-orange-50'
            : uploadedImages.length < maxImages
            ? 'border-gray-300 hover:border-gray-400'
            : 'border-gray-200 bg-gray-50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={uploadedImages.length >= maxImages}
        />
        
        <div className="space-y-2">
          <div className="text-4xl">📷</div>
          
          {uploadedImages.length < maxImages ? (
            <>
              <p className="text-gray-600">
                <span className="font-medium text-orange-600">Click to upload</span> or drag and drop
              </p>
              <p className="text-sm text-gray-500">
                PNG, JPG, GIF up to 10MB • {uploadedImages.length}/{maxImages} images
              </p>
            </>
          ) : (
            <p className="text-gray-500">
              Maximum number of images reached ({maxImages}/{maxImages})
            </p>
          )}
        </div>
      </div>

      {/* Uploaded Images Preview */}
      {uploadedImages.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900">
            Uploaded Images ({uploadedImages.length})
          </h4>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {uploadedImages.map((image) => (
              <div key={image.id} className="relative group">
                <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={image.preview}
                    alt={image.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Remove button */}
                <button
                  onClick={() => removeImage(image.id)}
                  className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                >
                  ✕
                </button>
                
                {/* Image info */}
                <div className="mt-1 text-xs text-gray-600 truncate">
                  <p className="font-medium truncate">{image.name}</p>
                  <p>{formatFileSize(image.size)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Tips */}
      {uploadedImages.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <h5 className="text-sm font-medium text-blue-900 mb-1">
            💡 Tips for better photos:
          </h5>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>• Take photos in good lighting</li>
            <li>• Show the issue clearly (damage, defects, etc.)</li>
            <li>• Include packaging if relevant</li>
            <li>• Multiple angles help our team assist you better</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;

