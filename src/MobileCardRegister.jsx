import { useState } from 'react'
import { supabase } from './supabase'
import './MobileCardRegister.css'

export default function MobileCardRegister() {
  const [cardName, setCardName] = useState('')
  const [category, setCategory] = useState('관광지')
  const [address, setAddress] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [mainImage, setMainImage] = useState(null)
  const [previewImage, setPreviewImage] = useState(null)
  const [saving, setSaving] = useState(false)
  const [imageInputKey, setImageInputKey] = useState(Date.now())

 function getCurrentLocation() {
  if (!navigator.geolocation) {
    alert('현재 위치 기능을 사용할 수 없습니다.')
    return
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      setLatitude(position.coords.latitude)
      setLongitude(position.coords.longitude)

      alert('현재 위치가 입력되었습니다. 주소는 직접 입력해주세요.')
    },
    () => {
      alert('위치 정보를 가져오지 못했습니다.')
    }
  )
}
  
  async function saveCard() {
    if (!cardName.trim()) {
      alert('카드 이름을 입력하세요.')
      return
    }

    if (!mainImage) {
      alert('현장 사진을 촬영하세요.')
      return
    }

    setSaving(true)

    let imageUrl = null
    const fileName = `mobile-${Date.now()}-${mainImage.name}`

    const { error: uploadError } = await supabase.storage
      .from('discovery-card-images')
      .upload(fileName, mainImage)

    if (uploadError) {
      alert('사진 업로드 실패')
      alert(uploadError.message)
      setSaving(false)
      return
    }

    const { data: imageData } = supabase.storage
      .from('discovery-card-images')
      .getPublicUrl(fileName)

    imageUrl = imageData.publicUrl

    const newCard = {
      discoverer_id: 'mobile-admin',
      change_verifier_id: null,
      last_verifier_id: 'mobile-admin',
      card_name: cardName,
      category,
      address,
      latitude: latitude || null,
      longitude: longitude || null,
      short_description: shortDescription,
      description,
      status: '유지중',
      main_image_name: imageUrl,
      like_count: 0,
      view_count: 0,
    }

    const { error } = await supabase
      .from('discovery_cards')
      .insert([newCard])

    if (error) {
      alert('카드 저장 실패')
      alert(error.message)
      setSaving(false)
      return
    }

    alert('발견 카드가 등록되었습니다.')

    setCardName('')
    setCategory('관광지')
    setAddress('')
    setLatitude('')
    setLongitude('')
    setShortDescription('')
    setDescription('')
    setMainImage(null)
    setPreviewImage(null)
    setImageInputKey(Date.now())
    setSaving(false)
  }

  return (
    <div className="mobile-page">
      <div className="mobile-phone">
        <div className="mobile-header">
          <div className="logo-mark">🦊</div>
          <div>
            <p className="small-title">Genie & Geo Submitter</p>
            <h1>New Discovery</h1>
          </div>
        </div>

        <label className="photo-box">
          {previewImage ? (
            <img src={previewImage} alt="현장 사진 미리보기" />
          ) : (
            <div className="photo-placeholder">
              <div className="camera-icon">📷</div>
              <p>현장 사진 촬영</p>
            </div>
          )}

          <input
            key={imageInputKey}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => {
              const file = e.target.files[0]
              if (!file) return
              setMainImage(file)
              setPreviewImage(URL.createObjectURL(file))
            }}
          />
        </label>

        <label>발견 이름</label>
        <input
          value={cardName}
          onChange={(e) => setCardName(e.target.value)}
          placeholder="예: 행궁동 달빛 골목"
        />

        <div className="location-box">
          <button type="button" onClick={getCurrentLocation}>
            📍 현재 위치 가져오기
          </button>

          <div className="location-grid">
            <input value={latitude} readOnly placeholder="위도" />
            <input value={longitude} readOnly placeholder="경도" />
          </div>

          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="주소 입력"
          />
        </div>

        <label>카테고리</label>
        <div className="category-grid">
          {['관광지', '문화유산', '식당', '카페', '전통시장', '포토스팟'].map(
            (item) => (
              <button
                key={item}
                type="button"
                className={category === item ? 'active' : ''}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            )
          )}
        </div>

        <label>한줄 소개</label>
        <input
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="짧게 적어주세요"
        />

        <label>설명</label>
        <textarea
          rows="4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="이 장소를 설명해주세요"
        />

        <button className="submit-btn" onClick={saveCard} disabled={saving}>
          {saving ? '등록 중...' : '🚀 발견 카드 등록'}
        </button>
      </div>
    </div>
  )
}