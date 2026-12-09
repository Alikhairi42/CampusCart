import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import FriendsPanel from './FriendsPanel';
import useFriendsData from './useFriendsData';

export default function Friends() {
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const {
    friends,
    handleToggleFriend,
    handleFriendAccepted,
  } = useFriendsData(user);

  if (authLoading) return null;
  if (!user) return <Navigate to="/signin" replace />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-neutral-900 mb-6">{t('navbar.friends')}</h1>
      <FriendsPanel
        friends={friends}
        onToggleFriend={handleToggleFriend}
        onFriendAccepted={handleFriendAccepted}
      />
    </div>
  );
}
