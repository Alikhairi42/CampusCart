import React, { useState } from 'react';
import { Navigate, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { ProductModal } from '../../components';
import { useAuth } from '../../context';
import { Button, Card } from '../../components/ui';
import useProfileData from './useProfileData';
import ProfileHeaderCard from './ProfileHeaderCard';
import ProfileListings from './ProfileListings';
import ProfileFriends from './ProfileFriends';
import SettingsModal from './SettingsModal';
import AddProductModal from './AddProductModal';
import EditProfileModal from './EditProfileModal';

/**
 * Unified Profile page: renders editable owner dashboard on `/profile` (or `/profile/:ownId`)
 * and public seller/friend view on `/profile/:id`.
 */
export default function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user: currentUser, loading: authLoading, logout } = useAuth();

  const isOwnProfile = !id || (Boolean(currentUser?.id) && String(currentUser.id) === String(id));

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const {
    friends,
    loadingFriends,
    friendsError,
    myListings,
    publicProfile,
    publicLoading,
    publicError,
    publicProducts,
    handleToggleFriend,
    handleFriendAccepted,
    handleFriendRollback,
    handleSaveProduct,
    handleDeleteListing,
  } = useProfileData({ id, isOwnProfile, currentUser });

  if (!id && authLoading) return null;
  if (!id && !currentUser) return <Navigate to="/signin" replace />;

  const profileUser = isOwnProfile ? currentUser : publicProfile;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {!isOwnProfile && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 cursor-pointer transition-colors"
          >
            <ArrowLeft size={16} className="rtl:rotate-180" />
            <span>{t('common.back')}</span>
          </button>
        )}

        {!isOwnProfile && publicLoading && (
          <div className="py-20 flex justify-center items-center text-slate-400">
            <span className="text-sm font-medium">{t('common.loading')}</span>
          </div>
        )}

        {!isOwnProfile && publicError && !publicLoading && (
          <Card rounded="2xl" padding="lg" className="text-center py-12">
            <p className="text-slate-500 text-sm mb-4">{t(publicError, publicError)}</p>
            <Button variant="primary" onClick={() => navigate('/')}>
              {t('marketplace.backToMarketplace')}
            </Button>
          </Card>
        )}

        {profileUser && (isOwnProfile || (!publicLoading && !publicError)) && (
          <>
            <ProfileHeaderCard
              profileUser={profileUser}
              isOwnProfile={isOwnProfile}
              currentUser={currentUser}
              targetUserId={id}
              onEditProfile={() => setIsEditProfileOpen(true)}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onLogout={logout}
            />

            {isOwnProfile ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 xl:col-span-4">
                  <ProfileFriends
                    friends={friends}
                    loading={loadingFriends}
                    error={friendsError}
                    onToggleFriend={handleToggleFriend}
                    onFriendAccepted={handleFriendAccepted}
                    onFriendRollback={handleFriendRollback}
                  />
                </div>

                <div className="lg:col-span-7 xl:col-span-8">
                  <ProfileListings
                    listings={myListings}
                    onNewListing={() => setIsAddProductOpen(true)}
                    onDeleteListing={handleDeleteListing}
                    onSelectListing={setSelectedProduct}
                  />
                </div>
              </div>
            ) : (
              <ProfileListings
                listings={publicProducts}
                onSelectListing={setSelectedProduct}
                readOnly
              />
            )}
          </>
        )}
      </main>

      <ProductModal
        isOpen={!!selectedProduct}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {isOwnProfile && (
        <>
          <EditProfileModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} />
          <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
          <AddProductModal
            isOpen={isAddProductOpen}
            onClose={() => setIsAddProductOpen(false)}
            onAdd={handleSaveProduct}
          />
        </>
      )}
    </div>
  );
}
