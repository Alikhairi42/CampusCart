
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, CheckCircle, MapPin, ImageOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { Modal, Avatar, Button } from '../ui';

// Yassin: My function to communicate with the chat system
import { openConversation } from '../../pages/Messages/chat';

export default function ProductModal({ isOpen, product, onClose }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeImg, setActiveImg] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveImg(0);
    setImgError(false);
  }, [product]);

  if (!isOpen || !product) return null;

  // Friend's updated seller information
  const rawSeller = product.seller;

  const seller = {
    id: rawSeller?.id,
    name: rawSeller?.username || t('profile.defaultName'),
    avatarUrl: rawSeller?.avatarUrl || '',
    isOnline: Boolean(rawSeller?.isOnline),
    location: product.location,
  };

  // Friend's updated product images
  const images = product.images?.map((img) => img.url).filter(Boolean) || [];

  // =========================================================
  // YASSIN'S HANDLECONTACT FUNCTION - KEEP MY CHAT WORK
  // =========================================================

  const handleContact = () => {
    // 1. Check if user is logged in
    if (!user) {
      onClose();
      navigate('/signin');
      return;
    }

    // 2. Get the seller ID
    const targetUserId = product.seller?.id;

    if (!targetUserId) return;

    // 3. Callback to receive conversationId from chat.js
    function receiveConversationId(conversationId) {
      console.log("ProductModal received the ID:", conversationId);

      // 4. Close ProductModal
      onClose();

      // 5. Navigate to Messages with conversationId
      navigate('/messages', {
        state: {
          conversationId,
          seller,
          productId: product.id,
          initialMessage: t('checkout.autoMessageSample'),
        },
      });
    }

    // 6. Call my chat.js function
    openConversation(targetUserId, receiveConversationId);
  };

  // =========================================================
  // FRIEND'S UPDATED PRODUCT MODAL DESIGN
  // =========================================================

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      className="max-h-[90vh] overflow-y-auto"
    >
      <div className="space-y-6">

        {/* 1. Seller information */}
        <div
          onClick={() => {
            if (seller.id) {
              onClose();
              navigate(`/profile/${seller.id}`);
            }
          }}
          className={`flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200 ${
            seller.id ? 'hover:bg-indigo-100 cursor-pointer' : ''
          }`}
        >
          <div className="flex items-center gap-3">
            <Avatar
              size="lg"
              src={seller.avatarUrl}
              alt={seller.name}
              isOnline={seller.isOnline}
            />

            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-slate-900">
                  {seller.name}
                </h3>

                <CheckCircle
                  size={14}
                  className="text-indigo-600"
                />
              </div>
            </div>
          </div>

          {seller.id && (
            <span className="text-xs font-bold text-indigo-600">
              {t('productModal.viewProfile', 'View Profile')}
            </span>
          )}
        </div>

        {/* 2. Product details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">

          {/* Product images */}
          <div className="flex flex-col gap-3">
            <div className="w-full aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
              {images.length > 0 && !imgError ? (
                <img
                  src={images[activeImg]}
                  alt={product.title}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageOff
                  size={48}
                  className="text-slate-300"
                />
              )}
            </div>

            {/* Image thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setImgError(false);
                      setActiveImg(idx);
                    }}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 ${
                      idx === activeImg
                        ? 'border-indigo-600'
                        : 'border-transparent'
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product information */}
          <div className="flex flex-col h-full justify-between space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
                {product.title}
              </h2>

              <div className="text-2xl font-black text-indigo-600 mb-3">
                {typeof product.price === 'number'
                  ? `$${product.price.toFixed(2)}`
                  : product.price}
              </div>

              <p className="text-sm text-slate-600 line-clamp-4">
                {product.description}
              </p>
            </div>

            {/* Seller location */}
            {seller.location && (
              <div className="p-3 bg-indigo-50/60 rounded-xl flex items-center gap-2 text-xs text-indigo-900 font-medium">
                <MapPin
                  size={16}
                  className="text-indigo-600 shrink-0"
                />

                <span>{seller.location}</span>
              </div>
            )}

            {/* Contact Seller button - My handleContact */}
            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              icon={<MessageSquare size={16} />}
              onClick={handleContact}
            >
              {t('productModal.contactSeller')}
            </Button>
          </div>

        </div>
      </div>
    </Modal>
  );
}
