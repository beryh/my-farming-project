import { useState } from 'react'
import { EquipmentPanel } from './EquipmentPanel'

export function EquipmentButton() {
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      <button
        className="equipment-button-mobile"
        onClick={() => setShowModal(true)}
      >
        🎒 장비
      </button>

      {showModal && (
        <div
          className="equipment-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="equipment-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="equipment-modal-header">
              <h2>장비</h2>
              <button
                className="close-button"
                onClick={() => setShowModal(false)}
              >
                ✕
              </button>
            </div>
            <EquipmentPanel />
          </div>
        </div>
      )}
    </>
  )
}
