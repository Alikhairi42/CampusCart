import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import FriendsPanel from './FriendsPanel';
import useFriendsData from './useFriendsData';

export default function Friends() {
  const { t } = useTranslation();
  const { user, loading } = useAuth();
  const {
    friends,
    loadingFriends,
    friendsError,
    handleToggleFriend,
    handleFriendAccepted,
    handleFriendRollback,
  } = useFriendsData(user);

  if (loading) return null;
  if (!user) return <Navigate to="/signin" replace />;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">{t('navbar.friends')}</h1>
      <FriendsPanel
        friends={friends}
        loading={loadingFriends}
        error={friendsError}
        onToggleFriend={handleToggleFriend}
        onFriendAccepted={handleFriendAccepted}
        onFriendRollback={handleFriendRollback}
      />
    </div>
  );
}
