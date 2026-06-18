import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

function App() {
  const [cardName, setCardName] = useState('')
  const [category, setCategory] = useState('관광지')
  const [address, setAddress] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('유지중')
  const [mainImage, setMainImage] = useState(null)
  const [previewImage, setPreviewImage] = useState(null)
  const [imageInputKey, setImageInputKey] = useState(Date.now())

  const [cards, setCards] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [search, setSearch] = useState('')
  const [editId, setEditId] = useState(null)
  const [openCardId, setOpenCardId] = useState(null)

  const [discovererId, setDiscovererId] = useState('')
  const [changeVerifierId, setChangeVerifierId] = useState('')
  const [lastVerifierId, setLastVerifierId] = useState('')

  useEffect(() => {
    fetchTotalCount()
  }, [])

  async function fetchTotalCount() {
    const { count, error } = await supabase
      .from('discovery_cards')
      .select('*', { count: 'exact', head: true })

    if (error) {
      console.log(error)
      alert('전체 카드 수 불러오기 실패')
      return
    }

    setTotalCount(count || 0)
    setCards([])
  }

  async function searchCards(keyword) {
    if (!keyword.trim()) {
      setCards([])
      return
    }

    const { data, error } = await supabase
      .from('discovery_cards')
      .select('*')
      .or(
        `card_name.ilike.%${keyword}%,short_description.ilike.%${keyword}%,address.ilike.%${keyword}%,category.ilike.%${keyword}%`
      )
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      console.log(error)
      alert('검색 실패')
      alert(error.message)
    } else {
      setCards(data || [])
    }
  }

  function resetForm() {
    setCardName('')
    setCategory('관광지')
    setAddress('')
    setLatitude('')
    setLongitude('')
    setShortDescription('')
    setDescription('')
    setStatus('유지중')
    setMainImage(null)
    setPreviewImage(null)
    setImageInputKey(Date.now())
    setEditId(null)
    setDiscovererId('')
    setChangeVerifierId('')
    setLastVerifierId('')
  }

  async function saveCard() {
    let imageUrl = null

    if (mainImage) {
      const fileName = `${Date.now()}-${mainImage.name}`

      const { error: uploadError } = await supabase.storage
        .from('discovery-card-images')
        .upload(fileName, mainImage)

      if (uploadError) {
        alert('이미지 업로드 실패')
        alert(uploadError.message)
        return
      }

      const { data: imageData } = supabase.storage
        .from('discovery-card-images')
        .getPublicUrl(fileName)

      imageUrl = imageData.publicUrl
    }

    const newCard = {
      discoverer_id: editId ? discovererId : 'admin',
      change_verifier_id: editId ? 'admin' : null,
      last_verifier_id: 'admin',
      card_name: cardName,
      category,
      address,
      latitude: latitude || null,
      longitude: longitude || null,
      short_description: shortDescription,
      description,
      status,
      main_image_name: imageUrl || previewImage || null,
    }

    if (!editId) {
      newCard.like_count = 0
      newCard.view_count = 0
    }

    let result

    if (editId) {
      result = await supabase
        .from('discovery_cards')
        .update(newCard)
        .eq('id', editId)
    } else {
      result = await supabase
        .from('discovery_cards')
        .insert([newCard])
    }

    const { error } = result

    if (error) {
      alert('저장 실패')
      alert(error.message)
      console.log(error)
      return
    }

    alert(editId ? '수정 완료!' : '등록 완료!')
    resetForm()
    fetchTotalCount()

    if (search.trim()) {
      searchCards(search)
    }
  }

  async function deleteCard(id) {
    if (!window.confirm('정말 삭제하시겠습니까?')) return

    const { error } = await supabase
      .from('discovery_cards')
      .delete()
      .eq('id', id)

    if (error) {
      alert('삭제 실패')
      alert(error.message)
      return
    }

    alert('삭제 완료')
    fetchTotalCount()

    if (search.trim()) {
      searchCards(search)
    }
  }

  return (
    <div className="container">
      <h1>발견 카드 등록기</h1>

      <label>카드 이름</label>
      <input
        type="text"
        value={cardName}
        onChange={(e) => setCardName(e.target.value)}
      />

      <label>카테고리</label>
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>관광지</option>
        <option>문화유산</option>
        <option>식당</option>
        <option>카페</option>
        <option>전통시장</option>
        <option>포토스팟</option>
      </select>

      <label>주소</label>
      <input
        type="text"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <label>위도</label>
      <input
        type="number"
        value={latitude}
        onChange={(e) => setLatitude(e.target.value)}
      />

      <label>경도</label>
      <input
        type="number"
        value={longitude}
        onChange={(e) => setLongitude(e.target.value)}
      />

      <label>한줄 소개</label>
      <input
        type="text"
        value={shortDescription}
        onChange={(e) => setShortDescription(e.target.value)}
      />

      <label>설명</label>
      <textarea
        rows="5"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <label>상태</label>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option>유지중</option>
        <option>변경</option>
        <option>폐업</option>
      </select>

      <label>대표 사진</label>
      <input
        key={imageInputKey}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files[0]
          if (!file) return
          setMainImage(file)
          setPreviewImage(URL.createObjectURL(file))
        }}
      />

      {previewImage && (
        <img
          src={previewImage}
          alt="대표 사진 미리보기"
          className="preview-image"
        />
      )}

      <button onClick={saveCard}>
        {editId ? '카드 수정' : '카드 등록'}
      </button>

      {editId && (
        <button onClick={resetForm}>
          수정 취소
        </button>
      )}

      <h2 className="list-title">등록된 발견 카드</h2>

      <input
        type="text"
        placeholder="카드명, 주소, 카테고리 검색"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value)
          searchCards(e.target.value)
        }}
      />

      <p>
        총 카드 수 : {totalCount}개 / 검색 결과 : {cards.length}개
      </p>

      <div className="card-list">
        {cards.map((card) => (
          <div className="discovery-card" key={card.id}>
            <h3>{card.card_name}</h3>
            <p>{card.short_description}</p>

            <div>
              ❤️ {card.like_count || 0}
              &nbsp;&nbsp;
              👁 {card.view_count || 0}
            </div>

            <button
              onClick={() =>
                setOpenCardId(openCardId === card.id ? null : card.id)
              }
            >
              {openCardId === card.id ? '접기' : '상세보기'}
            </button>

            {openCardId === card.id && (
              <div>
                <p>최초 발견 : {card.discoverer_id || '-'}</p>
                <p>변경 확인 : {card.change_verifier_id || '-'}</p>
                <p>최근 확인 : {card.last_verifier_id || '-'}</p>

                <p>카테고리: {card.category}</p>
                <p>주소: {card.address}</p>

                <p
                  style={{
                    color:
                      card.status === '유지중'
                        ? 'green'
                        : card.status === '변경'
                        ? 'orange'
                        : 'red',
                    fontWeight: 'bold',
                  }}
                >
                  상태: {card.status}
                </p>

                <p>
                  등록일 :
                  {card.created_at
                    ? new Date(card.created_at).toLocaleString()
                    : '-'}
                </p>

                {card.main_image_name && (
                  <img
                    src={card.main_image_name}
                    alt={card.card_name}
                    className="card-image"
                  />
                )}

                <button
                  onClick={() => {
                    setEditId(card.id)
                    setCardName(card.card_name || '')
                    setCategory(card.category || '관광지')
                    setAddress(card.address || '')
                    setLatitude(card.latitude || '')
                    setLongitude(card.longitude || '')
                    setShortDescription(card.short_description || '')
                    setDescription(card.description || '')
                    setStatus(card.status || '유지중')
                    setDiscovererId(card.discoverer_id || 'admin')
                    setChangeVerifierId(card.change_verifier_id || '')
                    setLastVerifierId(card.last_verifier_id || 'admin')
                    setPreviewImage(card.main_image_name || null)
                    setMainImage(null)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  수정하기
                </button>

                <button onClick={() => deleteCard(card.id)}>
                  삭제
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default App