import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-gray-900 text-gray-400 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 text-white font-bold text-xl mb-4">
              <span className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white text-sm">
                C
              </span>
              <span>CampusCart</span>
            </Link>
            <p className="text-sm">
              {t('footer.desc')}
            </p>
          </div>

          {/* Marketplace Links */}
          <div>
            <h4 className="text-white font-bold mb-4">
              {t('footer.marketplace')}
            </h4>
            <div className="flex flex-col gap-2">
              <Link to="/profile" className="text-sm hover:text-white">
                {t('footer.startSelling')}
              </Link>
              <Link to="/marketplace" className="text-sm hover:text-white">
                {t('footer.startShopping')}
              </Link>
              <Link to="/marketplace/items" className="text-sm hover:text-white">
                {t('marketplace.items', 'Physical Items')}
              </Link>
              <Link to="/marketplace/services" className="text-sm hover:text-white">
                {t('marketplace.services', 'Digital Services')}
              </Link>
            </div>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="text-white font-bold mb-4">
              {t('footer.support')}
            </h4>
            <div className="flex flex-col gap-2">
              <Link to="/privacypolicy" className="text-sm hover:text-white">
                {t('footer.privacyPolicy')}
              </Link>
              <Link to="/termsofservice" className="text-sm hover:text-white">
                {t('footer.termsOfService')}
              </Link>
              <Link to="/messages" className="text-sm hover:text-white">
                {t('navbar.messages', 'Messages')}
              </Link>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-bold mb-4">
              {t('footer.stayUpdated')}
            </h4>
            <p className="text-sm">
              {t('footer.subscribe')}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {t('footer.comingSoon', 'Newsletter coming soon')}
            </p>
          </div>

        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p> {new Date().getFullYear()} {t('footer.rights')}</p>
          <div className="flex gap-4">
            <Link to="/privacypolicy" className="hover:text-white">
              {t('footer.privacyPolicy')}
            </Link>
            <Link to="/termsofservice" className="hover:text-white">
              {t('footer.termsOfService')}
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
